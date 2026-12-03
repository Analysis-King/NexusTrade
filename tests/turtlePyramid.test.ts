/**
 * EXP-031: portfoy cekirdeginde pozisyona ekleme (pyramiding, portfolio_core `_add_unit`) ve
 * python/strategies/donchian_turtle_pyramid.py. Strateji turtle girisine (donchian_turtle_ls 1.0) klasik
 * eklemeyi ekler: kapanis son birimin girisinden add_n x N lehte gidince bir birim daha (en fazla
 * max_units), butun birimlerin stopu son eklemenin sinyal kapanisi -/+ stop_n x N. Beklenen islemler
 * sentetik mumlarda testin kendi modeliyle bulunur; strateji gercek worker'da (`portfolio_backtest`) calisir.
 */
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }
interface Trade {
  symbol: string;
  side: string;
  entryTime: number;
  entryPrice: number;
  slPrice: number | null;
  exitTime: number;
  exitPrice: number;
  qty: number;
  netPnl: number;
  riskAmount: number | null;
  rMultiple: number | null;
  liqPrice: number | null;
  units?: number;
  reason: string;
}
interface Result { closed: Trade[]; counters: Record<string, number> }
interface Params { entry_days: number; exit_days: number; atr_days: number; stop_n: number; add_n: number; max_units: number }
interface Expected {
  side: 'long' | 'short';
  entryTime: number;
  exitTime: number;
  reason: string;
  units: number;
  sl: number;
  entryPrice: number;
  qty: number;
  riskAmount: number;
  netPnl: number;
}

const H4 = 4 * 3_600_000;
const T0 = Date.UTC(2020, 0, 1);
const FEE = 0.001;
const SLIP = 0.0002;
const DEFAULTS: Params = { entry_days: 20, exit_days: 10, atr_days: 20, stop_n: 2, add_n: 0.5, max_units: 4 };

function randomWalk(count: number, seed: number, drift = 0): Candle[] {
  let state = seed;
  const rand = () => { state = (state * 1103515245 + 12345) % 2 ** 31; return state / 2 ** 31; };
  const candles: Candle[] = [];
  let close = 100;
  for (let i = 0; i < count; i += 1) {
    const open = close * (1 + (rand() - 0.5) * 0.03);
    close = open * (1 + (rand() - 0.5 + drift) * 0.04);
    const h = Math.max(open, close) * (1 + rand() * 0.015);
    const l = Math.min(open, close) * (1 - rand() * 0.015);
    candles.push({ t: T0 + i * H4, o: open, h, l, c: close, v: 1000 });
  }
  return candles;
}

/** Testin kendi N hesabi (donchian_turtle_ls ile ayni tanim): son `days` grup, her grup `perDay` mum. */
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

interface Open {
  side: 'long' | 'short';
  entryTime: number;
  sl: number;
  n: number;
  qty: number;
  cost: number; // sum(fill x qty)
  fees: number;
  risk: number;
  units: number;
  last: number;
}
interface Order { sl: number; n: number; budget: number; notional: number; side: 'long' | 'short' }

/**
 * Tek sembol, risk bazli buyukluk (%1), tavan sermaye / maxPositions x kaldirac, marjin ve fonlama yok.
 * Kapanista karar (sermaye o anki), sonraki acilista islem: once cikis, sonra giris ya da ekleme, sonra
 * mum ici stop (acilis stopun otesindeyse acilistan).
 */
function model(candles: Candle[], params: Params, maxPositions: number, leverage: number): Expected[] {
  const perDay = 6;
  const entryBars = params.entry_days * perDay;
  const exitBars = params.exit_days * perDay;
  const first = Math.max(entryBars, exitBars, params.atr_days * perDay);
  const trades: Expected[] = [];
  let equity = 1000;
  let open: Open | null = null;
  let pendingExit = false;
  let pendingEntry: Order | null = null;
  let pendingAdd: Order | null = null;

  const fill = (raw: number, side: 'long' | 'short', entering: boolean) => (
    raw * ((side === 'long') === entering ? 1 + SLIP : 1 - SLIP)
  );
  const close = (raw: number, time: number, reason: string) => {
    const pos = open!;
    const exit = fill(raw, pos.side, false);
    const entry = pos.cost / pos.qty;
    const gross = pos.side === 'long' ? (exit - entry) * pos.qty : (entry - exit) * pos.qty;
    const exitFee = exit * pos.qty * FEE;
    equity += gross - exitFee;
    trades.push({
      side: pos.side, entryTime: pos.entryTime, exitTime: time, reason, units: pos.units, sl: pos.sl,
      entryPrice: entry, qty: pos.qty, riskAmount: pos.risk, netPnl: gross - exitFee - pos.fees,
    });
    open = null;
  };
  /** Birim: risk butcesi / stop mesafesi, tavan notional / dolum. Stop dolumun ters tarafindaysa yok. */
  const unit = (order: Order, raw: number) => {
    const price = fill(raw, order.side, true);
    const distance = order.side === 'long' ? price - order.sl : order.sl - price;
    if (!(distance > 0)) return null;
    const qty = Math.min(order.budget / distance, order.notional / price);
    return { price, qty, fee: qty * price * FEE, risk: distance * qty };
  };

  for (let i = 0; i < candles.length; i += 1) {
    const bar = candles[i]!;
    if (pendingExit && open) close(bar.o, bar.t, 'signal');
    pendingExit = false;
    if (pendingEntry) {
      const u = unit(pendingEntry, bar.o);
      if (u) {
        equity -= u.fee;
        open = {
          side: pendingEntry.side, entryTime: bar.t, sl: pendingEntry.sl, n: pendingEntry.n, qty: u.qty,
          cost: u.price * u.qty, fees: u.fee, risk: u.risk, units: 1, last: u.price,
        };
      }
      pendingEntry = null;
    }
    if (pendingAdd && open) {
      const u = unit(pendingAdd, bar.o);
      if (u) {
        equity -= u.fee;
        open.qty += u.qty;
        open.cost += u.price * u.qty;
        open.fees += u.fee;
        open.risk += u.risk;
        open.sl = pendingAdd.sl;
        open.units += 1;
        open.last = u.price;
      }
    }
    pendingAdd = null;
    if (open) {
      const pos: Open = open;
      const long = pos.side === 'long';
      if (long ? bar.o <= pos.sl : bar.o >= pos.sl) close(bar.o, bar.t, 'sl');
      else if (long ? bar.l <= pos.sl : bar.h >= pos.sl) close(pos.sl, bar.t, 'sl');
    }
    if (i === candles.length - 1 || i < first) continue;
    const budget = equity * 0.01;
    const notional = equity / maxPositions * leverage;
    if (open) {
      const pos: Open = open;
      const exit = channel(candles, i, exitBars);
      if (pos.side === 'long' ? bar.c < exit.low : bar.c > exit.high) {
        pendingExit = true;
        continue;
      }
      if (pos.units < params.max_units) {
        if (pos.side === 'long' && bar.c >= pos.last + params.add_n * pos.n) {
          pendingAdd = { side: 'long', sl: bar.c - params.stop_n * pos.n, n: pos.n, budget, notional };
        } else if (pos.side === 'short' && bar.c <= pos.last - params.add_n * pos.n) {
          pendingAdd = { side: 'short', sl: bar.c + params.stop_n * pos.n, n: pos.n, budget, notional };
        }
      }
      continue;
    }
    const entry = channel(candles, i, entryBars);
    const n = dailyN(candles, i, params.atr_days, perDay);
    if (bar.c > entry.high) pendingEntry = { side: 'long', sl: bar.c - params.stop_n * n, n, budget, notional };
    else if (bar.c < entry.low) pendingEntry = { side: 'short', sl: bar.c + params.stop_n * n, n, budget, notional };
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

function run(
  datasets: Record<string, Candle[]>,
  params: Partial<Params>,
  options: { maxPositions: number; leverage: number; strategy?: string; execution?: Record<string, unknown> },
): Promise<Result> {
  return worker.request<Result>('portfolio_backtest', {
    strategy_file: options.strategy ?? 'donchian_turtle_pyramid.py',
    params: { position_sizing: 'risk', risk_per_trade_pct: 1, ...params, ...(options.execution ?? {}) },
    datasets,
    initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: options.maxPositions, leverage: options.leverage,
    score_mode: 'target_distance', entry_intervals: [], confirm_intervals: [], confirm_bars: 3,
    max_history_bars: 0, start_time: 0, require_full_window: false,
  });
}

const rel = (a: number, b: number) => Math.abs(a - b) / Math.max(Math.abs(b), 1e-12);

describe('donchian_turtle_pyramid.py ve portfoyde ekleme (EXP-031)', () => {
  test('rastgele yuruyuste her islem testin kendi modeliyle ayni: birimler, ortalama giris, adet, son stop, risk, net', async () => {
    const cases: Array<{ candles: Candle[]; params: Params }> = [
      { candles: randomWalk(6000, 7), params: { ...DEFAULTS, stop_n: 1 } },
      { candles: randomWalk(6000, 21, 0.03), params: DEFAULTS },
      { candles: randomWalk(6000, 5, -0.03), params: { ...DEFAULTS, add_n: 1, max_units: 3 } },
    ];
    let pyramided = 0;
    let full = 0;
    let stoppedAfterAdd = 0;
    for (const { candles, params } of cases) {
      const want = model(candles, params, 10, 10);
      expect(want.length).toBeGreaterThan(10);
      const result = await run({ 'AAAUSDT|4h': candles }, params, { maxPositions: 10, leverage: 10 });
      const got = result.closed.filter((trade) => trade.reason !== 'end_of_test');
      const shape = (trade: { side: string; entryTime: number; exitTime: number; reason: string; units?: number }) => (
        [trade.side, trade.entryTime, trade.exitTime, trade.reason, trade.units ?? 1]
      );
      expect(got.map(shape)).toEqual(want.map(shape));
      got.forEach((trade, i) => {
        const w = want[i]!;
        // Islemdeki fiyatlar 8 haneye yuvarli.
        expect(Math.abs(trade.slPrice! - w.sl)).toBeLessThan(1e-8 + 1e-9 * Math.abs(w.sl));
        expect(Math.abs(trade.entryPrice - w.entryPrice)).toBeLessThan(1e-8 + 1e-7 * w.entryPrice);
        expect(rel(trade.qty, w.qty)).toBeLessThan(1e-6);
        expect(rel(trade.riskAmount!, w.riskAmount)).toBeLessThan(1e-4);
        expect(Math.abs(trade.netPnl - w.netPnl)).toBeLessThan(1e-3);
        expect(trade.rMultiple!).toBeCloseTo(trade.netPnl / trade.riskAmount!, 3);
      });
      pyramided += want.filter((trade) => trade.units > 1).length;
      full += want.filter((trade) => trade.units === params.max_units).length;
      stoppedAfterAdd += want.filter((trade) => trade.units > 1 && trade.reason === 'sl').length;
      expect(result.counters.pyramid_adds).toBe(want.reduce((sum, trade) => sum + trade.units - 1, 0)
        + (result.closed.find((trade) => trade.reason === 'end_of_test')?.units ?? 1) - 1);
    }
    expect(pyramided).toBeGreaterThan(5);
    expect(full).toBeGreaterThan(2);
    expect(stoppedAfterAdd).toBeGreaterThan(2);
  });

  test('max_units 1: donchian_turtle_ls ile ayni islemler', async () => {
    const candles = randomWalk(4000, 13);
    const datasets = { 'AAAUSDT|4h': candles };
    const pyramid = await run(datasets, { max_units: 1 }, { maxPositions: 10, leverage: 10 });
    const plain = await run(datasets, {}, { maxPositions: 10, leverage: 10, strategy: 'donchian_turtle_ls.py' });
    const shape = (trade: Trade) => [trade.side, trade.entryTime, trade.exitTime, trade.reason, trade.entryPrice, trade.qty, trade.netPnl, trade.units];
    expect(pyramid.closed.length).toBeGreaterThan(10);
    expect(pyramid.closed.map(shape)).toEqual(plain.closed.map(shape));
    expect(pyramid.counters.pyramid_adds).toBe(0);
  });

  test('her birim bir yer: tek yerde ekleme yok; iki yerde en fazla iki birim', async () => {
    const candles = randomWalk(6000, 21, 0.03);
    const datasets = { 'AAAUSDT|4h': candles };
    const one = await run(datasets, {}, { maxPositions: 1, leverage: 10 });
    expect(one.closed.every((trade) => (trade.units ?? 1) === 1)).toBe(true);
    expect(one.counters.pyramid_adds).toBe(0);
    expect(one.counters.rejected_adds).toBeGreaterThan(0);
    const two = await run(datasets, {}, { maxPositions: 2, leverage: 10 });
    expect(Math.max(...two.closed.map((trade) => trade.units ?? 1))).toBe(2);
    expect(two.counters.pyramid_adds).toBeGreaterThan(0);
  });

  test('izole marjinde birlesen pozisyonun likidasyon fiyati ortalama girise gore', async () => {
    const candles = randomWalk(6000, 21, 0.03);
    const result = await run({ 'AAAUSDT|4h': candles }, {}, {
      maxPositions: 10, leverage: 3, execution: { margin_mode: 'isolated', maintenance_margin_pct: 1 },
    });
    const merged = result.closed.filter((trade) => (trade.units ?? 1) > 1);
    expect(merged.length).toBeGreaterThan(3);
    for (const trade of merged) {
      const long = trade.side === 'long';
      // Fonlama yok: marjin = toplam notional / kaldirac, likidasyon ortalama giris x (1 -/+ 1/kaldirac +/- bakim).
      const want = trade.entryPrice * (long ? 1 - 1 / 3 + 0.01 : 1 + 1 / 3 - 0.01);
      expect(rel(trade.liqPrice!, want)).toBeLessThan(1e-6);
    }
  });
});
