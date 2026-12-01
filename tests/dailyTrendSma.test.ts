/**
 * EXP-021 stratejisi (python/strategies/daily_trend_sma_long.py): kapanis N mumluk SMA'yi yukari kesince
 * long, SMA'nin altinda kapaninca cikis, ilk stop k ATR. Beklenen islemler sentetik mumlarda testin kendi
 * hesabiyla bulunur; strateji gercek worker'da (`backtest`) calisir.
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

const DAY = 86_400_000;
const T0 = Date.UTC(2020, 0, 1);
const SLIP = 0.0002;

/** Kapanislardan mum: acilis bir onceki kapanis, fitiller 0,5. `lows` belirli mumlarda dibi asagi ceker. */
function candlesFrom(closes: number[], lows: Record<number, number> = {}): Candle[] {
  return closes.map((c, i) => {
    const o = i === 0 ? c : closes[i - 1]!;
    return { t: T0 + i * DAY, o, h: Math.max(o, c) + 0.5, l: lows[i] ?? Math.min(o, c) - 0.5, c, v: 1000 };
  });
}

/** 120 mum yavas dusus, 40 mum yukselis, 60 mum sert dusus. */
function trendCloses(): number[] {
  const closes: number[] = [];
  for (let i = 0; i < 120; i += 1) closes.push(100 - i * 0.1);
  for (let i = 0; i < 40; i += 1) closes.push(closes.at(-1)! + 1);
  for (let i = 0; i < 60; i += 1) closes.push(closes.at(-1)! - 1.5);
  return closes;
}

function sma(closes: number[], end: number, period: number): number {
  let sum = 0;
  for (let i = end - period + 1; i <= end; i += 1) sum += closes[i]!;
  return sum / period;
}

function atr(candles: Candle[], end: number, period: number): number {
  let sum = 0;
  for (let i = end - period + 1; i <= end; i += 1) {
    const prev = candles[i - 1]!.c;
    sum += Math.max(candles[i]!.h - candles[i]!.l, Math.abs(candles[i]!.h - prev), Math.abs(candles[i]!.l - prev));
  }
  return sum / period;
}

/** Testin kendi hesabi: ilk yukari kesisim mumu ve ondan sonra SMA'nin altindaki ilk kapanis. */
function expectedTrade(candles: Candle[], period: number, stopAtr: number) {
  const closes = candles.map((c) => c.c);
  let cross = -1;
  for (let i = period + 1; i < closes.length; i += 1) {
    if (closes[i - 1]! <= sma(closes, i - 1, period) && closes[i]! > sma(closes, i, period)) { cross = i; break; }
  }
  let exit = -1;
  for (let j = cross + 1; j < closes.length; j += 1) {
    if (closes[j]! < sma(closes, j, period)) { exit = j; break; }
  }
  return { cross, exit, sl: closes[cross]! - stopAtr * atr(candles, cross, 14) };
}

let worker: PythonWorker;

beforeAll(() => {
  worker = startPythonWorker({ timeoutMs: 60_000 });
});

afterAll(() => {
  worker?.close();
});

async function backtest(candles: Candle[], params: Record<string, unknown>): Promise<Trade[]> {
  const instance = `trend_${randomUUID()}`;
  await worker.request('load', { instance, strategy_file: 'daily_trend_sma_long.py', params });
  const result = await worker.request<{ trades: Trade[] }>('backtest', {
    instance, candles, params, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, fill_model: 'pessimistic_ohlc', max_history_bars: 0,
  });
  await worker.request('drop', { instance });
  return result.trades;
}

describe('daily_trend_sma_long.py (EXP-021)', () => {
  test('SMA yukari kesisiminde long, SMA altinda kapanista bir sonraki acilista cikis; stop k ATR', async () => {
    const candles = candlesFrom(trendCloses());
    for (const [period, stopAtr] of [[100, 3], [50, 2]] as const) {
      const params = period === 100 ? {} : { sma_period: period, stop_atr: stopAtr };
      const want = expectedTrade(candles, period, stopAtr);
      expect(want.cross).toBeGreaterThan(0);
      expect(want.exit).toBeGreaterThan(want.cross);

      const trades = await backtest(candles, params);
      // Dusus bolumunde short yok: tek islem, long.
      expect(trades).toHaveLength(1);
      const trade = trades[0]!;
      expect(trade.side).toBe('long');
      expect(trade.reason).toBe('signal');
      expect(trade.entryTime).toBe(candles[want.cross + 1]!.t);
      expect(trade.entryPrice).toBeCloseTo(candles[want.cross]!.c * (1 + SLIP), 6);
      expect(trade.slPrice).toBeCloseTo(want.sl, 6);
      expect(trade.exitTime).toBe(candles[want.exit + 1]!.t);
      expect(trade.exitPrice).toBeCloseTo(candles[want.exit]!.c * (1 - SLIP), 6);
      expect(trade.rMultiple).not.toBeNull();
    }
  });

  test('ilk stop dokununca cikis; stop sonradan tasinmaz', async () => {
    const closes = trendCloses();
    const plain = candlesFrom(closes);
    const want = expectedTrade(plain, 100, 3);
    // Girisin 3 mum sonrasinda dip stopun 1 altina iner; kapanis degismez (SMA'nin ustunde kalir).
    const candles = candlesFrom(closes, { [want.cross + 3]: want.sl - 1 });

    const trades = await backtest(candles, {});
    expect(trades[0]!.reason).toBe('sl');
    expect(trades[0]!.exitTime).toBe(candles[want.cross + 3]!.t);
    expect(trades[0]!.slPrice).toBeCloseTo(want.sl, 6);
    expect(trades[0]!.exitPrice).toBeCloseTo(want.sl * (1 - SLIP), 6);
    expect(trades[0]!.rMultiple!).toBeLessThan(-1);
    expect(trades[0]!.rMultiple!).toBeGreaterThan(-1.1);
    // Stoptan sonra fiyat hala SMA'nin ustunde ama yeni kesisim yok: yeni giris yok.
    expect(trades).toHaveLength(1);
  });

  test('rastgele yuruyuste her islem testin kendi modeliyle ayni (giris, cikis, sebep, stop)', async () => {
    // Tohumlu rastgele yuruyus; SMA'nin bir mum kaymasi gibi ince hatalar en az bir kesisimi degistirir.
    let seed = 7;
    const rand = () => { seed = (seed * 1103515245 + 12345) % 2 ** 31; return seed / 2 ** 31; };
    const candles: Candle[] = [];
    let close = 100;
    for (let i = 0; i < 1500; i += 1) {
      const open = close;
      close = open * (1 + (rand() - 0.49) * 0.06);
      const h = Math.max(open, close) * (1 + rand() * 0.02);
      const l = Math.min(open, close) * (1 - rand() * 0.02);
      candles.push({ t: T0 + i * DAY, o: open, h, l, c: close, v: 1000 });
    }
    const closes = candles.map((c) => c.c);
    const period = 100;
    const stopAtr = 1; // dar stop: stoplu cikislar da modele girsin

    // Model: kapanista karar, sonraki acilista islem; stop o mumdan itibaren dibe dokununca.
    const want: Array<{ entryTime: number; exitTime: number; reason: string; sl: number }> = [];
    let open: { sl: number; entryTime: number } | null = null;
    let pendingExit = false;
    let pendingEntry: number | null = null;
    for (let i = period + 1; i < candles.length; i += 1) {
      const bar = candles[i]!;
      if (pendingExit && open) {
        want.push({ entryTime: open.entryTime, exitTime: bar.t, reason: 'signal', sl: open.sl });
        open = null;
      }
      pendingExit = false;
      if (pendingEntry !== null) {
        open = { sl: pendingEntry, entryTime: bar.t };
        pendingEntry = null;
      }
      if (open && bar.l <= open.sl) {
        want.push({ entryTime: open.entryTime, exitTime: bar.t, reason: 'sl', sl: open.sl });
        open = null;
      }
      if (i === candles.length - 1) break;
      if (open) {
        if (closes[i]! < sma(closes, i, period)) pendingExit = true;
      } else if (closes[i - 1]! <= sma(closes, i - 1, period) && closes[i]! > sma(closes, i, period)) {
        pendingEntry = closes[i]! - stopAtr * atr(candles, i, 14);
      }
    }

    const trades = (await backtest(candles, { stop_atr: stopAtr })).filter((trade) => trade.reason !== 'end_of_test');
    expect(want.length).toBeGreaterThan(20);
    expect(want.filter((w) => w.reason === 'sl').length).toBeGreaterThan(0);
    expect(trades.map((t) => ({ entryTime: t.entryTime, exitTime: t.exitTime, reason: t.reason, sl: Math.round(t.slPrice! * 1e6) / 1e6 })))
      .toEqual(want.map((w) => ({ ...w, sl: Math.round(w.sl * 1e6) / 1e6 })));
  });
});
