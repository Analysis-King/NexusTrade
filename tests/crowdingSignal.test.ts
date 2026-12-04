/**
 * EXP-044 stratejisi (python/strategies/crowding_signal.py): pozisyonlanma metriginin (gla, tta, ttp, oi1d, tkr) z-skoru
 * `entry_z`'yi asinca `direction`'a gore giris (`fade`: z yuksekse short; `follow`: z yuksekse long), stop sinyal
 * kapanisindan `stop_n` x N, giris mumu dahil `hold_days` gunluk mum dolunca cikis. Beklenen islemler testin kendi
 * modeliyle; strateji gercek worker'da (`backtest` ve `portfolio_backtest`). Zaman cikisi motorun stratejiye verdigi
 * `portfolio.entry_time`'a dayanir. Metrikler mumlarda alan olarak (deney raporu `--metrics` ile ekler); bazi
 * mumlarda alan yok ya da null.
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle {
  t: number; o: number; h: number; l: number; c: number; v: number;
  gla?: number | null; tta?: number | null; ttp?: number | null; oi?: number | null; tkr?: number | null;
}
interface Trade { symbol?: string; side: string; entryTime: number; exitTime: number; slPrice: number | null; reason: string }
type Feature = 'gla' | 'tta' | 'ttp' | 'oi1d' | 'tkr';
interface Params { feature: Feature; direction: 'fade' | 'follow'; z_days: number; entry_z: number; hold_days: number; atr_days: number; stop_n: number }
interface Expected { side: 'long' | 'short'; entryTime: number; exitTime: number; reason: string; sl: number | null }

const H4 = 4 * 3_600_000;
const DAY = 86_400_000;
const T0 = Date.UTC(2022, 0, 1);
const SLIP = 0.0002;
const DEFAULTS: Params = { feature: 'gla', direction: 'fade', z_days: 20, entry_z: 2, hold_days: 3, atr_days: 20, stop_n: 2 };
const SHORT: Params = { feature: 'gla', direction: 'fade', z_days: 5, entry_z: 2, hold_days: 2, atr_days: 5, stop_n: 1 };

/** Fiyat ve metrikler icin rastgele yuruyus; metriklerde ara sira sicrama (asiri z) ve eksik veri. */
function series(count: number, step: number, seed: number): Candle[] {
  // mulberry32: ardisik degerler birbirinden bagimsiz (basit LCG'de metrikler fiyatla iliskili cikiyordu).
  let state = seed >>> 0;
  const rand = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = state;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const walk = (value: number, size: number) => value + (rand() - 0.5) * size + (rand() < 0.04 ? (rand() < 0.5 ? -1 : 1) * size * 6 : 0);
  const candles: Candle[] = [];
  let close = 100;
  let gla = Math.log(1.5);
  let tta = Math.log(1.8);
  let ttp = Math.log(1.2);
  let oi = Math.log(1e6);
  for (let i = 0; i < count; i += 1) {
    const open = close * (1 + (rand() - 0.5) * 0.01);
    close = open * (1 + (rand() - 0.5) * 0.05);
    const h = Math.max(open, close) * (1 + rand() * 0.02);
    const l = Math.min(open, close) * (1 - rand() * 0.02);
    gla = walk(gla, 0.04);
    tta = walk(tta, 0.05);
    ttp = walk(ttp, 0.03);
    oi = walk(oi, 0.02);
    const tkr = (rand() - 0.5) * 0.3 + (rand() < 0.03 ? (rand() < 0.5 ? -1 : 1) : 0);
    const candle: Candle = { t: T0 + i * step, o: open, h, l, c: close, v: 1000, gla: Math.exp(gla), tta: Math.exp(tta), ttp: Math.exp(ttp), oi: Math.exp(oi), tkr };
    const gap = rand();
    if (gap < 0.004) {
      delete candle.gla; delete candle.tta; delete candle.ttp; delete candle.oi; delete candle.tkr;
    } else if (gap < 0.012) {
      const name = (['gla', 'tta', 'ttp', 'oi', 'tkr'] as const)[Math.floor(rand() * 5)]!;
      candle[name] = null;
    }
    candles.push(candle);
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

const logPositive = (value: number | null | undefined) => (typeof value === 'number' && value > 0 ? Math.log(value) : null);

function featureValue(candles: Candle[], i: number, feature: Feature, perDay: number): number | null {
  const candle = candles[i]!;
  if (feature === 'tkr') return typeof candle.tkr === 'number' ? candle.tkr : null;
  if (feature !== 'oi1d') return logPositive(candle[feature]);
  if (i - perDay < 0) return null;
  const now = logPositive(candle.oi);
  const before = logPositive(candles[i - perDay]!.oi);
  return now === null || before === null ? null : now - before;
}

/** `end` (dahil) ile biten `bars` mumun z'si. */
function zscore(candles: Candle[], end: number, feature: Feature, bars: number, perDay: number): number | null {
  if (end + 1 < bars) return null;
  const values: number[] = [];
  for (let i = end - bars + 1; i <= end; i += 1) {
    const value = featureValue(candles, i, feature, perDay);
    if (value === null) return null;
    values.push(value);
  }
  const mean = values.reduce((a, b) => a + b, 0) / bars;
  const sd = Math.sqrt(values.reduce((a, b) => a + (b - mean) ** 2, 0) / bars);
  return sd > 0 ? (values[values.length - 1]! - mean) / sd : null;
}

function model(candles: Candle[], params: Params, perDay: number): Expected[] {
  const zBars = params.z_days * perDay;
  const atrBars = params.atr_days * perDay;
  const holdBars = params.hold_days * perDay;
  const trades: Expected[] = [];
  let open: { side: 'long' | 'short'; sl: number | null; entryTime: number; entryAt: number } | null = null;
  let pendingExit = false;
  let pendingEntry: { side: 'long' | 'short'; sl: number } | null = null;
  const done = (reason: string, exitTime: number) => {
    trades.push({ side: open!.side, entryTime: open!.entryTime, exitTime, reason, sl: open!.sl });
    open = null;
  };
  for (let i = 0; i < candles.length; i += 1) {
    const bar = candles[i]!;
    if (pendingExit && open) done('signal', bar.t);
    pendingExit = false;
    if (pendingEntry) {
      const fill = bar.o * (pendingEntry.side === 'long' ? 1 + SLIP : 1 - SLIP);
      const valid = pendingEntry.side === 'long' ? pendingEntry.sl < fill : pendingEntry.sl > fill;
      open = { side: pendingEntry.side, sl: valid ? pendingEntry.sl : null, entryTime: bar.t, entryAt: i };
      pendingEntry = null;
    }
    if (open && open.sl !== null && (open.side === 'long' ? bar.l <= open.sl : bar.h >= open.sl)) done('sl', bar.t);
    if (i === candles.length - 1) continue;
    if (open) {
      if (i - open.entryAt + 1 >= holdBars) pendingExit = true;
      continue;
    }
    if (i < atrBars) continue;
    const z = zscore(candles, i, params.feature, zBars, perDay);
    if (z === null || Math.abs(z) < params.entry_z) continue;
    const high = z > 0;
    const long = params.direction === 'fade' ? !high : high;
    const n = dailyN(candles, i, params.atr_days, perDay);
    pendingEntry = { side: long ? 'long' : 'short', sl: long ? bar.c - params.stop_n * n : bar.c + params.stop_n * n };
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
  const instance = `crowding_signal_${randomUUID()}`;
  await worker.request('load', { instance, strategy_file: 'crowding_signal.py', params });
  try {
    const result = await worker.request<{ trades: Trade[] }>('backtest', {
      instance, candles, params, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, fill_model: 'pessimistic_ohlc', max_history_bars: 0,
    });
    return result.trades.filter((trade) => trade.reason !== 'end_of_test');
  } finally {
    await worker.request('drop', { instance });
  }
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
}

describe('crowding_signal.py (EXP-044)', () => {
  const cases: Array<[Feature, 'fade' | 'follow', number]> = [
    ['gla', 'fade', 7], ['gla', 'follow', 7], ['tta', 'follow', 9], ['ttp', 'fade', 13], ['oi1d', 'follow', 17], ['tkr', 'fade', 19],
  ];
  for (const [feature, direction, seed] of cases) {
    test(`4h ${feature} ${direction}: every trade matches the model (entries, stops, time exits, missing data)`, { timeout: 60_000 }, async () => {
      const candles = series(3000, H4, seed);
      const params = { ...SHORT, feature, direction };
      const want = model(candles, params, 6);
      expectVariety(want);
      expectSameTrades(await backtest(candles, params), want);
    });
  }

  test('1d with the default settings matches the model', { timeout: 60_000 }, async () => {
    const candles = series(3000, DAY, 11);
    const want = model(candles, DEFAULTS, 1);
    expect(want.length).toBeGreaterThan(20);
    expect(new Set(want.map((trade) => trade.reason))).toEqual(new Set(['signal', 'sl']));
    expectSameTrades(await backtest(candles, {}), want);
  });

  test('edges: threshold, one missing value in the window, a stop beyond the entry open', { timeout: 60_000 }, async () => {
    // 1d, tkr: 0 ve gun 9'da 1 -> gun 9'un 5 gunluk z'si ~2 (pencere 0,0,0,0,1).
    const base = { feature: 'tkr' as const, direction: 'fade' as const, z_days: 5, hold_days: 2, atr_days: 2, stop_n: 2 };
    const day = (i: number, bar: Partial<Candle> = {}): Candle => ({ t: T0 + i * DAY, o: 100, h: 101, l: 99, c: 100, v: 1, tkr: 0, ...bar });
    const days = (marks: Record<number, Partial<Candle>>) => Array.from({ length: 16 }, (_, i) => day(i, marks[i]));
    const spike = days({ 9: { tkr: 1 } });
    const trades = await backtest(spike, { ...base, entry_z: 1.999 });
    expect(trades.map(shape)).toEqual([{ side: 'short', entryTime: T0 + 10 * DAY, exitTime: T0 + 12 * DAY, reason: 'signal' }]);
    expect(trades[0]!.slPrice).toBeCloseTo(100 + 2 * 2, 9);
    expect(await backtest(spike, { ...base, entry_z: 2.001 })).toEqual([]);
    const follow = await backtest(spike, { ...base, entry_z: 1.999, direction: 'follow' });
    expect(follow.map(shape)).toEqual([{ side: 'long', entryTime: T0 + 10 * DAY, exitTime: T0 + 12 * DAY, reason: 'signal' }]);
    // Pencerede tek eksik deger (gun 6 null ya da alan yok): giris yok.
    expect(await backtest(days({ 9: { tkr: 1 }, 6: { tkr: null } }), { ...base, entry_z: 1.999 })).toEqual([]);
    const noField = days({ 9: { tkr: 1 } });
    delete noField[6]!.tkr;
    expect(await backtest(noField, { ...base, entry_z: 1.999 })).toEqual([]);
    // Tutma suresi giris mumundan sayilir: 1 gun tutunca giris mumunun kapanisinda kapat.
    const one = await backtest(spike, { ...base, entry_z: 1.999, hold_days: 1 });
    expect(one.map(shape)).toEqual([{ side: 'short', entryTime: T0 + 10 * DAY, exitTime: T0 + 11 * DAY, reason: 'signal' }]);
    // Acilis stopun otesinde (gun 10 acilisi 110 > stop 104): stop kabul edilmez, islem sadece zaman cikisiyla.
    const gapped = await backtest(days({ 9: { tkr: 1 }, 10: { o: 110, h: 111, l: 109, c: 110 } }), { ...base, entry_z: 1.999 });
    expect(gapped.map(shape)).toEqual([{ side: 'short', entryTime: T0 + 10 * DAY, exitTime: T0 + 12 * DAY, reason: 'signal' }]);
    expect(gapped[0]!.slPrice).toBeNull();
  });

  test('unknown feature or direction is an error', { timeout: 60_000 }, async () => {
    const candles = series(200, DAY, 3);
    await expect(backtest(candles, { feature: 'xyz' as Feature })).rejects.toThrow(/Bilinmeyen feature/);
    await expect(backtest(candles, { direction: 'up' as 'fade' })).rejects.toThrow(/Bilinmeyen direction/);
  });

  test('portfolio engine with one slot: the larger |z| enters (quality = |z|, score_mode quality)', { timeout: 60_000 }, async () => {
    // 1d, tkr, 5 gunluk z, esik 1,5: AAA 0 ve gun 9'da +-1 (ilk z gun 9'da, |z| = 2); BBB'nin ilk esigi asan z'si de gun
    // 9'da (1,83), sonra esik asilmiyor.
    const params = { feature: 'tkr' as const, direction: 'fade' as const, z_days: 5, entry_z: 1.5, hold_days: 2, atr_days: 2, stop_n: 2 };
    const day = (i: number, tkr: number): Candle => ({ t: T0 + i * DAY, o: 100, h: 101, l: 99, c: 100, v: 1, tkr });
    const make = (values: number[]) => values.map((tkr, i) => day(i, tkr));
    const zeros = (at: number, value: number) => Array.from({ length: 16 }, (_, i) => (i === at ? value : 0));
    const run = async (aaa: Candle[], bbb: Candle[]) => {
      const result = await worker.request<{ closed: Trade[] }>('portfolio_backtest', {
        strategy_file: 'crowding_signal.py', params, datasets: { 'AAAUSDT|1d': aaa, 'BBBUSDT|1d': bbb },
        max_positions: 1, leverage: 1, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_history_bars: 0, score_mode: 'quality',
      });
      return result.closed.filter((trade) => trade.reason !== 'end_of_test').map((trade) => [trade.symbol, trade.side, trade.entryTime]);
    };
    const bbb = make([0.5, 0.25, 0.75, 0.25, 0, 0.25, 0.5, 0.5, 0.25, 1, 0, 0, 0, 0.5, 0.25, 0.5]);
    expect(await run(make(zeros(9, 1)), bbb)).toEqual([['AAAUSDT', 'short', T0 + 10 * DAY]]);
    expect(await run(make(zeros(9, -1)), bbb)).toEqual([['AAAUSDT', 'long', T0 + 10 * DAY]]);
    expect(await run(make(zeros(9, 0)), bbb)).toEqual([['BBBUSDT', 'short', T0 + 10 * DAY]]);
  });

  test('portfolio engine: each symbol matches the single-symbol model (entry time reaches the strategy)', { timeout: 60_000 }, async () => {
    const aaa = series(2000, H4, 21);
    const bbb = series(2000, H4, 23);
    const params = { ...SHORT, feature: 'tta' as const };
    const result = await worker.request<{ closed: Trade[] }>('portfolio_backtest', {
      strategy_file: 'crowding_signal.py',
      params,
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
      const want = model(candles, params, 6);
      expect(want.filter((trade) => trade.reason === 'signal').length).toBeGreaterThan(5);
      expectSameTrades(closed.filter((trade) => trade.symbol === symbol), want);
    }
  });
});
