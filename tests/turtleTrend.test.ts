/**
 * EXP-032 stratejisi (python/strategies/donchian_turtle_trend.py): EXP-022 turtle kurali + giris filtresi. Gunluk
 * kapanislar (son mumdan geriye her `per_day` mumda bir) uzerinde hizli ve yavas EMA; long kirilim sadece hizli >
 * yavas, short kirilim sadece hizli < yavas iken alinir. Beklenen islemler testin kendi modeliyle bulunur;
 * strateji gercek worker'da (`backtest`) calisir.
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
interface Trade { side: string; entryTime: number; exitTime: number; slPrice: number | null; reason: string }
interface Params { entry_days: number; exit_days: number; atr_days: number; stop_n: number; fast_days: number; slow_days: number }
interface Expected { side: 'long' | 'short'; entryTime: number; exitTime: number; reason: string; sl: number }

const DAY = 86_400_000;
const H4 = 4 * 3_600_000;
const T0 = Date.UTC(2020, 0, 1);
const DEFAULTS: Params = { entry_days: 20, exit_days: 10, atr_days: 20, stop_n: 2, fast_days: 50, slow_days: 100 };

/** Rejimli rastgele yuruyus: her `regime` mumda egilim yon degistirir; acilis bosluklu. */
function regimeWalk(count: number, step: number, seed: number, regime: number): Candle[] {
  let state = seed;
  const rand = () => { state = (state * 1103515245 + 12345) % 2 ** 31; return state / 2 ** 31; };
  const candles: Candle[] = [];
  let close = 100;
  for (let i = 0; i < count; i += 1) {
    const drift = Math.floor(i / regime) % 2 === 0 ? 0.04 : -0.04;
    const open = close * (1 + (rand() - 0.5) * 0.02);
    close = open * (1 + (rand() - 0.5 + drift) * 0.04);
    const h = Math.max(open, close) * (1 + rand() * 0.015);
    const l = Math.min(open, close) * (1 - rand() * 0.015);
    candles.push({ t: T0 + i * step, o: open, h, l, c: close, v: 1000 });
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

/** Testin trend tanimi: penceredeki (ilk mum `first`) gunluk kapanislar son mumdan geriye; EMA eskiden yeniye. */
function trend(candles: Candle[], first: number, end: number, params: Params, perDay: number): number {
  if (end - first + 1 < params.slow_days * perDay + 1) return 0;
  const closes: number[] = [];
  for (let i = end; i >= first; i -= perDay) closes.unshift(candles[i]!.c);
  let fast = closes[0]!;
  let slow = closes[0]!;
  for (const close of closes.slice(1)) {
    fast += (2 / (params.fast_days + 1)) * (close - fast);
    slow += (2 / (params.slow_days + 1)) * (close - slow);
  }
  return fast > slow ? 1 : fast < slow ? -1 : 0;
}

/** Model (donchianTurtle.test.ts ile ayni, giris filtresiyle). `window` 0 ise butun gecmis, degilse son `window` mum. */
function model(candles: Candle[], params: Params, perDay: number, window: number, filter = true): Expected[] {
  const entryBars = params.entry_days * perDay;
  const exitBars = params.exit_days * perDay;
  const first = Math.max(entryBars, exitBars, params.atr_days * perDay);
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
    const start = window ? Math.max(0, i - window + 1) : 0;
    if (i === candles.length - 1 || i - start < first) continue;
    if (open) {
      const exit = channel(candles, i, exitBars);
      if (open.side === 'long' ? bar.c < exit.low : bar.c > exit.high) pendingExit = true;
      continue;
    }
    const entry = channel(candles, i, entryBars);
    const n = dailyN(candles, i, params.atr_days, perDay);
    const dir = filter ? trend(candles, start, i, params, perDay) : 0;
    if (bar.c > entry.high && (!filter || dir > 0)) pendingEntry = { side: 'long', sl: bar.c - params.stop_n * n };
    else if (bar.c < entry.low && (!filter || dir < 0)) pendingEntry = { side: 'short', sl: bar.c + params.stop_n * n };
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
  const instance = `turtle_trend_${randomUUID()}`;
  await worker.request('load', { instance, strategy_file: 'donchian_turtle_trend.py', params });
  const result = await worker.request<{ trades: Trade[] }>('backtest', {
    instance, candles, params, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, fill_model: 'pessimistic_ohlc', max_history_bars: window,
  });
  await worker.request('drop', { instance });
  return result.trades;
}

function expectSameTrades(trades: Trade[], want: Expected[]) {
  const got = trades.filter((trade) => trade.reason !== 'end_of_test');
  const shape = (trade: { side: string; entryTime: number; exitTime: number; reason: string }) => (
    { side: trade.side, entryTime: trade.entryTime, exitTime: trade.exitTime, reason: trade.reason }
  );
  expect(got.map(shape)).toEqual(want.map(shape));
  got.forEach((trade, i) => {
    expect(Math.abs(trade.slPrice! - want[i]!.sl) / Math.abs(want[i]!.sl)).toBeLessThan(1e-9);
  });
}

describe('donchian_turtle_trend.py (EXP-032)', () => {
  test('her islem testin kendi modeliyle ayni; filtre ters trend kirilimlarini eliyor (4h ve 1d, tum gecmis ve sinirli pencere)', async () => {
    const cases: Array<{ candles: Candle[]; perDay: number; params: Params; window: number }> = [
      { candles: regimeWalk(6000, H4, 7, 900), perDay: 6, params: { ...DEFAULTS, stop_n: 1 }, window: 0 },
      { candles: regimeWalk(6000, H4, 19, 700), perDay: 6, params: DEFAULTS, window: 700 },
      { candles: regimeWalk(1500, DAY, 11, 160), perDay: 1, params: { ...DEFAULTS, fast_days: 20, slow_days: 60, stop_n: 1.5 }, window: 0 },
    ];
    for (const { candles, perDay, params, window } of cases) {
      const want = model(candles, params, perDay, window);
      const unfiltered = model(candles, params, perDay, window, false);
      expect(want.length).toBeGreaterThan(10);
      expect(want.some((trade) => trade.side === 'long')).toBe(true);
      expect(want.some((trade) => trade.side === 'short')).toBe(true);
      expect(want.some((trade) => trade.reason === 'sl')).toBe(true);
      // Filtre bir seyi degistiriyor: filtresiz kuralin aldigi ama bu kuralin almadigi girisler var.
      const taken = new Set(want.map((trade) => `${trade.side}|${trade.entryTime}`));
      expect(unfiltered.filter((trade) => !taken.has(`${trade.side}|${trade.entryTime}`)).length).toBeGreaterThan(3);
      const trades = await backtest(candles, params, window);
      expectSameTrades(trades, want);
    }
  });

  test('yavas EMA icin yeterli gun yoksa giris yok', async () => {
    const candles = regimeWalk(500, H4, 7, 900);
    const trades = await backtest(candles, {}, 0);
    expect(trades.filter((trade) => trade.reason !== 'end_of_test')).toEqual([]);
    expect(model(candles, DEFAULTS, 6, 0, false).length).toBeGreaterThan(0);
  });
});
