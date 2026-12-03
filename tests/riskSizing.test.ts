/**
 * Risk bazli pozisyon buyuklugu ve R (F1-2).
 *
 * R: pozisyonun giristeki riski `riskAmount` = |giris - ilk SL| x adet (maliyetler haric);
 * kapanan islemin `rMultiple`'i = net kar / riskAmount. `position_sizing: risk` ile adet,
 * SL'de kaybedilecek fiyat farki sermayenin `risk_per_trade_pct`'i olacak sekilde secilir;
 * tavan notional moddaki tutar. Testler bu tanimlari sabit mumlarda dogrular.
 *
 * Test stratejisi (fixtures/strategies/window_breakout.py) sadece giriste TP verir ve pozisyon
 * acikken SL/TP'yi degistirmez; SL `stop_loss_mode: target_ratio` ile TP mesafesinin 0.3'u.
 * Boylece islemdeki `slPrice` giristeki SL'nin aynisi.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

type Candle = { t: number; o: number; h: number; l: number; c: number; v: number };

interface Trade {
  side: 'long' | 'short';
  symbol?: string;
  entryTime: number;
  exitTime: number;
  entryPrice: number;
  exitPrice: number;
  slPrice: number | null;
  qty: number;
  notional: number;
  netPnl: number;
  riskAmount: number | null;
  rMultiple: number | null;
  reason: string;
}

interface BacktestResult {
  trades: Trade[];
  summary: { rTrades: number; avgR: number | null; totalR: number | null; totalTrades: number };
  execution: { position_sizing: string; risk_per_trade_pct: number | null };
}

const FIXTURES = path.join(process.cwd(), 'tests', 'fixtures');
const ZEC = JSON.parse(readFileSync(path.join(FIXTURES, 'candles', 'ZECUSDT_1h_1200.json'), 'utf8')) as Candle[];
// Iki anahtar ayni zamanlarda (experimentReport.test.ts'teki gibi).
const TRX = (JSON.parse(readFileSync(path.join(FIXTURES, 'candles', 'TRXUSDT_1h_1200.json'), 'utf8')) as Candle[])
  .map((candle, index) => ({ ...candle, t: ZEC[index]!.t }));
const BREAKOUT = readFileSync(path.join(FIXTURES, 'strategies', 'window_breakout.py'), 'utf8');
const FIXED_STOP = { stop_loss_mode: 'target_ratio', stop_loss_target_ratio: 0.3 };
const INITIAL = 1000;

const require = createRequire(import.meta.url);
const portfolio = require('../scripts/lib/paper_portfolio.cjs') as {
  buildConfig: (input: Record<string, unknown>) => { params: Record<string, unknown> };
  createState: (config: unknown, symbols: string[], now: number) => Record<string, unknown> & { trades: unknown[] };
  buildReport: (state: unknown, now: number) => { metrics: Record<string, unknown> };
};

let worker: PythonWorker;
let seq = 0;

beforeAll(() => {
  worker = startPythonWorker({ timeoutMs: 120_000 });
});

afterAll(() => {
  worker?.close();
});

async function backtest(params: Record<string, unknown>, execution: Record<string, unknown> = {}): Promise<BacktestResult> {
  seq += 1;
  const instance = `risk_${seq}`;
  await worker.request('load_code', { instance, source_code: BREAKOUT, params });
  try {
    return await worker.request<BacktestResult>('backtest', {
      instance,
      candles: ZEC,
      params,
      initial_capital: INITIAL,
      fee_bps: 10,
      slippage_bps: 2,
      ...execution,
    });
  } finally {
    await worker.request('drop', { instance });
  }
}

const closedBeforeEnd = (trades: Trade[]) => trades.filter((trade) => trade.reason !== 'end_of_test');

describe('R per trade', () => {
  test('notional sizing: R = net PnL / (|entry - initial SL| x qty)', { timeout: 60_000 }, async () => {
    const result = await backtest(FIXED_STOP);
    expect(result.execution.position_sizing).toBe('notional');
    expect(result.trades.length).toBeGreaterThan(10);
    for (const trade of result.trades) {
      const risk = Math.abs(trade.entryPrice - trade.slPrice!) * trade.qty;
      expect(trade.riskAmount!).toBeCloseTo(risk, 2);
      expect(trade.rMultiple!).toBeCloseTo(trade.netPnl / trade.riskAmount!, 2);
    }
    // Ozet: R'li islem sayisi, islem basina ortalama ve toplam R.
    const values = result.trades.map((trade) => trade.rMultiple!);
    const total = values.reduce((sum, value) => sum + value, 0);
    expect(result.summary.rTrades).toBe(result.trades.length);
    expect(result.summary.avgR!).toBeCloseTo(total / values.length, 3);
    expect(result.summary.totalR!).toBeCloseTo(total, 2);
  });

  test('without costs a stop hit at the stop price is exactly -1R; a gap is worse', { timeout: 60_000 }, async () => {
    const result = await backtest(
      { ...FIXED_STOP, position_sizing: 'risk', risk_per_trade_pct: 1 },
      { fee_bps: 0, slippage_bps: 0 },
    );
    const stops = result.trades.filter((trade) => trade.reason === 'sl');
    const atStop = stops.filter((trade) => trade.exitPrice === trade.slPrice);
    expect(atStop.length).toBeGreaterThan(3);
    for (const trade of atStop) expect(trade.rMultiple!).toBeCloseTo(-1, 3);
    for (const trade of stops.filter((item) => item.exitPrice !== item.slPrice)) {
      expect(trade.rMultiple!).toBeLessThan(-1);
    }
  });

  test('with costs a stop hit loses a bit more than 1R', { timeout: 60_000 }, async () => {
    const result = await backtest({ ...FIXED_STOP, position_sizing: 'risk', risk_per_trade_pct: 1 });
    const stops = result.trades.filter((trade) => trade.reason === 'sl');
    expect(stops.length).toBeGreaterThan(3);
    for (const trade of stops) expect(trade.rMultiple!).toBeLessThan(-1);
  });

  test('without a stop at entry R is undefined', { timeout: 60_000 }, async () => {
    // Strateji sadece TP veriyor; stop_loss_mode varsayilan (strategy) ve stop_loss_pct yok.
    const result = await backtest({});
    expect(result.trades.length).toBeGreaterThan(10);
    expect(result.trades.every((trade) => trade.slPrice === null && trade.rMultiple === null)).toBe(true);
    expect(result.summary.rTrades).toBe(0);
    expect(result.summary.avgR).toBeNull();
    expect(result.summary.totalR).toBeNull();
  });
});

describe('risk sizing', () => {
  test('each trade risks 1% of the equity at entry (compounding)', { timeout: 60_000 }, async () => {
    // Kaldirac 3: tavan 3000 USDT, bu veride risk bazli buyuklugu kesmiyor.
    const result = await backtest({ ...FIXED_STOP, leverage: 3, position_sizing: 'risk', risk_per_trade_pct: 1 });
    expect(result.execution).toMatchObject({ position_sizing: 'risk', risk_per_trade_pct: 1 });
    expect(result.trades.length).toBeGreaterThan(10);
    let equity = INITIAL;
    for (const trade of result.trades) {
      expect(trade.notional).toBeLessThan(3000);
      expect(trade.riskAmount!).toBeCloseTo(equity * 0.01, 2);
      equity += trade.netPnl;
    }
  });

  test('R does not depend on the sizing mode', { timeout: 60_000 }, async () => {
    const notional = await backtest({ ...FIXED_STOP, leverage: 3 });
    const risk = await backtest({ ...FIXED_STOP, leverage: 3, position_sizing: 'risk', risk_per_trade_pct: 1 });
    expect(risk.trades.length).toBe(notional.trades.length);
    risk.trades.forEach((trade, index) => {
      expect(trade.rMultiple!).toBeCloseTo(notional.trades[index]!.rMultiple!, 3);
    });
    expect(risk.summary.avgR!).toBeCloseTo(notional.summary.avgR!, 2);
  });

  test('the notional cap still applies', { timeout: 60_000 }, async () => {
    // %5 risk ve 0.9% stop: istenen buyukluk ~5500 USDT; tavan sermaye x kaldirac = 1000.
    const result = await backtest({ ...FIXED_STOP, position_sizing: 'risk', risk_per_trade_pct: 5 });
    const first = result.trades[0]!;
    expect(first.notional).toBeCloseTo(INITIAL, 4);
    expect(first.riskAmount!).toBeLessThan(INITIAL * 0.05);
  });

  test('a signal without a stop is not taken', { timeout: 60_000 }, async () => {
    const result = await backtest({ position_sizing: 'risk', risk_per_trade_pct: 1 });
    expect(result.trades).toHaveLength(0);
  });

  test('invalid settings are rejected', { timeout: 60_000 }, async () => {
    await expect(backtest({ ...FIXED_STOP, position_sizing: 'kelly' })).rejects.toThrow(/position_sizing/);
    await expect(backtest({ ...FIXED_STOP, position_sizing: 'risk', risk_per_trade_pct: 0 })).rejects.toThrow(/risk_per_trade_pct/);
  });

  test('portfolio: the first entry risks 1% of the starting equity', { timeout: 60_000 }, async () => {
    const result = await worker.request<{
      closed: Trade[];
      opened: Array<{ notional: number; risk_amount: number }>;
    }>('portfolio_backtest', {
      strategy_code: BREAKOUT,
      params: { ...FIXED_STOP, position_sizing: 'risk', risk_per_trade_pct: 1 },
      datasets: { 'ZECUSDT|1h': ZEC },
      max_positions: 2,
      leverage: 4,
      initial_capital: INITIAL,
      fee_bps: 10,
      slippage_bps: 2,
    });
    expect(closedBeforeEnd(result.closed).length).toBeGreaterThan(10);
    // Tavan sermaye / 2 x 4 = 2000 USDT.
    expect(result.opened[0]!.notional).toBeLessThan(2000);
    expect(result.opened[0]!.risk_amount).toBeCloseTo(INITIAL * 0.01, 6);
    expect(result.closed.every((trade) => trade.rMultiple !== null)).toBe(true);
  });
});

describe('drawdown scale (EXP-040)', () => {
  type Opened = { symbol: string; entry_time: number; risk_amount: number; notional: number; risk_scale?: number };
  async function scaled(extra: Record<string, unknown>) {
    return worker.request<{ opened: Opened[]; closed: Trade[]; equity_curve: Array<{ t: number; value: number }> }>('portfolio_backtest', {
      strategy_code: BREAKOUT,
      params: { ...FIXED_STOP, position_sizing: 'risk', risk_per_trade_pct: 2 },
      datasets: { 'ZECUSDT|1h': ZEC },
      max_positions: 1,
      leverage: 20,
      initial_capital: INITIAL,
      fee_bps: 10,
      slippage_bps: 2,
      ...extra,
    });
  }

  test('off by default: zero settings change nothing', { timeout: 60_000 }, async () => {
    const plain = await scaled({});
    const zero = await scaled({ drawdown_step_pct: 0, drawdown_cut_pct: 0 });
    expect(zero.closed).toEqual(plain.closed);
  });

  test('risk = 2% of equity x (1 - cut x whole steps of drawdown from the mark peak at the decision close)', { timeout: 60_000 }, async () => {
    const step = 3;
    const cut = 25;
    const result = await scaled({ drawdown_step_pct: step, drawdown_cut_pct: cut });
    // Tek anahtar, en fazla 1 pozisyon: karar aninda acik pozisyon yok, mark = sermaye. Karar mumunun
    // kapanisindaki mark egride giris mumunun acilis zamaniyla damgali.
    const curve = new Map(result.equity_curve.map((point) => [point.t, point.value]));
    const scales = new Set<number>();
    let checked = 0;
    for (const entry of result.opened) {
      const mark = curve.get(entry.entry_time);
      if (mark === undefined) continue;
      const peak = Math.max(INITIAL, ...result.equity_curve.filter((point) => point.t <= entry.entry_time).map((point) => point.value));
      const scale = Math.max(0, 1 - Math.floor(((peak - mark) / peak) * 100 / step) * cut / 100);
      scales.add(scale);
      expect(Math.abs(entry.risk_amount - mark * 0.02 * scale)).toBeLessThan(mark * 0.02 * 1e-4 + 1e-9);
      checked += 1;
    }
    expect(checked).toBeGreaterThan(10);
    // Olcek gercekten calisti: en az iki kademe kucultme ve hic kucultmeyen girisler.
    expect(scales.has(1)).toBe(true);
    expect([...scales].filter((value) => value < 1).length).toBeGreaterThanOrEqual(2);
  });

  test('with open positions the scale uses the mark (unrealized PnL) at the decision close', { timeout: 60_000 }, async () => {
    const step = 1;
    const cut = 10;
    const result = await scaled({
      datasets: { 'ZECUSDT|1h': ZEC, 'TRXUSDT|1h': TRX },
      max_positions: 2,
      drawdown_step_pct: step,
      drawdown_cut_pct: cut,
    });
    const curve = new Map(result.equity_curve.map((point) => [point.t, point.value]));
    let peak = INITIAL;
    const peakAt = new Map<number, number>();
    for (const point of result.equity_curve) {
      peak = Math.max(peak, point.value);
      peakAt.set(point.t, peak);
    }
    let checked = 0;
    let whileOpen = 0;
    const levels = new Set<number>();
    for (const entry of result.opened) {
      const mark = curve.get(entry.entry_time);
      if (mark === undefined) continue;
      const top = peakAt.get(entry.entry_time)!;
      const want = Math.max(0, 1 - Math.floor(((top - mark) / top) * 100 / step) * cut / 100);
      expect(entry.risk_scale).toBeCloseTo(want, 9);
      levels.add(want);
      checked += 1;
      // Karar aninda baska pozisyon acik mi (daha once girmis, bu girisin acilisinda ya da sonra kapanmis).
      const open = result.closed.some((trade) => trade.symbol !== entry.symbol && trade.entryTime < entry.entry_time && trade.exitTime >= entry.entry_time);
      if (open) whileOpen += 1;
    }
    expect(checked).toBeGreaterThan(20);
    expect(whileOpen).toBeGreaterThan(5);
    expect(levels.size).toBeGreaterThanOrEqual(3);
  });

  test('invalid settings are rejected', { timeout: 60_000 }, async () => {
    await expect(scaled({ drawdown_step_pct: 10 })).rejects.toThrow(/drawdown_cut_pct/);
    await expect(scaled({ drawdown_step_pct: -1, drawdown_cut_pct: 20 })).rejects.toThrow(/drawdown_step_pct/);
    await expect(scaled({ params: FIXED_STOP, drawdown_step_pct: 10, drawdown_cut_pct: 20 })).rejects.toThrow(/position_sizing: risk/);
  });
});

describe('side cap (EXP-041)', () => {
  // Her 10 mumda bir sinyal: yukselen mumda long, dusen mumda short; 5 mum sonra kapanis. SL uzakta.
  const SIDES = `
def initialize():
    return {}


def on_candle(candle, portfolio, config):
    bar = int(candle.time // 3600000)
    if portfolio.has_position:
        if bar % 10 == 5:
            close()
        else:
            hold()
        return
    if bar % 10 != 0:
        hold()
        return
    if float(candle.close) > float(candle.open):
        set_sl(pct=50)
        buy()
    else:
        set_sl(pct=50)
        sell()
`;
  const T0 = Date.UTC(2024, 0, 1);
  const walk = (up: boolean): Candle[] => Array.from({ length: 200 }, (_, i) => {
    const o = 100 + (up ? i : -i) * 0.1;
    const c = o + (up ? 0.05 : -0.05);
    return { t: T0 + i * 3_600_000, o, h: Math.max(o, c) + 0.01, l: Math.min(o, c) - 0.01, c, v: 1 };
  });
  async function run(extra: Record<string, unknown>) {
    return worker.request<{ closed: Trade[]; counters: Record<string, number> }>('portfolio_backtest', {
      strategy_code: SIDES,
      params: { position_sizing: 'risk', risk_per_trade_pct: 1 },
      datasets: { 'AAAUSDT|1h': walk(true), 'BBBUSDT|1h': walk(true), 'CCCUSDT|1h': walk(false) },
      max_positions: 2,
      leverage: 2,
      initial_capital: INITIAL,
      fee_bps: 10,
      slippage_bps: 2,
      ...extra,
    });
  }
  const symbols = (trades: Trade[]) => [...new Set(trades.map((trade) => trade.symbol))].sort();

  test('off by default; a cap at the slot count changes nothing', { timeout: 60_000 }, async () => {
    const plain = await run({});
    // Ayni mumda uc aday, iki yer: puan esit, anahtar sirasiyla ilk ikisi (iki long).
    expect(symbols(plain.closed)).toEqual(['AAAUSDT', 'BBBUSDT']);
    expect(plain.counters.side_capped).toBe(0);
    expect((await run({ max_side_positions: 0 })).closed).toEqual(plain.closed);
    expect((await run({ max_side_positions: 2 })).closed).toEqual(plain.closed);
  });

  test('a capped side is skipped and the next candidate takes the slot', { timeout: 60_000 }, async () => {
    const capped = await run({ max_side_positions: 1 });
    expect(symbols(capped.closed)).toEqual(['AAAUSDT', 'CCCUSDT']);
    expect(capped.closed.filter((trade) => trade.symbol === 'CCCUSDT').every((trade) => trade.side === 'short')).toBe(true);
    expect(capped.counters.side_capped).toBeGreaterThan(5);
    // Ayni yonde iki pozisyon hic ust uste binmez (cikis mumunun acilisinda giren de sayilir).
    for (const side of ['long', 'short'] as const) {
      const trades = capped.closed.filter((trade) => trade.side === side).sort((a, b) => a.entryTime - b.entryTime);
      trades.slice(1).forEach((trade, i) => expect(trades[i]!.exitTime).toBeLessThan(trade.entryTime));
    }
  });

  test('an accepted entry still waiting for its candle counts toward the cap', { timeout: 60_000 }, async () => {
    // Hacim 7 olan mumda long, 3 olanda kapanis. AAA'nin mumlari iki saatte bir: saat 10'da kabul edilen giris
    // saat 12'deki mumunu bekler. BBB saat 11'deki mumunda long ister: o an AAA bekleyen long sayilir.
    const MARKED = `
def initialize():
    return {}


def on_candle(candle, portfolio, config):
    volume = float(candle.volume)
    if portfolio.has_position:
        if volume == 3:
            close()
        else:
            hold()
        return
    if volume == 7:
        set_sl(pct=50)
        buy()
    else:
        hold()
`;
    const bars = (hours: number[], entry: number, exit: number): Candle[] => hours.map((h) => {
      const o = 100 + h * 0.01;
      return { t: T0 + h * 3_600_000, o, h: o + 0.1, l: o - 0.1, c: o + 0.05, v: h === entry ? 7 : h === exit ? 3 : 1 };
    });
    const even = Array.from({ length: 30 }, (_, i) => i * 2);
    const hourly = Array.from({ length: 60 }, (_, i) => i);
    const request = (cap: number) => worker.request<{ closed: Trade[]; counters: Record<string, number> }>('portfolio_backtest', {
      strategy_code: MARKED,
      params: { position_sizing: 'risk', risk_per_trade_pct: 1 },
      datasets: { 'AAAUSDT|1h': bars(even, 10, 30), 'BBBUSDT|1h': bars(hourly, 11, 40) },
      max_positions: 2, leverage: 2, initial_capital: INITIAL, fee_bps: 10, slippage_bps: 2, max_side_positions: cap,
    });
    const free = await request(0);
    expect(symbols(free.closed)).toEqual(['AAAUSDT', 'BBBUSDT']);
    const capped = await request(1);
    expect(symbols(capped.closed)).toEqual(['AAAUSDT']);
    expect(capped.counters.side_capped).toBe(1);
  });

  test('a negative cap is rejected', { timeout: 60_000 }, async () => {
    await expect(run({ max_side_positions: -1 })).rejects.toThrow(/max_side_positions/);
  });
});

describe('backend result shape', () => {
  test('R fields reach the UI; older results without them read as empty', async () => {
    const { normalizeBacktestResult } = await import('../src/services/backtest.js');
    const trade = { id: 'tr_1', side: 'long', entryTime: 1, exitTime: 2, entryPrice: 100, exitPrice: 104, qty: 1, netPnl: 4, reason: 'sl' };
    const fresh = normalizeBacktestResult({
      summary: { finalCapital: 1004, totalTrades: 1, rTrades: 1, avgR: 0.8, totalR: 0.8 },
      trades: [{ ...trade, riskAmount: 5, rMultiple: 0.8 }],
    }, 1000, 0, 3);
    expect(fresh.summary).toMatchObject({ rTrades: 1, avgR: 0.8, totalR: 0.8 });
    expect(fresh.trades[0]).toMatchObject({ riskAmount: 5, rMultiple: 0.8 });

    const old = normalizeBacktestResult({ summary: { finalCapital: 1004, totalTrades: 1 }, trades: [trade] }, 1000, 0, 3);
    expect(old.summary).toMatchObject({ rTrades: 0, avgR: null, totalR: null });
    expect(old.trades[0]).toMatchObject({ riskAmount: null, rMultiple: null });
  });
});

describe('paper portfolio script settings and report', () => {
  test('--sizing=risk goes into the locked strategy params', () => {
    const config = portfolio.buildConfig({ strategyFile: 'x.py', positionSizing: 'risk' });
    expect(config.params).toMatchObject({ position_sizing: 'risk', risk_per_trade_pct: 1 });
    expect(portfolio.buildConfig({ strategyFile: 'x.py', positionSizing: 'risk', riskPerTradePct: '0.5' }).params)
      .toMatchObject({ risk_per_trade_pct: 0.5 });
    expect(() => portfolio.buildConfig({ strategyFile: 'x.py', riskPerTradePct: 2 })).toThrow(/--sizing=risk/);
    expect(() => portfolio.buildConfig({ strategyFile: 'x.py', positionSizing: 'kelly' })).toThrow(/buyukluk/);
    expect(() => portfolio.buildConfig({ strategyFile: 'x.py', positionSizing: 'risk', riskPerTradePct: 0 })).toThrow(/risk/);
  });

  test('the report shows average and total R over trades that have one', () => {
    const now = Date.UTC(2026, 10, 28);
    const state = portfolio.createState(portfolio.buildConfig({ strategyFile: 'x.py' }), ['ADAUSDT'], now);
    state.trades.push(
      { netPnl: 10, rMultiple: 1.2, side: 'long', interval: '1h', meta: {} },
      { netPnl: -9, rMultiple: -1.1, side: 'long', interval: '1h', meta: {} },
      // F1-2 oncesi kayit: R yok, ortalamaya girmez.
      { netPnl: 3, side: 'short', interval: '1h', meta: {} },
    );
    const { metrics } = portfolio.buildReport(state, now + 3_600_000);
    expect(metrics.rTrades).toBe(2);
    expect(metrics.avgR).toBeCloseTo(0.05, 6);
    expect(metrics.totalR).toBeCloseTo(0.1, 6);
  });
});
