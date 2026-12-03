/**
 * EXP-026 stratejisi (python/strategies/listing_short.py): sembolun ilk mumu listeleme; `entry_bar - 1`. mumun
 * kapanisinda karar, `entry_bar`. mumun acilisinda short; `hold_bars` mum sonra cikis; stop sinyal kapanisinin
 * `stop_pct` ustu; sembol basina tek giris. Strateji gercek worker'da calisir: tek sembolde `backtest`,
 * portfoyde `portfolio_backtest` (pencere kurali kapaliyken yeni sembol ilk mumdan islem gorur).
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
interface Trade {
  symbol?: string;
  side: string;
  entryTime: number;
  entryPrice: number;
  slPrice: number | null;
  exitTime: number;
  exitPrice: number;
  reason: string;
}

const DAY = 86_400_000;
const T0 = Date.UTC(2021, 2, 10);
const SLIP = 0.0002;

/** Gunluk mumlar: kapanislar verilir, acilis bir onceki kapanis, fitiller %1. `highs` belirli mumlarda tepeyi degistirir. */
function daily(closes: number[], start = T0, highs: Record<number, number> = {}): Candle[] {
  return closes.map((c, i) => {
    const o = i === 0 ? c : closes[i - 1]!;
    return { t: start + i * DAY, o, h: highs[i] ?? Math.max(o, c) * 1.01, l: Math.min(o, c) * 0.99, c, v: 1000 };
  });
}

/** Yavas dusus: her gun %1. */
const falling = (n: number, from = 10) => Array.from({ length: n }, (_, i) => from * 0.99 ** i);

let worker: PythonWorker;

beforeAll(() => {
  worker = startPythonWorker({ timeoutMs: 60_000 });
});

afterAll(() => {
  worker?.close();
});

async function backtest(candles: Candle[], params: Record<string, unknown> = {}): Promise<Trade[]> {
  const instance = `listing_${randomUUID()}`;
  await worker.request('load', { instance, strategy_file: 'listing_short.py', params });
  const result = await worker.request<{ trades: Trade[] }>('backtest', {
    instance, candles, params, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, fill_model: 'pessimistic_ohlc', max_history_bars: 0,
  });
  await worker.request('drop', { instance });
  return result.trades;
}

describe('listing_short.py (EXP-026)', () => {
  test('listeleme mumundan sonraki acilista short, 30 mum sonra cikis; stop sinyal kapanisinin %40 ustu; tek giris', async () => {
    const candles = daily(falling(60));
    const trades = await backtest(candles);
    expect(trades.map((trade) => [trade.side, trade.reason])).toEqual([['short', 'signal']]);
    const [trade] = trades;
    expect(trade!.entryTime).toBe(candles[1]!.t);
    expect(trade!.exitTime).toBe(candles[31]!.t);
    expect(trade!.slPrice).toBeCloseTo(candles[0]!.c * 1.4, 6);
    // Sinyal mumunun kapanisi = giris mumunun acilisi; kayma aleyhte.
    expect(trade!.entryPrice).toBeCloseTo(candles[0]!.c * (1 - SLIP), 6);
    expect(trade!.exitPrice).toBeCloseTo(candles[30]!.c * (1 + SLIP), 6);
  });

  test('stop: tepe stopa degdigi mumda cikis, sonra tekrar giris yok', async () => {
    const closes = falling(60);
    const candles = daily(closes, T0, { 12: closes[0]! * 1.45 });
    const trades = await backtest(candles);
    expect(trades.map((trade) => [trade.side, trade.reason, trade.entryTime, trade.exitTime])).toEqual([['short', 'sl', candles[1]!.t, candles[12]!.t]]);
    expect(trades[0]!.exitPrice).toBeGreaterThanOrEqual(closes[0]! * 1.4);
    // Stopa bir tik kala dokunulmaz.
    const near = await backtest(daily(closes, T0, { 12: closes[0]! * 1.399 }));
    expect(near.map((trade) => trade.reason)).toEqual(['signal']);
  });

  test('ayarlar: entry_bar 3, hold_bars 10, stop_pct 25; gecersiz degerler alt sinira cekilir', async () => {
    const candles = daily(falling(40));
    const trades = await backtest(candles, { entry_bar: 3, hold_bars: 10, stop_pct: 25 });
    expect(trades.map((trade) => [trade.entryTime, trade.exitTime, trade.reason])).toEqual([[candles[3]!.t, candles[13]!.t, 'signal']]);
    expect(trades[0]!.slPrice).toBeCloseTo(candles[2]!.c * 1.25, 6);
    const clamped = await backtest(candles, { entry_bar: 0, hold_bars: 'x' });
    expect(clamped.map((trade) => [trade.entryTime, trade.exitTime])).toEqual([[candles[1]!.t, candles[31]!.t]]);
  });

  test('portfoy: pencere kurali kapaliyken yeni sembol ilk mumdan islem gorur, eski sembol hic gormez; kural aciksa yeni sembol de beklenir', async () => {
    const start = T0 + 400 * DAY;
    const old = daily(falling(500, 50), T0);
    const fresh = daily(falling(80), start + 20 * DAY);
    const run = (requireFullWindow: boolean) => worker.request<{ closed: Trade[] }>('portfolio_backtest', {
      strategy_file: 'listing_short.py', params: {},
      datasets: { 'OLDUSDT|1d': old, 'NEWUSDT|1d': fresh },
      initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: 10, leverage: 1,
      score_mode: 'target_distance', entry_intervals: ['1d'], confirm_intervals: [], confirm_bars: 3,
      max_history_bars: 400, start_time: start, require_full_window: requireFullWindow,
    });
    const open = await run(false);
    expect(open.closed.map((trade) => [trade.symbol, trade.side, trade.entryTime, trade.exitTime, trade.reason]))
      .toEqual([['NEWUSDT', 'short', fresh[1]!.t, fresh[31]!.t, 'signal']]);
    const strict = await run(true);
    expect(strict.closed).toEqual([]);
  });
});
