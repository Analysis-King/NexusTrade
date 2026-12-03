/**
 * EXP-034 stratejisi (python/strategies/donchian_turtle_ranked.py): EXP-022 turtle kurali aynen + giris sinyalinde
 * puan: quality = yon x (son kapanis - `entry_days` gun onceki kapanis) / N. Portfoy `score_mode: 'quality'` ile
 * ayni mumdaki adaylari bu puana gore siralar. Islemler turtle ile ayni olmali; sadece secim degisir.
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
interface Trade {
  symbol?: string; side: string; entryTime: number; exitTime: number; slPrice: number | null; reason: string;
  meta?: { quality?: number };
}

const DAY = 86_400_000;
const H4 = 4 * 3_600_000;
const T0 = Date.UTC(2020, 0, 1);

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

/** Testin puan tanimi: sinyal mumu `i` (girisin bir onceki mumu), 20 gun = 20 x perDay mum once. */
function quality(candles: Candle[], i: number, side: string, perDay: number): number {
  const sign = side === 'long' ? 1 : -1;
  return (sign * (candles[i]!.c - candles[i - 20 * perDay]!.c)) / dailyN(candles, i, 20, perDay);
}

let worker: PythonWorker;

beforeAll(() => {
  worker = startPythonWorker({ timeoutMs: 120_000 });
});

afterAll(() => {
  worker?.close();
});

async function backtest(strategy: string, candles: Candle[]): Promise<Trade[]> {
  const instance = `turtle_ranked_${randomUUID()}`;
  await worker.request('load', { instance, strategy_file: strategy, params: {} });
  const result = await worker.request<{ trades: Trade[] }>('backtest', {
    instance, candles, params: {}, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, fill_model: 'pessimistic_ohlc',
  });
  await worker.request('drop', { instance });
  return result.trades.filter((trade) => trade.reason !== 'end_of_test');
}

describe('donchian_turtle_ranked.py (EXP-034)', () => {
  test('islemler turtle ile ayni; her girisin puani testin tanimiyla ayni (4h ve 1d)', async () => {
    const cases = [
      { candles: regimeWalk(4000, H4, 7, 900), perDay: 6 },
      { candles: regimeWalk(1500, DAY, 11, 160), perDay: 1 },
    ];
    for (const { candles, perDay } of cases) {
      const ranked = await backtest('donchian_turtle_ranked.py', candles);
      const plain = await backtest('donchian_turtle_ls.py', candles);
      const shape = (trade: Trade) => [trade.side, trade.entryTime, trade.exitTime, trade.reason, trade.slPrice];
      expect(ranked.length).toBeGreaterThan(10);
      expect(ranked.map(shape)).toEqual(plain.map(shape));
      const index = new Map(candles.map((candle, i) => [candle.t, i]));
      for (const trade of ranked) {
        const signal = index.get(trade.entryTime)! - 1;
        const want = quality(candles, signal, trade.side, perDay);
        // 20 gun onceki kapanis kanalin ilk mumu: kirilimda puan hep arti.
        expect(want).toBeGreaterThan(0);
        expect(Math.abs(trade.meta!.quality! - want)).toBeLessThan(1e-9 * Math.max(1, Math.abs(want)));
      }
      expect(ranked.some((trade) => trade.side === 'short')).toBe(true);
    }
  });

  test('portfoy: tek yer varken ayni mumda kiran iki sembolden puani yuksek olan alinir (puansizda ada gore)', async () => {
    const flat = (t: number): Candle => ({ t, o: 100, h: 100.5, l: 99.5, c: 100, v: 1000 });
    const build = (dip: boolean): Candle[] => Array.from({ length: 40 }, (_, i) => {
      const t = T0 + i * DAY;
      if (dip && i === 10) return { t, o: 100, h: 100.5, l: 89.5, c: 90, v: 1000 };
      if (dip && i === 11) return { t, o: 90, h: 100.5, l: 89.5, c: 100, v: 1000 };
      if (i === 30) return { t, o: 100, h: 102.5, l: 99.5, c: 102, v: 1000 };
      if (i > 30 && i < 36) return { t, o: 102 + (i - 31) * 0.5, h: 103 + (i - 31) * 0.5, l: 101.5 + (i - 31) * 0.5, c: 102.5 + (i - 31) * 0.5, v: 1000 };
      if (i === 36) return { t, o: 104, h: 104, l: 94, c: 95, v: 1000 };
      if (i > 36) return { t, o: 95, h: 95.5, l: 94.5, c: 95, v: 1000 };
      return flat(t);
    });
    const weak = build(false);
    const strong = build(true);
    expect(quality(strong, 30, 'long', 1)).toBeGreaterThan(2 * quality(weak, 30, 'long', 1));
    const run = (scoreMode: string) => worker.request<{ closed: Trade[] }>('portfolio_backtest', {
      strategy_file: 'donchian_turtle_ranked.py', params: {},
      datasets: { 'AAAUSDT|1d': weak, 'ZZZUSDT|1d': strong },
      initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: 1, leverage: 1,
      score_mode: scoreMode, entry_intervals: ['1d'], confirm_intervals: [], confirm_bars: 3,
      max_history_bars: 150, start_time: T0, require_full_window: false,
    });
    // Gun 30'daki iki kirilimdan sadece biri yer buluyor (sonraki gunlerdeki short'lar bu testin konusu degil).
    const first = (trades: Trade[]) => trades.filter((trade) => trade.entryTime === T0 + 31 * DAY)
      .map((trade) => [trade.symbol, trade.side]);
    const ranked = await run('quality');
    expect(first(ranked.closed)).toEqual([['ZZZUSDT', 'long']]);
    expect(ranked.closed[0]!.meta!.quality).toBeCloseTo(quality(strong, 30, 'long', 1), 9);
    const plain = await run('target_distance');
    expect(first(plain.closed)).toEqual([['AAAUSDT', 'long']]);
  });
});
