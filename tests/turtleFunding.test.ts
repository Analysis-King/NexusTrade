/**
 * EXP-037 stratejisi (python/strategies/donchian_turtle_funding.py): EXP-022 turtle kurali aynen, giriste
 * fonlama filtresi. Long kirilim son `funding_days` gunun yillik fonlamasi >= esikse, short <= -esikse alinmaz;
 * penceredeki bir mumda `fr` yoksa filtre yok. Beklenen islemler testin kendi modeliyle; strateji gercek
 * worker'da (`backtest`) calisir.
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle { t: number; o: number; h: number; l: number; c: number; v: number; fr?: number | null }
interface Trade { side: string; entryTime: number; exitTime: number; slPrice: number | null; reason: string }
interface Params { entry_days: number; exit_days: number; atr_days: number; stop_n: number; funding_days: number; funding_max_apr: number }
interface Expected { side: 'long' | 'short'; entryTime: number; exitTime: number; reason: string; sl: number }

const DAY = 86_400_000;
const H4 = 4 * 3_600_000;
const YEAR = 365 * DAY;
const T0 = Date.UTC(2021, 0, 1);
const DEFAULTS: Params = { entry_days: 20, exit_days: 10, atr_days: 20, stop_n: 2, funding_days: 3, funding_max_apr: 50 };

function randomWalk(count: number, step: number, seed: number): Candle[] {
  let state = seed;
  const rand = () => { state = (state * 1103515245 + 12345) % 2 ** 31; return state / 2 ** 31; };
  const candles: Candle[] = [];
  let close = 100;
  for (let i = 0; i < count; i += 1) {
    const open = close * (1 + (rand() - 0.5) * 0.03);
    close = open * (1 + (rand() - 0.5) * 0.04);
    const h = Math.max(open, close) * (1 + rand() * 0.015);
    const l = Math.min(open, close) * (1 - rand() * 0.015);
    candles.push({ t: T0 + i * step, o: open, h, l, c: close, v: 1000 });
  }
  return candles;
}

/** Testin kendi N hesabi: son `days` grup, her grup `perDay` mum (sondan hizali), onceki grubun kapanisina gore. */
function dailyN(candles: Candle[], end: number, days: number, perDay: number): number {
  let sum = 0;
  for (let group = 0; group < days; group += 1) {
    const last = end - perDay * group;
    const first = last - perDay + 1;
    const prevClose = candles[first - 1]!.c;
    let high = -Infinity;
    let low = Infinity;
    for (let i = first; i <= last; i += 1) {
      high = Math.max(high, candles[i]!.h);
      low = Math.min(low, candles[i]!.l);
    }
    sum += Math.max(high, prevClose) - Math.min(low, prevClose);
  }
  return sum / days;
}

function channel(candles: Candle[], end: number, bars: number): { high: number; low: number } {
  let high = -Infinity;
  let low = Infinity;
  for (let i = end - bars; i < end; i += 1) {
    high = Math.max(high, candles[i]!.h);
    low = Math.min(low, candles[i]!.l);
  }
  return { high, low };
}

/** Testin kendi yillik fonlamasi: `end` dahil son `bars` mumun `fr` ortalamasi x yildaki mum sayisi x 100. */
function apr(candles: Candle[], end: number, bars: number, step: number): number | null {
  let sum = 0;
  for (let i = end - bars + 1; i <= end; i += 1) {
    const fr = candles[i]?.fr;
    if (fr === null || fr === undefined) return null;
    sum += fr;
  }
  return sum / bars * (YEAR / step) * 100;
}

/** Turtle modeli (tests/donchianTurtle.test.ts ile ayni) + giris filtresi. `filter: false` = sade turtle. */
function model(candles: Candle[], params: Params, perDay: number, step: number, filter = true) {
  const entryBars = params.entry_days * perDay;
  const exitBars = params.exit_days * perDay;
  const first = Math.max(entryBars, exitBars, params.atr_days * perDay);
  const trades: Expected[] = [];
  const blocked = { long: 0, short: 0, unfilteredForMissing: 0 };
  let open: { side: 'long' | 'short'; sl: number; entryTime: number } | null = null;
  let pendingExit = false;
  let pendingEntry: { side: 'long' | 'short'; sl: number } | null = null;
  for (let i = 0; i < candles.length; i += 1) {
    const bar = candles[i]!;
    if (pendingExit && open) {
      trades.push({ side: open.side, entryTime: open.entryTime, exitTime: bar.t, reason: 'signal', sl: open.sl });
      open = null;
    }
    pendingExit = false;
    if (pendingEntry) {
      open = { ...pendingEntry, entryTime: bar.t };
      pendingEntry = null;
    }
    if (open && (open.side === 'long' ? bar.l <= open.sl : bar.h >= open.sl)) {
      trades.push({ side: open.side, entryTime: open.entryTime, exitTime: bar.t, reason: 'sl', sl: open.sl });
      open = null;
    }
    if (i === candles.length - 1 || i < first) continue;
    if (open) {
      const exit = channel(candles, i, exitBars);
      if (open.side === 'long' ? bar.c < exit.low : bar.c > exit.high) pendingExit = true;
      continue;
    }
    const entry = channel(candles, i, entryBars);
    const side = bar.c > entry.high ? 'long' : bar.c < entry.low ? 'short' : null;
    if (!side) continue;
    if (filter) {
      const rate = apr(candles, i, params.funding_days * perDay, step);
      if (rate === null) blocked.unfilteredForMissing += 1;
      else if (side === 'long' && rate >= params.funding_max_apr) { blocked.long += 1; continue; }
      else if (side === 'short' && rate <= -params.funding_max_apr) { blocked.short += 1; continue; }
    }
    const n = dailyN(candles, i, params.atr_days, perDay);
    pendingEntry = { side, sl: side === 'long' ? bar.c - params.stop_n * n : bar.c + params.stop_n * n };
  }
  return { trades, blocked };
}

let worker: PythonWorker;

beforeAll(() => {
  worker = startPythonWorker({ timeoutMs: 60_000 });
});

afterAll(() => {
  worker?.close();
});

async function backtest(file: string, candles: Candle[], params: Partial<Params>): Promise<Trade[]> {
  const instance = `turtle_funding_${randomUUID()}`;
  await worker.request('load', { instance, strategy_file: file, params });
  const result = await worker.request<{ trades: Trade[] }>('backtest', {
    instance, candles, params, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, fill_model: 'pessimistic_ohlc', max_history_bars: 0,
  });
  await worker.request('drop', { instance });
  return result.trades.filter((trade) => trade.reason !== 'end_of_test');
}

const shape = (trade: { side: string; entryTime: number; exitTime: number; reason: string }) => (
  { side: trade.side, entryTime: trade.entryTime, exitTime: trade.exitTime, reason: trade.reason }
);

function expectSameTrades(trades: Trade[], want: Expected[]) {
  expect(trades.map(shape)).toEqual(want.map(shape));
  trades.forEach((trade, i) => {
    expect(Math.abs(trade.slPrice! - want[i]!.sl) / Math.abs(want[i]!.sl)).toBeLessThan(1e-9);
  });
}

/** Fonlama rejimleri: 150 mumluk parcalarda sirayla kalabalik long, kalabalik short, normal, eksik veri. */
function withRegimes(candles: Candle[], high: number): Candle[] {
  const regimes = [high, -high, high / 4, null, high, -high];
  return candles.map((candle, i) => {
    const regime = regimes[Math.floor(i / 150) % regimes.length]!;
    // Eksik veri parcasinda her 10. mumda `fr` yok: her 3 gunluk pencereye bir bosluk duser.
    const fr = regime === null ? (i % 10 === 0 ? null : high) : regime;
    return { ...candle, fr };
  });
}

describe('donchian_turtle_funding.py (EXP-037)', () => {
  test('fonlama verisi yoksa islemler donchian_turtle_ls.py ile birebir', async () => {
    for (const seed of [11, 29]) {
      const candles = randomWalk(1800, H4, seed);
      const base = await backtest('donchian_turtle_ls.py', candles, {});
      const filtered = await backtest('donchian_turtle_funding.py', candles, {});
      expect(base.length).toBeGreaterThan(8);
      expect(filtered.map(shape)).toEqual(base.map(shape));
    }
  }, 120_000);

  test('kalabalik yonde kirilim alinmaz; ters yon ve eksik veri filtresiz; her islem modelle ayni', async () => {
    // 4h mumda 0,0003 / mum = yilda ~%65,7 (esik %50); 0,000075 = ~%16 (filtre yok).
    const cases: Array<{ seed: number; params: Partial<Params> }> = [
      { seed: 7, params: {} },
      { seed: 41, params: {} },
      { seed: 7, params: { funding_days: 2, funding_max_apr: 60, entry_days: 15 } },
    ];
    const totals = { long: 0, short: 0, missing: 0, changed: 0 };
    for (const { seed, params } of cases) {
      const candles = withRegimes(randomWalk(1800, H4, seed), 0.0003);
      const full = { ...DEFAULTS, ...params };
      const want = model(candles, full, 6, H4);
      const plain = model(candles, full, 6, H4, false);
      totals.long += want.blocked.long;
      totals.short += want.blocked.short;
      totals.missing += want.blocked.unfilteredForMissing;
      if (JSON.stringify(want.trades.map(shape)) !== JSON.stringify(plain.trades.map(shape))) totals.changed += 1;
      expectSameTrades(await backtest('donchian_turtle_funding.py', candles, params), want.trades);
    }
    // Filtre iki yonde de ve eksik veride (filtresiz) gercekten calisti.
    expect(totals.long).toBeGreaterThan(0);
    expect(totals.short).toBeGreaterThan(0);
    expect(totals.missing).toBeGreaterThan(0);
    expect(totals.changed).toBe(cases.length);
  }, 180_000);

  test('esik sinirda: yillik oran esigin hemen ustundeyse alinmaz, hemen altindaysa alinir', async () => {
    const candles = randomWalk(900, H4, 5);
    const exact = 50 / 100 / (YEAR / H4); // yilda tam %50
    for (const [rate, expectBlocked] of [[exact * 1.000001, true], [exact * 0.999999, false]] as const) {
      const shifted = candles.map((candle) => ({ ...candle, fr: rate }));
      const want = model(shifted, DEFAULTS, 6, H4);
      expect(want.blocked.long > 0).toBe(expectBlocked);
      expectSameTrades(await backtest('donchian_turtle_funding.py', shifted, {}), want.trades);
      // Pozitif fonlama short'u hic engellemez.
      expect(want.blocked.short).toBe(0);
    }
  }, 120_000);
});
