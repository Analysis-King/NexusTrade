/**
 * EXP-022 stratejisi (python/strategies/donchian_turtle_ls.py): kapanis onceki N gunun en yuksegini kirinca
 * long, en dusugunu kirinca short; ters yonde M gunluk kanal kirilinca cikis; ilk stop k x N (N: gunluk
 * esdeger ortalama gercek aralik). Beklenen islemler sentetik mumlarda testin kendi modeliyle bulunur;
 * strateji gercek worker'da (`backtest`) calisir.
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
interface Trade {
  side: string;
  entryTime: number;
  entryPrice: number;
  slPrice: number | null;
  exitTime: number;
  exitPrice: number;
  rMultiple: number | null;
  reason: string;
}
interface Params { entry_days: number; exit_days: number; atr_days: number; stop_n: number }
interface Expected { side: 'long' | 'short'; entryTime: number; exitTime: number; reason: string; sl: number }

const DAY = 86_400_000;
const H4 = 4 * 3_600_000;
const T0 = Date.UTC(2020, 0, 1);
const SLIP = 0.0002;
const DEFAULTS: Params = { entry_days: 20, exit_days: 10, atr_days: 20, stop_n: 2 };

/** Kapanislardan mum: acilis bir onceki kapanis, fitiller 0,5. `lows` / `highs` belirli mumlarda fitili uzatir. */
function candlesFrom(closes: number[], step: number, extremes: { lows?: Record<number, number>; highs?: Record<number, number> } = {}): Candle[] {
  return closes.map((c, i) => {
    const o = i === 0 ? c : closes[i - 1]!;
    return {
      t: T0 + i * step,
      o,
      h: extremes.highs?.[i] ?? Math.max(o, c) + 0.5,
      l: extremes.lows?.[i] ?? Math.min(o, c) - 0.5,
      c,
      v: 1000,
    };
  });
}

/** Yatay bant, yukselis, sert dusus, dipte yatay bant, yeniden yukselis. */
function phasedCloses(): number[] {
  const closes: number[] = [];
  for (let i = 0; i < 200; i += 1) closes.push(100 + 3 * Math.sin(i / 5));
  for (let i = 0; i < 60; i += 1) closes.push(closes.at(-1)! + 1);
  for (let i = 0; i < 120; i += 1) closes.push(closes.at(-1)! - 1.5);
  const floor = closes.at(-1)!;
  for (let i = 0; i < 100; i += 1) closes.push(floor + 2 * Math.sin(i / 4));
  for (let i = 0; i < 60; i += 1) closes.push(closes.at(-1)! + 1);
  return closes;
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

/**
 * Model: kapanista karar, sonraki acilista islem; stop giris mumundan itibaren fitil degince. Pozisyondayken
 * tek karar cikis; stop ya da cikis olan mumun kapanisinda yeni kirilim varsa giris.
 */
function model(candles: Candle[], params: Params, perDay: number): Expected[] {
  const entryBars = params.entry_days * perDay;
  const exitBars = params.exit_days * perDay;
  const atrBars = params.atr_days * perDay;
  const first = Math.max(entryBars, exitBars, atrBars);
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
    if (i === candles.length - 1 || i < first) continue;
    if (open) {
      const exit = channel(candles, i, exitBars);
      if (open.side === 'long' ? bar.c < exit.low : bar.c > exit.high) pendingExit = true;
      continue;
    }
    const entry = channel(candles, i, entryBars);
    const n = dailyN(candles, i, params.atr_days, perDay);
    if (bar.c > entry.high) pendingEntry = { side: 'long', sl: bar.c - params.stop_n * n };
    else if (bar.c < entry.low) pendingEntry = { side: 'short', sl: bar.c + params.stop_n * n };
  }
  return trades;
}

function randomWalk(count: number, step: number, seed: number): Candle[] {
  let state = seed;
  const rand = () => { state = (state * 1103515245 + 12345) % 2 ** 31; return state / 2 ** 31; };
  const candles: Candle[] = [];
  let close = 100;
  for (let i = 0; i < count; i += 1) {
    // Acilis bosluklu: onceki kapanis mumun araliginin disinda kalabilsin (gercek aralikta onceki kapanis).
    const open = close * (1 + (rand() - 0.5) * 0.03);
    close = open * (1 + (rand() - 0.5) * 0.04);
    const h = Math.max(open, close) * (1 + rand() * 0.015);
    const l = Math.min(open, close) * (1 - rand() * 0.015);
    candles.push({ t: T0 + i * step, o: open, h, l, c: close, v: 1000 });
  }
  return candles;
}

let worker: PythonWorker;

beforeAll(() => {
  worker = startPythonWorker({ timeoutMs: 60_000 });
});

afterAll(() => {
  worker?.close();
});

async function backtest(candles: Candle[], params: Partial<Params>): Promise<Trade[]> {
  const instance = `turtle_${randomUUID()}`;
  await worker.request('load', { instance, strategy_file: 'donchian_turtle_ls.py', params });
  const result = await worker.request<{ trades: Trade[] }>('backtest', {
    instance, candles, params, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, fill_model: 'pessimistic_ohlc', max_history_bars: 0,
  });
  await worker.request('drop', { instance });
  return result.trades;
}

/** Yon, giris, cikis ve sebep birebir; stop goreli 1e-9 icinde (toplama sirasi son hanede fark yaratabilir). */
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

describe('donchian_turtle_ls.py (EXP-022)', () => {
  test('4h ve 1d mumda kanal kirilimiyla long ve short, ters kanalda sonraki acilista cikis; stop k x N', async () => {
    const closes = phasedCloses();
    const cases: Array<{ step: number; perDay: number; params: Partial<Params> }> = [
      { step: H4, perDay: 6, params: {} },
      { step: DAY, perDay: 1, params: { entry_days: 30, exit_days: 12, atr_days: 15, stop_n: 2.5 } },
    ];
    for (const { step, perDay, params } of cases) {
      const candles = candlesFrom(closes, step);
      const full = { ...DEFAULTS, ...params };
      const want = model(candles, full, perDay);
      const sides = want.map((trade) => trade.side);
      expect(sides).toContain('long');
      expect(sides).toContain('short');
      expect(want.filter((trade) => trade.reason === 'signal').length).toBeGreaterThanOrEqual(2);

      const trades = await backtest(candles, params);
      expectSameTrades(trades, want);
      for (const trade of trades.filter((item) => item.reason === 'signal')) {
        const entry = candles.findIndex((candle) => candle.t === trade.entryTime);
        const exit = candles.findIndex((candle) => candle.t === trade.exitTime);
        const long = trade.side === 'long';
        // Sinyal mumunun kapanisi = giris mumunun acilisi; kayma aleyhte.
        expect(trade.entryPrice).toBeCloseTo(candles[entry - 1]!.c * (long ? 1 + SLIP : 1 - SLIP), 6);
        expect(trade.exitPrice).toBeCloseTo(candles[exit - 1]!.c * (long ? 1 - SLIP : 1 + SLIP), 6);
        // Stop sinyal mumunda: kapanis -/+ k x N.
        const n = dailyN(candles, entry - 1, full.atr_days, perDay);
        expect(trade.slPrice).toBeCloseTo(candles[entry - 1]!.c + (long ? -1 : 1) * full.stop_n * n, 6);
      }
    }
  });

  test('ilk stop dokununca cikis (long ve short); stop sonradan tasinmaz', async () => {
    const closes = phasedCloses();
    const plain = candlesFrom(closes, H4);
    const want = model(plain, DEFAULTS, 6);
    const long = want.find((trade) => trade.side === 'long')!;
    const short = want.find((trade) => trade.side === 'short')!;
    const longEntry = plain.findIndex((candle) => candle.t === long.entryTime);
    const shortEntry = plain.findIndex((candle) => candle.t === short.entryTime);

    // Girisin 2 mum sonrasinda fitil stopun 1 otesine uzar; kapanislar degismez.
    for (const [index, side, sl] of [[longEntry + 2, 'long', long.sl], [shortEntry + 2, 'short', short.sl]] as const) {
      const extremes = side === 'long' ? { lows: { [index]: sl - 1 } } : { highs: { [index]: sl + 1 } };
      const candles = candlesFrom(closes, H4, extremes);
      const trades = await backtest(candles, {});
      const trade = trades.find((item) => item.side === side)!;
      expect(trade.reason).toBe('sl');
      expect(trade.exitTime).toBe(candles[index]!.t);
      expect(trade.slPrice).toBeCloseTo(sl, 6);
      expect(trade.exitPrice).toBeCloseTo(sl * (side === 'long' ? 1 - SLIP : 1 + SLIP), 6);
      expect(trade.rMultiple!).toBeLessThan(-1);
      expect(trade.rMultiple!).toBeGreaterThan(-1.1);
    }
  });

  test('rastgele yuruyuste her islem testin kendi modeliyle ayni (yon, giris, cikis, sebep, stop)', async () => {
    // Dar stop: stoplu cikislar da modele girsin. 4h'de gun 6 mum, 1d'de 1 mum.
    const cases: Array<{ candles: Candle[]; perDay: number; params: Params }> = [
      { candles: randomWalk(6000, H4, 7), perDay: 6, params: { ...DEFAULTS, stop_n: 1 } },
      { candles: randomWalk(1500, DAY, 11), perDay: 1, params: { entry_days: 10, exit_days: 5, atr_days: 10, stop_n: 1 } },
    ];
    for (const { candles, perDay, params } of cases) {
      const want = model(candles, params, perDay);
      expect(want.length).toBeGreaterThan(20);
      expect(want.some((trade) => trade.reason === 'sl')).toBe(true);
      expect(want.some((trade) => trade.side === 'long')).toBe(true);
      expect(want.some((trade) => trade.side === 'short')).toBe(true);
      const trades = await backtest(candles, params);
      expectSameTrades(trades, want);
    }
  });
});
