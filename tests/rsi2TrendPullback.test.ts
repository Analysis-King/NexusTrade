/**
 * EXP-035 stratejisi (python/strategies/rsi2_trend_pullback.py): Connors RSI(2), gunluk mum. Trend 200 gunluk
 * basit ortalama; long RSI(2) < 10 iken ortalamanin ustunde, short RSI(2) > 90 iken altinda; cikis 5 gunluk
 * ortalamayi gecen kapanis; stop girisin sinyal kapanisindan 3N. Beklenen islemler testin kendi modeliyle.
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
interface Trade { side: string; entryTime: number; exitTime: number; slPrice: number | null; reason: string }
interface Params { trend_days: number; exit_days: number; rsi_days: number; rsi_low: number; rsi_high: number; atr_days: number; stop_n: number }
interface Expected { side: 'long' | 'short'; entryTime: number; exitTime: number; reason: string; sl: number }

const DAY = 86_400_000;
const T0 = Date.UTC(2020, 0, 1);
const DEFAULTS: Params = { trend_days: 200, exit_days: 5, rsi_days: 2, rsi_low: 10, rsi_high: 90, atr_days: 20, stop_n: 3 };

/** Rejimli rastgele yuruyus: her `regime` gunde egilim yon degistirir; gunluk oynaklik yuksek. */
function regimeWalk(count: number, seed: number, regime: number): Candle[] {
  let state = seed;
  const rand = () => { state = (state * 1103515245 + 12345) % 2 ** 31; return state / 2 ** 31; };
  const candles: Candle[] = [];
  let close = 100;
  for (let i = 0; i < count; i += 1) {
    const drift = Math.floor(i / regime) % 2 === 0 ? 0.08 : -0.08;
    const open = close * (1 + (rand() - 0.5) * 0.01);
    close = open * (1 + (rand() - 0.5 + drift) * 0.06);
    const h = Math.max(open, close) * (1 + rand() * 0.02);
    const l = Math.min(open, close) * (1 - rand() * 0.02);
    candles.push({ t: T0 + i * DAY, o: open, h, l, c: close, v: 1000 });
  }
  return candles;
}

/** Wilder RSI: pencerenin (ilk mum `first`) ilk `days` degisiminin ortalamasiyla baslar. */
function rsi(candles: Candle[], first: number, end: number, days: number): number {
  let gain = 0;
  let loss = 0;
  for (let i = first + 1; i <= first + days; i += 1) {
    const change = candles[i]!.c - candles[i - 1]!.c;
    gain += Math.max(0, change) / days;
    loss += Math.max(0, -change) / days;
  }
  for (let i = first + days + 1; i <= end; i += 1) {
    const change = candles[i]!.c - candles[i - 1]!.c;
    gain = (gain * (days - 1) + Math.max(0, change)) / days;
    loss = (loss * (days - 1) + Math.max(0, -change)) / days;
  }
  if (loss === 0) return gain > 0 ? 100 : 50;
  return 100 - 100 / (1 + gain / loss);
}

function sma(candles: Candle[], end: number, days: number): number {
  let sum = 0;
  for (let i = end - days + 1; i <= end; i += 1) sum += candles[i]!.c;
  return sum / days;
}

function atr(candles: Candle[], end: number, days: number): number {
  let sum = 0;
  for (let i = end - days + 1; i <= end; i += 1) {
    const prev = candles[i - 1]!.c;
    sum += Math.max(candles[i]!.h, prev) - Math.min(candles[i]!.l, prev);
  }
  return sum / days;
}

/** Model: `window` 0 ise butun gecmis, degilse son `window` mum (RSI pencerenin basindan). */
function model(candles: Candle[], params: Params, window: number): Expected[] {
  const need = Math.max(params.trend_days, params.exit_days, params.atr_days + 1, params.rsi_days + 1);
  const trades: Expected[] = [];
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
    const first = window ? Math.max(0, i - window + 1) : 0;
    if (i === candles.length - 1 || i - first + 1 < need) continue;
    if (open) {
      const exitMa = sma(candles, i, params.exit_days);
      if (open.side === 'long' ? bar.c > exitMa : bar.c < exitMa) pendingExit = true;
      continue;
    }
    const trend = sma(candles, i, params.trend_days);
    const value = rsi(candles, first, i, params.rsi_days);
    const n = atr(candles, i, params.atr_days);
    if (bar.c > trend && value < params.rsi_low) pendingEntry = { side: 'long', sl: bar.c - params.stop_n * n };
    else if (bar.c < trend && value > params.rsi_high) pendingEntry = { side: 'short', sl: bar.c + params.stop_n * n };
  }
  return trades;
}

let worker: PythonWorker;

beforeAll(() => {
  worker = startPythonWorker({ timeoutMs: 120_000 });
});

afterAll(() => {
  worker?.close();
});

async function backtest(candles: Candle[], params: Partial<Params>, window: number): Promise<Trade[]> {
  const instance = `rsi2_${randomUUID()}`;
  await worker.request('load', { instance, strategy_file: 'rsi2_trend_pullback.py', params });
  const result = await worker.request<{ trades: Trade[] }>('backtest', {
    instance, candles, params, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, fill_model: 'pessimistic_ohlc', max_history_bars: window,
  });
  await worker.request('drop', { instance });
  return result.trades.filter((trade) => trade.reason !== 'end_of_test');
}

function expectSameTrades(trades: Trade[], want: Expected[]) {
  const shape = (trade: { side: string; entryTime: number; exitTime: number; reason: string }) => (
    { side: trade.side, entryTime: trade.entryTime, exitTime: trade.exitTime, reason: trade.reason }
  );
  expect(trades.map(shape)).toEqual(want.map(shape));
  trades.forEach((trade, i) => {
    const sl = want[i]!.sl;
    expect(Math.abs(trade.slPrice! - sl)).toBeLessThan(1e-6 * Math.abs(sl) + 1e-8);
  });
}

describe('rsi2_trend_pullback.py (EXP-035)', () => {
  test('her islem testin kendi modeliyle ayni (butun gecmis, sinirli pencere, farkli ayar)', async () => {
    const cases: Array<{ candles: Candle[]; params: Params; window: number }> = [
      { candles: regimeWalk(1500, 7, 250), params: DEFAULTS, window: 0 },
      { candles: regimeWalk(1500, 19, 300), params: DEFAULTS, window: 260 },
      { candles: regimeWalk(1200, 11, 120), params: { ...DEFAULTS, trend_days: 50, exit_days: 3, rsi_low: 20, rsi_high: 80, stop_n: 1.5 }, window: 0 },
    ];
    for (const { candles, params, window } of cases) {
      const want = model(candles, params, window);
      expect(want.length).toBeGreaterThan(10);
      expect(want.some((trade) => trade.side === 'long')).toBe(true);
      expect(want.some((trade) => trade.side === 'short')).toBe(true);
      expect(want.some((trade) => trade.reason === 'sl')).toBe(true);
      expect(want.some((trade) => trade.reason === 'signal')).toBe(true);
      const trades = await backtest(candles, params, window);
      expectSameTrades(trades, want);
    }
  });

  test('200 gunden kisa veride giris yok', async () => {
    const candles = regimeWalk(199, 7, 250);
    expect(await backtest(candles, {}, 0)).toEqual([]);
  });
});
