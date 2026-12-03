/**
 * EXP-027: portfoy cekirdeginin spot bacagi (`hedge: spot`) ve delta-notr fonlama stratejisi
 * (python/strategies/funding_carry.py). Gercek worker'da `portfolio_backtest`.
 *
 * Spot bacagi: her vadeli short'un yaninda ayni adette spot long; ayni mumda acilir ve kapanir. Islemin net
 * kari iki bacagin toplami. Burada testin kendi modeliyle (fonlama dahil) karsilastiriliyor.
 */
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle { t: number; o: number; h: number; l: number; c: number; v: number; fr?: number | null }
interface Leg { entryPrice: number; exitPrice: number; qty: number; grossPnl: number; netPnl: number; feePaid: number }
interface Trade {
  symbol?: string;
  side: string;
  entryTime: number;
  entryPrice: number;
  exitTime: number;
  exitPrice: number;
  qty: number;
  notional: number;
  slPrice: number | null;
  netPnl: number;
  grossPnl: number;
  feePaid: number;
  fundingFee: number;
  liqPrice: number | null;
  reason: string;
  meta: Record<string, unknown>;
  perp?: { netPnl: number; grossPnl: number };
  hedge?: Leg;
}
interface Result {
  closed: Trade[];
  equity: number;
  equity_curve: Array<{ t: number; value: number }>;
  counters: Record<string, number>;
  execution: Record<string, unknown>;
}

const DAY = 86_400_000;
const H8 = 8 * 3_600_000;
const T0 = Date.UTC(2021, 2, 10);
const FEE = 0.001;
const SLIP = 0.0002;

/** Gunluk mumlar: acilis onceki kapanis, fitiller %1 (`highs` belirli mumda tepeyi degistirir). */
function daily(closes: number[], highs: Record<number, number> = {}): Candle[] {
  return closes.map((c, i) => {
    const o = i === 0 ? c : closes[i - 1]!;
    return { t: T0 + i * DAY, o, h: highs[i] ?? Math.max(o, c) * 1.01, l: Math.min(o, c) * 0.99, c, v: 1000 };
  });
}

const PERP = [100, 101, 102, 104, 103, 105, 106, 104, 103, 105, 107, 108];
// Spot vadeliden biraz farkli (baz degisiyor): fark cifte kar/zarar olarak yansimali.
const SPOT = PERP.map((c, i) => c * (1 - 0.002 * (i % 3)));
const RATES = [0.0001, 0.0003, -0.0001, 0.0002];
/** Her 8 saatte bir fonlama, oranlar sirayla. */
const funding = (days: number) => Array.from({ length: days * 3 }, (_, k) => [T0 + (k + 1) * H8, RATES[k % RATES.length]!] as [number, number]);

/** Belirli bir mumun kapanisinda giris (sonraki acilista), baska bir mumun kapanisinda cikis. */
const SCRIPT = `
def initialize():
    return {'entry_t': 0, 'exit_t': 0, 'side': 'sell', 'sl': 50.0}


def on_candle(candle, portfolio, config):
    t = int(candle.time)
    if not portfolio.has_position and t == int(config['entry_t']):
        set_sl(pct=float(config['sl']))
        if config['side'] == 'sell':
            sell()
        else:
            buy()
        return
    if portfolio.has_position and t == int(config['exit_t']):
        close()
        return
    hold()
`;

let worker: PythonWorker;

beforeAll(() => {
  worker = startPythonWorker({ timeoutMs: 60_000 });
});

afterAll(() => {
  worker?.close();
});

interface RunOptions {
  perp?: Candle[];
  spot?: Candle[] | null;
  params?: Record<string, unknown>;
  maxPositions?: number;
  leverage?: number;
  margin?: boolean;
  hedge?: string;
  rates?: Array<[number, number]>;
  cmd?: string;
}

function run({ perp = daily(PERP), spot = daily(SPOT), params = {}, maxPositions = 2, leverage = 1, margin = false, hedge = 'spot', rates = funding(PERP.length), cmd = 'portfolio_backtest' }: RunOptions = {}) {
  return worker.request<Result>(cmd, {
    strategy_code: SCRIPT,
    params: { funding_mode: 'historical', ...(margin ? { margin_mode: 'isolated' } : {}), ...params },
    datasets: { 'AAAUSDT|1d': perp },
    ...(hedge === 'none' ? {} : { hedge, hedge_datasets: spot ? { 'AAAUSDT|1d': spot } : {} }),
    funding_rates: { AAAUSDT: rates },
    initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: maxPositions, leverage,
    score_mode: 'target_distance', entry_intervals: ['1d'], confirm_intervals: [], confirm_bars: 3,
    max_history_bars: 0, start_time: T0,
  });
}

/** Testin kendi modeli: sinyal `e`. mumda, giris e+1 acilisinda; cikis sinyali `x`. mumda, cikis x+1 acilisinda. */
function model(perp: Candle[], spot: Candle[], rates: Array<[number, number]>, e: number, x: number, notional: number) {
  const perpEntry = perp[e + 1]!.o * (1 - SLIP);
  const qty = notional / perpEntry;
  const spotEntry = spot[e + 1]!.o * (1 + SLIP);
  let paid = 0;
  for (let k = e + 2; k <= x + 1; k += 1) {
    const sum = rates.filter(([t]) => t > perp[k - 1]!.t && t <= perp[k]!.t).reduce((s, [, r]) => s + r, 0);
    paid -= qty * perp[k]!.o * sum; // short: pozitif oranda fonlama alir
  }
  const perpExit = perp[x + 1]!.o * (1 + SLIP);
  const spotExit = spot[x + 1]!.o * (1 - SLIP);
  const perpNet = (perpEntry - perpExit) * qty - notional * FEE - perpExit * qty * FEE - paid;
  const spotNet = (spotExit - spotEntry) * qty - spotEntry * qty * FEE - spotExit * qty * FEE;
  return { qty, perpEntry, spotEntry, perpExit, spotExit, paid, perpNet, spotNet, net: perpNet + spotNet };
}

describe('portfoy cekirdegi: spot bacagi (hedge: spot)', () => {
  test('cift: iki bacak ayni mumda acilir ve kapanir; net kar = vadeli + spot + fonlama - dort komisyon', async () => {
    const perp = daily(PERP);
    const spot = daily(SPOT);
    const rates = funding(PERP.length);
    const result = await run({ params: { entry_t: perp[2]!.t, exit_t: perp[8]!.t } });
    // Buyukluk: sermaye / pozisyon x kaldirac / (1 + kaldirac) = 1000 / 2 x 1 / 2.
    const m = model(perp, spot, rates, 2, 8, 250);
    expect(result.closed).toHaveLength(1);
    const trade = result.closed[0]!;
    expect([trade.side, trade.entryTime, trade.exitTime, trade.reason]).toEqual(['short', perp[3]!.t, perp[9]!.t, 'signal']);
    expect(trade.notional).toBeCloseTo(250, 3);
    expect(trade.hedge!.qty).toBeCloseTo(m.qty, 6);
    expect(trade.hedge!.entryPrice).toBeCloseTo(m.spotEntry, 6);
    expect(trade.hedge!.exitPrice).toBeCloseTo(m.spotExit, 6);
    expect(trade.fundingFee).toBeCloseTo(m.paid, 3);
    expect(trade.perp!.netPnl).toBeCloseTo(m.perpNet, 3);
    expect(trade.hedge!.netPnl).toBeCloseTo(m.spotNet, 3);
    expect(trade.netPnl).toBeCloseTo(m.net, 3);
    expect(result.equity).toBeCloseTo(1000 + m.net, 6);
    expect(result.execution.hedge).toBe('spot');

    // Ara mumda piyasa degeri iki bacagi da sayar (kapanislarla).
    const k = 5;
    let paidSoFar = 0;
    for (let i = 4; i <= k; i += 1) {
      const sum = rates.filter(([t]) => t > perp[i - 1]!.t && t <= perp[i]!.t).reduce((s, [, r]) => s + r, 0);
      paidSoFar -= m.qty * perp[i]!.o * sum;
    }
    const mark = 1000 - 250 * FEE - m.spotEntry * m.qty * FEE - paidSoFar
      + (m.perpEntry - perp[k]!.c) * m.qty + (spot[k]!.c - m.spotEntry) * m.qty;
    const point = result.equity_curve.find((row) => row.t === perp[k]!.t + DAY)!;
    expect(point.value).toBeCloseTo(mark, 1);

    // Spot bacagi olmadan ayni islem sadece vadeli bacak (ve tam buyukluk).
    const bare = await run({ hedge: 'none', params: { entry_t: perp[2]!.t, exit_t: perp[8]!.t } });
    expect(bare.closed[0]!.hedge).toBeUndefined();
    expect(bare.closed[0]!.notional).toBeCloseTo(500, 3);
  });

  test('mum ici stop: spot cikisi vadeli stop fiyati x (spot acilis / vadeli acilis)', async () => {
    const perp = daily(PERP, { 6: 120 });
    const spot = daily(SPOT);
    const result = await run({ perp, spot, params: { entry_t: perp[2]!.t, exit_t: perp[10]!.t, sl: 5 } });
    const trade = result.closed[0]!;
    expect(trade.reason).toBe('sl');
    expect(trade.exitTime).toBe(perp[6]!.t);
    const stop = perp[3]!.o * (1 - SLIP) * 1.05;
    expect(trade.slPrice).toBeCloseTo(stop, 6);
    expect(trade.hedge!.exitPrice).toBeCloseTo(stop * (spot[6]!.o / perp[6]!.o) * (1 - SLIP), 6);
  });

  test('veri sonunda acik cift: vadeli ve spot bacak son mumun kapanisindan', async () => {
    const perp = daily(PERP);
    const spot = daily(SPOT);
    const result = await run({ params: { entry_t: perp[2]!.t, exit_t: 0 } });
    const trade = result.closed[0]!;
    const last = PERP.length - 1;
    expect([trade.reason, trade.exitTime]).toEqual(['end_of_test', perp[last]!.t]);
    expect(trade.exitPrice).toBeCloseTo(perp[last]!.c * (1 + SLIP), 6);
    expect(trade.hedge!.exitPrice).toBeCloseTo(spot[last]!.c * (1 - SLIP), 6);
  });

  test('long sinyal ve spot mumu olmayan giris reddedilir; cikista spot mumu yoksa son spot kapanisi', async () => {
    const perp = daily(PERP);
    const long = await run({ params: { entry_t: perp[2]!.t, exit_t: perp[8]!.t, side: 'buy' } });
    expect(long.closed).toEqual([]);
    expect(long.counters.rejected_at_entry).toBe(1);

    const noEntrySpot = daily(SPOT).filter((_, i) => i !== 3);
    const missing = await run({ spot: noEntrySpot, params: { entry_t: perp[2]!.t, exit_t: perp[8]!.t } });
    expect(missing.closed).toEqual([]);
    expect(missing.counters.hedge_missing).toBe(1);

    const spot = daily(SPOT);
    const noExitSpot = spot.filter((_, i) => i !== 9);
    const late = await run({ spot: noExitSpot, params: { entry_t: perp[2]!.t, exit_t: perp[8]!.t } });
    expect(late.closed[0]!.hedge!.exitPrice).toBeCloseTo(spot[8]!.c * (1 - SLIP), 6);
    expect(late.counters.hedge_missing).toBe(1);
  });

  test('izole marjin: cift sermayesi vadeli marjin + spot tutari; bos sermaye ikisine yetecek kadar', async () => {
    const perp = daily(PERP);
    const levered = await run({ margin: true, leverage: 2, params: { entry_t: perp[2]!.t, exit_t: perp[8]!.t } });
    expect(levered.closed[0]!.notional).toBeCloseTo(1000 / 2 * 2 / 3, 3);
    expect(levered.closed[0]!.liqPrice).toBeGreaterThan(perp[3]!.o);
    // Tek pozisyon, 1x: 500 istenir ama bos sermaye vadeli marjin + spot + iki giris komisyonu + spot kaymasi.
    const single = await run({ margin: true, maxPositions: 1, params: { entry_t: perp[2]!.t, exit_t: perp[8]!.t } });
    expect(single.closed[0]!.notional).toBeCloseTo(1000 / (1 + 1 + 2 * FEE + SLIP), 3);
  });

  test('paper (portfolio_run) spot bacagini desteklemiyor; bilinmeyen hedge hata', async () => {
    await expect(run({ cmd: 'portfolio_run' })).rejects.toThrow(/hedge/);
    await expect(run({ hedge: 'perp' })).rejects.toThrow(/Bilinmeyen hedge/);
  });
});

// ── Strateji ─────────────────────────────────────────────────

const YEAR = 365;

/** Gunluk mumlar, her mumda `fr` (mumun fonlama toplami). */
function withFunding(closes: number[], frs: Array<number | null>, start = T0): Candle[] {
  return daily(closes).map((candle, i) => ({ ...candle, t: start + i * DAY, fr: frs[i] ?? null }));
}

/** Testin kendi modeli: yillik oran (%) ve ilk giris / cikis sinyal mumlari. */
function apr(frs: Array<number | null>, i: number, lookback: number) {
  if (i < Math.max(1, lookback - 1)) return null;
  const window = frs.slice(i - lookback + 1, i + 1);
  if (window.some((value) => value === null || value === undefined)) return null;
  return (window as number[]).reduce((s, v) => s + v, 0) / lookback * YEAR * 100;
}

function carry(datasets: Record<string, Candle[]>, params: Record<string, unknown> = {}, maxPositions = 5) {
  const hedge = Object.fromEntries(Object.entries(datasets).map(([key, candles]) => [key, candles.map(({ fr: _fr, ...rest }) => rest)]));
  return worker.request<Result>('portfolio_backtest', {
    strategy_file: 'funding_carry.py', params: { funding_mode: 'none', ...params },
    datasets, hedge: 'spot', hedge_datasets: hedge,
    initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: maxPositions, leverage: 1,
    score_mode: 'quality', entry_intervals: ['1d'], confirm_intervals: [], confirm_bars: 3,
    max_history_bars: 30, start_time: T0,
  });
}

const FLAT = Array.from({ length: 24 }, (_, i) => 100 + (i % 4));
// 0,01% / 8 saat (taban, yilda ~%10,95), sonra 0,02% / 8 saat (yilda ~%21,9), sonra sifir.
const FRS: Array<number | null> = FLAT.map((_, i) => (i < 6 ? 0.0003 : i < 14 ? 0.0006 : 0));

describe('funding_carry.py', () => {
  test('giris yillik oran >= entry_apr, cikis < exit_apr; stop sinyal kapanisinin %40 ustu; puan yillik oran', async () => {
    const candles = withFunding(FLAT, FRS);
    const result = await carry({ 'AAAUSDT|1d': candles });
    const entry = FRS.findIndex((_, i) => (apr(FRS, i, 3) ?? -1) >= 15);
    const exit = FRS.findIndex((_, i) => i > entry && (apr(FRS, i, 3) ?? 99) < 5);
    expect(entry).toBe(7);
    expect(result.closed.map((trade) => [trade.side, trade.entryTime, trade.exitTime, trade.reason]))
      .toEqual([['short', candles[entry + 1]!.t, candles[exit + 1]!.t, 'signal']]);
    const trade = result.closed[0]!;
    expect(trade.slPrice).toBeCloseTo(FLAT[entry]! * 1.4, 6);
    expect(trade.meta.funding_apr).toBeCloseTo(apr(FRS, entry, 3)!, 3);
    expect(trade.hedge).toBeDefined();
  });

  test('taban fonlamada (yilda ~%10,95) ve `fr` eksikken giris yok', async () => {
    const base = await carry({ 'AAAUSDT|1d': withFunding(FLAT, FLAT.map(() => 0.0003)) });
    expect(base.closed).toEqual([]);
    // Yuksek fonlama ama pencerede eksik veri olan mumlarda giris beklenir.
    const holes: Array<number | null> = FLAT.map((_, i) => (i < 12 && i % 2 === 0 ? null : 0.0009));
    const gappy = await carry({ 'AAAUSDT|1d': withFunding(FLAT, holes) });
    const first = holes.findIndex((_, i) => (apr(holes, i, 3) ?? -1) >= 15);
    expect(first).toBe(13);
    expect(gappy.closed[0]!.entryTime).toBe(T0 + (first + 1) * DAY);
  });

  test('ayni anda yer yoksa yillik orani yuksek olan girer', async () => {
    // Ikisi de ayni gun (6. mum) esigi gecer: yillik ~%24 ve ~%37.
    const low = FLAT.map((_, i) => (i < 6 ? 0 : 0.002));
    const high = FLAT.map((_, i) => (i < 6 ? 0 : 0.003));
    expect(apr(low, 6, 3)).toBeGreaterThanOrEqual(15);
    expect(apr(low, 5, 3)).toBeLessThan(15);
    // Yuksek fonlamali sembol alfabede sonra: esit puanda once gelen (AAA) secilirdi.
    const result = await carry({ 'AAAUSDT|1d': withFunding(FLAT, low), 'ZZZUSDT|1d': withFunding(FLAT, high) }, {}, 1);
    expect(result.closed.map((trade) => [trade.symbol, trade.entryTime])).toEqual([['ZZZUSDT', T0 + 7 * DAY]]);
    expect(result.counters.rejected_signals).toBeGreaterThan(0);
  });

  test('parametreler: lookback ve esikler; exit_apr entry_apr\'yi gecemez', async () => {
    const candles = withFunding(FLAT, FRS);
    const one = await carry({ 'AAAUSDT|1d': candles }, { lookback_bars: 0, entry_apr: 20, exit_apr: 1 });
    const entry = FRS.findIndex((_, i) => (apr(FRS, i, 1) ?? -1) >= 20);
    expect(one.closed[0]!.entryTime).toBe(candles[entry + 1]!.t);
    expect(one.closed[0]!.exitTime).toBe(candles[14 + 1]!.t);
    // exit_apr 50 olsaydi ertesi gun cikardi; entry_apr'ye (15) indirilir: fonlama dusene kadar tutulur.
    const clamped = await carry({ 'AAAUSDT|1d': candles }, { exit_apr: 50 });
    const base = await carry({ 'AAAUSDT|1d': candles });
    const firstBelow15 = FRS.findIndex((_, i) => i > 7 && (apr(FRS, i, 3) ?? 99) < 15);
    expect(clamped.closed[0]!.exitTime).toBe(candles[firstBelow15 + 1]!.t);
    expect(clamped.closed[0]!.exitTime).toBeLessThanOrEqual(base.closed[0]!.exitTime);
    // Stop yuzdesi
    const tight = await carry({ 'AAAUSDT|1d': candles }, { stop_pct: 10 });
    expect(tight.closed[0]!.slPrice).toBeCloseTo(FLAT[7]! * 1.1, 6);
  });
});
