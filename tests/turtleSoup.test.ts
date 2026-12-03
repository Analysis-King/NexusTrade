/**
 * EXP-043 stratejisi (python/strategies/turtle_soup.py): basarisiz kanal kirilimini tersine alir. Mumun ucu onceki
 * `entry_days` gunun ucunu asip kapanis kanalin icinde kalirsa (onceki uc en az `prior_days` gun once) ters yonde
 * giris; stop sinyal mumunun ucu (kapanistan en az `min_stop_n` x N), `hold_days` gun sonra cikis. Beklenen islemler
 * testin kendi modeliyle; strateji gercek worker'da (`backtest` ve `portfolio_backtest`). Zaman cikisi motorun
 * stratejiye verdigi `portfolio.entry_time`'a dayanir; ikisinde de bu alan olmazsa islemler modelden ayrilir.
 * Motor kurali: giris fiyati (acilis + kayma) stopun otesindeyse stop kabul edilmez; sabit boyutta islem stopsuz
 * acilir (sadece zaman cikisi), risk boyutlamasinda hic acilmaz.
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
interface Trade { symbol?: string; side: string; entryTime: number; exitTime: number; slPrice: number | null; reason: string }
interface Params { entry_days: number; prior_days: number; hold_days: number; atr_days: number; min_stop_n: number }
interface Expected { side: 'long' | 'short'; entryTime: number; exitTime: number; reason: string; sl: number | null; floor: boolean }

const H4 = 4 * 3_600_000;
const DAY = 86_400_000;
const T0 = Date.UTC(2021, 0, 1);
const DEFAULTS: Params = { entry_days: 20, prior_days: 4, hold_days: 3, atr_days: 20, min_stop_n: 0.5 };
const SLIP = 0.0002;
const SHORT: Params = { entry_days: 5, prior_days: 2, hold_days: 2, atr_days: 5, min_stop_n: 0.5 };

/** Rastgele yuruyus; arada uzun fitilli mumlar (kanal disina tasip geri kapanan mumlar daha sik olsun). */
function randomWalk(count: number, step: number, seed: number): Candle[] {
  let state = seed;
  const rand = () => { state = (state * 1103515245 + 12345) % 2 ** 31; return state / 2 ** 31; };
  const candles: Candle[] = [];
  let close = 100;
  for (let i = 0; i < count; i += 1) {
    const open = close * (1 + (rand() - 0.5) * 0.01);
    close = open * (1 + (rand() - 0.5) * 0.04);
    const wick = rand() < 0.15 ? 0.06 : 0.015;
    const h = Math.max(open, close) * (1 + rand() * wick);
    const l = Math.min(open, close) * (1 - rand() * wick);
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

/** Sinyal mumu haric onceki `bars` mumun uclari ve en yakin goruldukleri mum. */
function extremes(candles: Candle[], end: number, bars: number) {
  let low = Infinity;
  let lowAt = -1;
  let high = -Infinity;
  let highAt = -1;
  for (let i = end - bars; i < end; i += 1) {
    if (candles[i]!.l <= low) { low = candles[i]!.l; lowAt = i; }
    if (candles[i]!.h >= high) { high = candles[i]!.h; highAt = i; }
  }
  return { low, lowAge: end - lowAt, high, highAge: end - highAt };
}

function model(candles: Candle[], params: Params, perDay: number): Expected[] {
  const entryBars = params.entry_days * perDay;
  const first = Math.max(entryBars, params.atr_days * perDay);
  const holdBars = params.hold_days * perDay;
  const minAge = params.prior_days * perDay;
  const trades: Expected[] = [];
  let open: { side: 'long' | 'short'; sl: number | null; floor: boolean; entryTime: number; entryAt: number } | null = null;
  let pendingExit = false;
  let pendingEntry: { side: 'long' | 'short'; sl: number; floor: boolean } | null = null;
  const done = (reason: string, exitTime: number) => {
    trades.push({ side: open!.side, entryTime: open!.entryTime, exitTime, reason, sl: open!.sl, floor: open!.floor });
    open = null;
  };
  for (let i = 0; i < candles.length; i += 1) {
    const bar = candles[i]!;
    if (pendingExit && open) done('signal', bar.t);
    pendingExit = false;
    if (pendingEntry) {
      const fill = bar.o * (pendingEntry.side === 'long' ? 1 + SLIP : 1 - SLIP);
      const valid = pendingEntry.side === 'long' ? pendingEntry.sl < fill : pendingEntry.sl > fill;
      open = { ...pendingEntry, sl: valid ? pendingEntry.sl : null, entryTime: bar.t, entryAt: i };
      pendingEntry = null;
    }
    if (open && open.sl !== null && (open.side === 'long' ? bar.l <= open.sl : bar.h >= open.sl)) done('sl', bar.t);
    if (i === candles.length - 1 || i < first) continue;
    if (open) {
      if (i - open.entryAt + 1 >= holdBars) pendingExit = true;
      continue;
    }
    const x = extremes(candles, i, entryBars);
    const long = bar.l < x.low && x.low < bar.c && x.lowAge >= minAge;
    const short = bar.h > x.high && x.high > bar.c && x.highAge >= minAge;
    if (long === short) continue;
    const n = dailyN(candles, i, params.atr_days, perDay);
    if (long) {
      const floor = bar.c - params.min_stop_n * n;
      pendingEntry = { side: 'long', sl: Math.min(bar.l, floor), floor: floor < bar.l };
    } else {
      const floor = bar.c + params.min_stop_n * n;
      pendingEntry = { side: 'short', sl: Math.max(bar.h, floor), floor: floor > bar.h };
    }
  }
  return trades;
}

let worker: PythonWorker;

beforeAll(() => {
  worker = startPythonWorker({ timeoutMs: 60_000 });
});

afterAll(() => {
  worker?.close();
});

async function backtest(candles: Candle[], params: Partial<Params>): Promise<Trade[]> {
  const instance = `turtle_soup_${randomUUID()}`;
  await worker.request('load', { instance, strategy_file: 'turtle_soup.py', params });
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
    const sl = want[i]!.sl;
    if (sl === null) expect(trade.slPrice).toBeNull();
    else expect(Math.abs(trade.slPrice! - sl) / Math.abs(sl)).toBeLessThan(1e-9);
  });
}

function expectVariety(want: Expected[]) {
  for (const side of ['long', 'short']) {
    for (const reason of ['signal', 'sl']) {
      expect(want.filter((trade) => trade.side === side && trade.reason === reason).length).toBeGreaterThan(2);
    }
  }
  // Stop iki kolu da: sinyal mumunun ucu ve N tabani.
  expect(want.filter((trade) => trade.floor).length).toBeGreaterThan(2);
  expect(want.filter((trade) => !trade.floor).length).toBeGreaterThan(2);
}

describe('turtle_soup.py (EXP-043)', () => {
  test('4h: every trade matches the model (entries, stops, time exits)', { timeout: 60_000 }, async () => {
    const candles = randomWalk(3000, H4, 7);
    const want = model(candles, SHORT, 6);
    expectVariety(want);
    expectSameTrades(await backtest(candles, SHORT), want);
  });

  test('1d with the default settings matches the model', { timeout: 60_000 }, async () => {
    const candles = randomWalk(3000, DAY, 11);
    const want = model(candles, DEFAULTS, 1);
    expect(want.length).toBeGreaterThan(20);
    expect(new Set(want.map((trade) => trade.reason))).toEqual(new Set(['signal', 'sl']));
    expectSameTrades(await backtest(candles, {}), want);
  });

  test('stop floor setting: 0 puts the stop at the signal candle extreme', { timeout: 60_000 }, async () => {
    const candles = randomWalk(3000, H4, 13);
    const params = { ...SHORT, min_stop_n: 0 };
    const want = model(candles, params, 6);
    expect(want.length).toBeGreaterThan(20);
    expect(want.every((trade) => !trade.floor)).toBe(true);
    // Stop sinyal mumunun ucunda: acilis bazen stopun otesinde, o islemler stopsuz (sadece zaman cikisi).
    expect(want.some((trade) => trade.sl === null)).toBe(true);
    expectSameTrades(await backtest(candles, params), want);
  });

  test('edges: a recent equal low resets the age; a close exactly at the old high is not back inside', { timeout: 60_000 }, async () => {
    // 1d, 5 gunluk kanal, onceki uc en az 2 gun once, 2 gun tut, stop sinyal mumunun ucu.
    const params = { entry_days: 5, prior_days: 2, hold_days: 2, atr_days: 2, min_stop_n: 0 };
    const day = (i: number, bar: Partial<Candle> = {}): Candle => ({ t: T0 + i * DAY, o: 100, h: 101, l: 99, c: 100, v: 1, ...bar });
    const series = (marks: Record<number, Partial<Candle>>) => Array.from({ length: 14 }, (_, i) => day(i, marks[i]));
    // Long: dip 95 (gun 4), sinyal gun 8 (en dusuk 94, kapanis 97). Gun 7 de 95'e inerse en yakin dip 1 gun once.
    const longMarks = { 4: { l: 95 }, 8: { o: 99, h: 100, l: 94, c: 97 } };
    const tied = await backtest(series({ ...longMarks, 7: { l: 95 } }), params);
    const clean = await backtest(series({ ...longMarks, 7: { l: 96 } }), params);
    expect(tied).toEqual([]);
    expect(clean.map(shape)).toEqual([{ side: 'long', entryTime: T0 + 9 * DAY, exitTime: T0 + 11 * DAY, reason: 'signal' }]);
    expect(clean[0]!.slPrice).toBe(94);
    // Short: tepe 105 (gun 4), sinyal gun 8 en yuksek 106. Kapanis tam 105 ise iceri donmus sayilmaz.
    const shortMarks = (close: number) => series({ 4: { h: 105 }, 8: { o: 101, h: 106, l: 100, c: close } });
    expect(await backtest(shortMarks(105), params)).toEqual([]);
    const short = await backtest(shortMarks(104), params);
    expect(short.map(shape)).toEqual([{ side: 'short', entryTime: T0 + 9 * DAY, exitTime: T0 + 11 * DAY, reason: 'signal' }]);
    expect(short[0]!.slPrice).toBe(106);
  });

  test('portfolio engine: each symbol matches the single-symbol model (entry time reaches the strategy)', { timeout: 60_000 }, async () => {
    const aaa = randomWalk(2000, H4, 21);
    const bbb = randomWalk(2000, H4, 23);
    const result = await worker.request<{ closed: Trade[] }>('portfolio_backtest', {
      strategy_file: 'turtle_soup.py',
      params: SHORT,
      datasets: { 'AAAUSDT|4h': aaa, 'BBBUSDT|4h': bbb },
      max_positions: 2,
      leverage: 1,
      initial_capital: 1000,
      fee_bps: 10,
      slippage_bps: 2,
      max_history_bars: 0,
    });
    const closed = result.closed.filter((trade) => trade.reason !== 'end_of_test');
    for (const [symbol, candles] of [['AAAUSDT', aaa], ['BBBUSDT', bbb]] as const) {
      const want = model(candles, SHORT, 6);
      expect(want.filter((trade) => trade.reason === 'signal').length).toBeGreaterThan(5);
      expectSameTrades(closed.filter((trade) => trade.symbol === symbol), want);
    }
  });
});
