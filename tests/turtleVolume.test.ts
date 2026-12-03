/**
 * EXP-039 stratejisi (python/strategies/donchian_turtle_volume.py): EXP-022 turtle kurali aynen, giriste hacim
 * teyidi. Kirilim ancak son gunun (4h'de son 6 mum) hacmi onceki `volume_days` gunun ortalama gunluk hacminin
 * `volume_mult` kati ise alinir. Beklenen islemler testin kendi modeliyle; strateji gercek worker'da (`backtest`).
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
interface Trade { side: string; entryTime: number; exitTime: number; slPrice: number | null; reason: string }
interface Params { entry_days: number; exit_days: number; atr_days: number; stop_n: number; volume_days: number; volume_mult: number }
interface Expected { side: 'long' | 'short'; entryTime: number; exitTime: number; reason: string; sl: number }

const H4 = 4 * 3_600_000;
const DAY = 86_400_000;
const T0 = Date.UTC(2021, 0, 1);
const DEFAULTS: Params = { entry_days: 20, exit_days: 10, atr_days: 20, stop_n: 2, volume_days: 20, volume_mult: 1.5 };

/** Rastgele yuruyus; hacim rejimleri (dusuk / normal / yuksek) ~12 mumda bir degisir. */
function randomWalk(count: number, step: number, seed: number): Candle[] {
  let state = seed;
  const rand = () => { state = (state * 1103515245 + 12345) % 2 ** 31; return state / 2 ** 31; };
  const candles: Candle[] = [];
  let close = 100;
  let regime = 1;
  for (let i = 0; i < count; i += 1) {
    if (i % 12 === 0) regime = [0.6, 1, 1, 2.5][Math.floor(rand() * 4)]!;
    const open = close * (1 + (rand() - 0.5) * 0.03);
    close = open * (1 + (rand() - 0.5) * 0.04);
    const h = Math.max(open, close) * (1 + rand() * 0.015);
    const l = Math.min(open, close) * (1 - rand() * 0.015);
    candles.push({ t: T0 + i * step, o: open, h, l, c: close, v: 1000 * regime * (0.7 + 0.6 * rand()) });
  }
  return candles;
}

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

/** Testin kendi teyidi: `end` dahil son `perDay` mumun hacmi vs onceki `days` gunun ortalama gunluk hacmi. */
function confirmed(candles: Candle[], end: number, params: Params, perDay: number): boolean {
  const start = end - (params.volume_days + 1) * perDay + 1;
  if (start < 0) return false;
  let last = 0;
  let before = 0;
  for (let i = start; i <= end; i += 1) {
    if (i > end - perDay) last += candles[i]!.v;
    else before += candles[i]!.v;
  }
  const average = before / params.volume_days;
  return average > 0 && last >= params.volume_mult * average;
}

function model(candles: Candle[], params: Params, perDay: number) {
  const entryBars = params.entry_days * perDay;
  const exitBars = params.exit_days * perDay;
  const first = Math.max(entryBars, exitBars, params.atr_days * perDay);
  const trades: Expected[] = [];
  const blocked = { long: 0, short: 0 };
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
    if (!confirmed(candles, i, params, perDay)) { blocked[side] += 1; continue; }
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
  const instance = `turtle_volume_${randomUUID()}`;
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

describe('donchian_turtle_volume.py (EXP-039)', () => {
  // volume_days 19: hacim penceresi (20 gun = 120 mum) turtle'in ilk karar mumuna (121 mum) sigsin.
  test('esik 0 ise islemler donchian_turtle_ls.py ile birebir', async () => {
    for (const seed of [11, 29]) {
      const candles = randomWalk(2400, H4, seed);
      const base = await backtest('donchian_turtle_ls.py', candles, {});
      const filtered = await backtest('donchian_turtle_volume.py', candles, { volume_mult: 0, volume_days: 19 });
      expect(base.length).toBeGreaterThan(5);
      expect(filtered.map(shape)).toEqual(base.map(shape));
    }
  }, 120_000);

  test('hacim teyidi olmayan kirilim alinmaz; her islem modelle ayni (4h ve 1d, farkli ayar)', async () => {
    const cases: Array<{ seed: number; step: number; perDay: number; params: Partial<Params> }> = [
      { seed: 7, step: H4, perDay: 6, params: {} },
      { seed: 41, step: H4, perDay: 6, params: { volume_days: 16, volume_mult: 1.2, entry_days: 15 } },
      { seed: 3, step: DAY, perDay: 1, params: { volume_mult: 1.3 } },
    ];
    const totals = { long: 0, short: 0, trades: 0 };
    for (const { seed, step, perDay, params } of cases) {
      const candles = randomWalk(step === DAY ? 900 : 1800, step, seed);
      const want = model(candles, { ...DEFAULTS, ...params }, perDay);
      totals.long += want.blocked.long;
      totals.short += want.blocked.short;
      totals.trades += want.trades.length;
      expectSameTrades(await backtest('donchian_turtle_volume.py', candles, params), want.trades);
    }
    expect(totals.long).toBeGreaterThan(0);
    expect(totals.short).toBeGreaterThan(0);
    expect(totals.trades).toBeGreaterThan(10);
  }, 180_000);

  test('hacim yoksa (ortalama 0) giris yok; teyit sinirda: tam esik alinir', async () => {
    const flat = randomWalk(900, H4, 5).map((candle) => ({ ...candle, v: 0 }));
    expect(await backtest('donchian_turtle_volume.py', flat, { volume_mult: 0 })).toEqual([]);
    // Sabit hacim: son gun = ortalama; esik 1 tam sinirda alinir, 1,0001 alinmaz.
    const constant = randomWalk(1200, H4, 5).map((candle) => ({ ...candle, v: 1000 }));
    const plain = await backtest('donchian_turtle_ls.py', constant, {});
    expect(plain.length).toBeGreaterThan(3);
    expect((await backtest('donchian_turtle_volume.py', constant, { volume_mult: 1, volume_days: 19 })).map(shape)).toEqual(plain.map(shape));
    expect(await backtest('donchian_turtle_volume.py', constant, { volume_mult: 1.0001, volume_days: 19 })).toEqual([]);
  }, 120_000);
});
