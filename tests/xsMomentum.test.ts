/**
 * EXP-046 stratejisi (python/strategies/xs_momentum.py): kapanisi pazartesi 00:00 UTC olan mumda, son `lookback_days`
 * gunun piyasaya gore log getirisi RS = ln(c / c_L) - (mkt - mkt_L) pozitifse long, negatifse short; puan |RS|; stop
 * sinyal kapanisindan `stop_n` x N; kapanisi pazartesiden bir mum once olan mumda cikis karari. Piyasa endeksi
 * mumlarda `mkt` alani (deney raporu `--market-index` ile ekler); burada testin kendi verdigi degerler. Beklenen
 * islemler testin kendi modeliyle; strateji gercek worker'da (`backtest` ve `portfolio_backtest`).
 * `signal: funding` (EXP-047): RS yerine FR = son `funding_days` gunun mumlarinda (fr - mfr) toplami; FR < 0 long, > 0
 * short, puan |FR|. `fr` ve `mfr` mumlarda (deney raporu `--funding=historical` ve `--market-index` ile ekler).
 */
import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

interface Candle { t: number; o: number; h: number; l: number; c: number; v: number; mkt?: number | null; fr?: number | null; mfr?: number | null }
interface Trade { symbol?: string; side: string; entryTime: number; exitTime: number; slPrice: number | null; reason: string; meta?: Record<string, unknown> }
interface Params { lookback_days: number; atr_days: number; stop_n: number; signal?: 'momentum' | 'funding'; funding_days?: number }
interface Expected { side: 'long' | 'short'; entryTime: number; exitTime: number; reason: string; sl: number | null; rs: number }

const H4 = 4 * 3_600_000;
const DAY = 86_400_000;
const WEEK = 7 * DAY;
const MONDAY = 4 * DAY; // 1970-01-01 persembe
const SLIP = 0.0002;
const DEFAULTS: Params = { lookback_days: 14, atr_days: 20, stop_n: 3 };
const SHORT: Params = { lookback_days: 2, atr_days: 2, stop_n: 1 };
const FUNDING: Params = { lookback_days: 14, atr_days: 2, stop_n: 1, signal: 'funding', funding_days: 3 };
const mod = (value: number, base: number) => ((value % base) + base) % base;

/** Fiyat ve piyasa endeksi icin rastgele yuruyus; ara sira `mkt` eksik ve mum eksik (veri boslugu). */
function series(count: number, step: number, seed: number, start: number): Candle[] {
  let state = seed >>> 0;
  const rand = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let x = state;
    x = Math.imul(x ^ (x >>> 15), x | 1);
    x ^= x + Math.imul(x ^ (x >>> 7), x | 61);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  const candles: Candle[] = [];
  let close = 100;
  let mkt = 0;
  for (let i = 0; i < count; i += 1) {
    const open = close * (1 + (rand() - 0.5) * 0.01);
    close = open * (1 + (rand() - 0.5) * 0.05);
    mkt += (rand() - 0.5) * 0.03;
    const candle: Candle = {
      t: start + i * step, o: open, h: Math.max(open, close) * (1 + rand() * 0.02), l: Math.min(open, close) * (1 - rand() * 0.02), c: close, v: 1000, mkt,
      fr: (rand() - 0.45) * 0.001, mfr: (rand() - 0.5) * 0.0004,
    };
    const hole = rand();
    if (hole < 0.004) delete candle.mkt;
    else if (hole < 0.008) candle.mkt = null;
    else if (hole < 0.011) continue; // mum yok
    else if (hole < 0.013) candle.fr = null;
    else if (hole < 0.015) delete candle.mfr;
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

function model(candles: Candle[], params: Params, step: number): Expected[] {
  const perDay = step < DAY ? Math.round(DAY / step) : 1;
  const lookback = params.lookback_days * perDay;
  const atrBars = params.atr_days * perDay;
  const fundingBars = (params.funding_days ?? 7) * perDay;
  const trades: Expected[] = [];
  let open: { side: 'long' | 'short'; sl: number | null; entryTime: number; rs: number } | null = null;
  let pendingExit = false;
  let pendingEntry: { side: 'long' | 'short'; sl: number | null; rs: number } | null = null;
  const done = (reason: string, exitTime: number) => {
    trades.push({ side: open!.side, entryTime: open!.entryTime, exitTime, reason, sl: open!.sl, rs: open!.rs });
    open = null;
  };
  for (let i = 0; i < candles.length; i += 1) {
    const bar = candles[i]!;
    if (pendingExit && open) done('signal', bar.t);
    pendingExit = false;
    if (pendingEntry) {
      const fill = bar.o * (pendingEntry.side === 'long' ? 1 + SLIP : 1 - SLIP);
      const sl = pendingEntry.sl;
      const valid = sl !== null && (pendingEntry.side === 'long' ? sl < fill : sl > fill);
      open = { side: pendingEntry.side, sl: valid ? sl : null, entryTime: bar.t, rs: pendingEntry.rs };
      pendingEntry = null;
    }
    if (open && open.sl !== null && (open.side === 'long' ? bar.l <= open.sl : bar.h >= open.sl)) done('sl', bar.t);
    if (i === candles.length - 1) continue;
    const close = bar.t + step;
    if (open) {
      if (mod(close, WEEK) === mod(MONDAY - step, WEEK)) pendingExit = true;
      continue;
    }
    if (mod(close, WEEK) !== MONDAY) continue;
    let rs: number;
    if (params.signal === 'funding') {
      if (i + 1 < fundingBars || i < atrBars) continue;
      const window = candles.slice(i - fundingBars + 1, i + 1);
      if (window[0]!.t !== bar.t - (fundingBars - 1) * step) continue;
      if (window.some((c) => typeof c.fr !== 'number' || typeof c.mfr !== 'number')) continue;
      rs = -window.reduce((sum, c) => sum + (c.fr! - c.mfr!), 0);
    } else {
      if (i < Math.max(lookback, atrBars)) continue;
      const then = candles[i - lookback]!;
      if (then.t !== bar.t - lookback * step) continue;
      if (typeof bar.mkt !== 'number' || typeof then.mkt !== 'number') continue;
      rs = Math.log(bar.c / then.c) - (bar.mkt - then.mkt);
    }
    if (rs === 0) continue;
    const n = dailyN(candles, i, params.atr_days, perDay);
    const long = rs > 0;
    pendingEntry = { side: long ? 'long' : 'short', sl: n > 0 ? (long ? bar.c - params.stop_n * n : bar.c + params.stop_n * n) : null, rs };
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
  const instance = `xs_momentum_${randomUUID()}`;
  await worker.request('load', { instance, strategy_file: 'xs_momentum.py', params });
  try {
    const result = await worker.request<{ trades: Trade[] }>('backtest', {
      instance, candles, params, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, fill_model: 'pessimistic_ohlc', max_history_bars: 0,
    });
    return result.trades.filter((trade) => trade.reason !== 'end_of_test');
  } finally {
    await worker.request('drop', { instance });
  }
}

async function portfolio(datasets: Record<string, Candle[]>, params: Partial<Params>, maxPositions: number, maxSide: number | null = null) {
  const result = await worker.request<{ closed: Trade[] }>('portfolio_backtest', {
    strategy_file: 'xs_momentum.py', params, datasets,
    max_positions: maxPositions, ...(maxSide ? { max_side_positions: maxSide } : {}),
    leverage: 1, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_history_bars: 0, score_mode: 'quality',
  });
  return result.closed.filter((trade) => trade.reason !== 'end_of_test');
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

/**
 * Modelin kendi tutarliligi: giris karari kapanisi pazartesi 00:00 olan mumda, sinyal cikisi karari ondan bir mum once
 * kapanan mumda; dolum sonraki mumun acilisinda (o mum eksikse daha sonra).
 */
function expectCalendar(candles: Candle[], want: Expected[], step: number) {
  const decision = (time: number) => {
    const index = candles.findIndex((candle) => candle.t === time);
    expect(index).toBeGreaterThan(0);
    return candles[index - 1]!.t + step;
  };
  let late = 0;
  for (const trade of want) {
    expect(mod(decision(trade.entryTime), WEEK)).toBe(MONDAY);
    if (trade.reason === 'signal') {
      expect(mod(decision(trade.exitTime), WEEK)).toBe(mod(MONDAY - step, WEEK));
      if (mod(trade.exitTime, WEEK) !== mod(MONDAY - step, WEEK)) late += 1;
    }
  }
  return late;
}

function expectVariety(want: Expected[]) {
  for (const side of ['long', 'short']) {
    for (const reason of ['signal', 'sl']) {
      expect(want.filter((trade) => trade.side === side && trade.reason === reason).length).toBeGreaterThan(2);
    }
  }
}

describe('xs_momentum.py (EXP-046)', () => {
  for (const seed of [7, 13, 29]) {
    test(`4h: every trade matches the model (Monday entries, stops, exits, missing data) seed ${seed}`, { timeout: 60_000 }, async () => {
      const candles = series(3000, H4, seed, Date.UTC(2022, 0, 1, 8));
      const want = model(candles, SHORT, H4);
      expectVariety(want);
      expectCalendar(candles, want, H4);
      expectSameTrades(await backtest(candles, SHORT), want);
    });
  }

  for (const seed of [5, 17]) {
    test(`4h funding signal: every trade matches the model (FR below the median long, above short) seed ${seed}`, { timeout: 60_000 }, async () => {
      const candles = series(3000, H4, seed, Date.UTC(2022, 0, 1, 8));
      const want = model(candles, FUNDING, H4);
      expectVariety(want);
      expectCalendar(candles, want, H4);
      // Momentumdan farkli bir kural (ayni veride ayni islemler degil).
      expect(want.map(shape)).not.toEqual(model(candles, SHORT, H4).map(shape));
      expectSameTrades(await backtest(candles, FUNDING), want);
    });
  }

  test('1d funding signal with the default funding_days (7) matches the model', { timeout: 60_000 }, async () => {
    const candles = series(1500, DAY, 31, Date.UTC(2021, 5, 2));
    const params = { lookback_days: 14, atr_days: 20, stop_n: 3, signal: 'funding' as const };
    const want = model(candles, params, DAY);
    expect(want.length).toBeGreaterThan(100);
    expectSameTrades(await backtest(candles, { signal: 'funding' }), want);
  });

  test('unknown signal is an error', { timeout: 60_000 }, async () => {
    await expect(backtest(series(300, H4, 3, Date.UTC(2022, 0, 3)), { signal: 'carry' as 'funding' })).rejects.toThrow(/Bilinmeyen signal/);
  });

  test('1d with the default settings matches the model', { timeout: 60_000 }, async () => {
    const candles = series(1500, DAY, 11, Date.UTC(2021, 5, 2));
    const want = model(candles, DEFAULTS, DAY);
    expect(want.length).toBeGreaterThan(100);
    expect(new Set(want.map((trade) => trade.side))).toEqual(new Set(['long', 'short']));
    // Pazar mumu eksik oldugu haftalarda cikis pazartesi acilisinda.
    expect(expectCalendar(candles, want, DAY)).toBeGreaterThan(0);
    expectSameTrades(await backtest(candles, {}), want);
  });

  // 4h, pazartesi 2022-01-03 00:00'dan 4 hafta: mum k'nin kapanisi T0 + (k + 1) x 4h. Pazartesi kapanislari k = 41, 83,
  // 125, 167; pazar 20:00 kapanislari k = 40, 82, 124, 166. Fiyat 100 (fitil +-1), k = 41 kapanisi `at41`, sonrasi o
  // seviyede. lookback 1 gun (6 mum), N 1 gun.
  const T0 = Date.UTC(2022, 0, 3);
  const EDGE = { lookback_days: 1, atr_days: 1, stop_n: 3 };
  function edge(at41: number, mkt: (k: number) => number | null = () => 0, count = 168): Candle[] {
    return Array.from({ length: count }, (_, k) => {
      const level = k < 41 ? 100 : at41;
      const o = k === 41 ? 100 : level;
      const c = level;
      return { t: T0 + k * H4, o, h: Math.max(o, c) + 1, l: Math.min(o, c) - 1, c, v: 1, mkt: mkt(k) };
    });
  }

  test('edges: RS sign and market adjustment, stop, missing mkt or candle in the lookback, missing exit candle', { timeout: 60_000 }, async () => {
    const at = (k: number) => T0 + k * H4;
    // Long: RS = ln(1,1); giris k = 42 acilisinda, cikis karari k = 82'de, cikis k = 83 acilisinda. N = 111 - 99 = 12.
    const up = await backtest(edge(110), EDGE);
    expect(up.map(shape)).toEqual([{ side: 'long', entryTime: at(42), exitTime: at(83), reason: 'signal' }]);
    expect(up[0]!.slPrice).toBeCloseTo(110 - 3 * 12, 9);
    const down = await backtest(edge(90), EDGE);
    expect(down.map(shape)).toEqual([{ side: 'short', entryTime: at(42), exitTime: at(83), reason: 'signal' }]);
    expect(down[0]!.slPrice).toBeCloseTo(90 + 3 * (101 - 89), 9);
    // Piyasa sembolden cok yukseldi: RS = ln(1,1) - (ln(1,1) + 0,05) < 0 -> short.
    const market = await backtest(edge(110, (k) => (k >= 41 ? Math.log(1.1) + 0.05 : 0)), EDGE);
    expect(market.map(shape)).toEqual([{ side: 'short', entryTime: at(42), exitTime: at(83), reason: 'signal' }]);
    // Fark 0 (piyasa ayni kadar): giris yok.
    expect(await backtest(edge(110, (k) => (k >= 41 ? Math.log(1.1) : 0)), EDGE)).toEqual([]);
    // L mum onceki mumda (k = 35) ya da sinyal mumunda `mkt` yok: giris yok.
    expect(await backtest(edge(110, (k) => (k === 35 ? null : 0)), EDGE)).toEqual([]);
    const noField = edge(110);
    delete noField[41]!.mkt;
    expect(await backtest(noField, EDGE)).toEqual([]);
    // Bakis penceresinde mum eksik (k = 38): t - L mumu tam 1 gun once degil, giris yok.
    expect(await backtest(edge(110).filter((_, k) => k !== 38), EDGE)).toEqual([]);
    // Cikis mumu (k = 82) eksik: pozisyon sonraki haftanin cikis mumuna (k = 124) kadar tasinir, araya giris yok.
    const carried = await backtest(edge(110).filter((_, k) => k !== 82), EDGE);
    expect(carried.map(shape)).toEqual([{ side: 'long', entryTime: at(42), exitTime: at(125), reason: 'signal' }]);
    // Stop: k = 60'ta fitil stopun (74) altina iner.
    const stopped = edge(110);
    stopped[60] = { ...stopped[60]!, l: 70 };
    const sl = await backtest(stopped, EDGE);
    expect(sl.map(shape)).toEqual([{ side: 'long', entryTime: at(42), exitTime: at(60), reason: 'sl' }]);
    // Hareket pazartesi kapanislari arasinda kalirsa giris yok: sicrama k = 44'te; k = 41'de ve k = 83'te RS 0.
    const late = Array.from({ length: 168 }, (_, k) => {
      const c = k < 44 ? 100 : 110;
      return { t: T0 + k * H4, o: k === 44 ? 100 : c, h: c + 1, l: Math.min(c, 100) - 1, c, v: 1, mkt: 0 } as Candle;
    });
    expect(await backtest(late, EDGE)).toEqual([]);
  });

  test('funding edges: sign, the median, a gap or a missing value in the window, FR = 0', { timeout: 60_000 }, async () => {
    const at = (k: number) => T0 + k * H4;
    // funding_days 1 (6 mum, k = 36..41), fr - mfr her mumda `diff` (k >= 36), oncesinde 0.
    const FP = { lookback_days: 1, atr_days: 1, stop_n: 3, signal: 'funding' as const, funding_days: 1 };
    const withFunding = (diff: (k: number) => number | null, mfr = 0.0001) => edge(100).map((candle, k) => {
      const d = k >= 36 && k <= 41 ? diff(k) : 0;
      return { ...candle, fr: d === null ? null : mfr + d, mfr };
    });
    const high = await backtest(withFunding(() => 0.0002), FP);
    expect(high.map(shape)).toEqual([{ side: 'short', entryTime: at(42), exitTime: at(83), reason: 'signal' }]);
    expect(high[0]!.slPrice).toBeCloseTo(100 + 3 * (101 - 99), 9);
    const low = await backtest(withFunding(() => -0.0002), FP);
    expect(low.map(shape)).toEqual([{ side: 'long', entryTime: at(42), exitTime: at(83), reason: 'signal' }]);
    // Toplam 0 (yarisi ustunde, yarisi altinda; medyan 0 ki toplam tam 0 olsun) ya da hep medyanda: giris yok.
    expect(await backtest(withFunding((k) => (k % 2 ? 0.0002 : -0.0002), 0), FP)).toEqual([]);
    expect(await backtest(withFunding(() => 0), FP)).toEqual([]);
    // Penceredeki tek bir mumda fr yok: giris yok. Pencerenin hemen disindaki (k = 35) eksik deger onemsiz.
    expect(await backtest(withFunding((k) => (k === 38 ? null : 0.0002)), FP)).toEqual([]);
    const outside = withFunding(() => 0.0002);
    outside[35] = { ...outside[35]!, fr: null };
    expect((await backtest(outside, FP)).map(shape)).toEqual(high.map(shape));
    const noMedian = withFunding(() => 0.0002);
    delete noMedian[40]!.mfr;
    expect(await backtest(noMedian, FP)).toEqual([]);
    // Pencerede mum eksik (k = 38): pencere 1 gunu asar, giris yok.
    expect(await backtest(withFunding(() => 0.0002).filter((_, k) => k !== 38), FP)).toEqual([]);
    // Puan |FR| ve meta: portfoyde tek yer varsa farki buyuk olan girer.
    const result = await portfolio({ 'AAAUSDT|4h': withFunding(() => 0.0002).slice(0, 126), 'BBBUSDT|4h': withFunding(() => -0.0003).slice(0, 126) }, FP, 1);
    expect(result.map((trade) => [trade.symbol, trade.side, trade.entryTime])).toEqual([['BBBUSDT', 'long', at(42)]]);
    expect(result[0]!.meta?.fr).toBeCloseTo(-0.0018, 10);
  });

  test('portfolio engine: candidates ranked by |RS|; the side cap balances long and short', { timeout: 60_000 }, async () => {
    const make = (at41: number) => edge(at41, () => 0, 126);
    const datasets = { 'AAAUSDT|4h': make(109), 'BBBUSDT|4h': make(98), 'CCCUSDT|4h': make(97), 'ZZZUSDT|4h': make(110) };
    const picks = (trades: Trade[]) => trades.map((trade) => [trade.symbol, trade.side, trade.entryTime, trade.exitTime]);
    const entry = T0 + 42 * H4;
    const exit = T0 + 83 * H4;
    // Sirali |RS|: ZZZ ln 1,10, AAA ln 1,09, CCC ln 0,97, BBB ln 0,98. Iki yonde de alfabede once gelen secilmez.
    expect(picks(await portfolio(datasets, EDGE, 2)).sort()).toEqual([['AAAUSDT', 'long', entry, exit], ['ZZZUSDT', 'long', entry, exit]]);
    const capped = await portfolio(datasets, EDGE, 2, 1);
    expect(picks(capped).sort()).toEqual([['CCCUSDT', 'short', entry, exit], ['ZZZUSDT', 'long', entry, exit]]);
    expect(capped.find((trade) => trade.symbol === 'ZZZUSDT')!.meta?.rs).toBeCloseTo(Math.log(1.1), 6);
  });

  test('portfolio engine: with enough slots each symbol matches the single-symbol model', { timeout: 60_000 }, async () => {
    const start = Date.UTC(2023, 2, 1);
    const aaa = series(2000, H4, 21, start);
    const bbb = series(2000, H4, 23, start);
    const closed = await portfolio({ 'AAAUSDT|4h': aaa, 'BBBUSDT|4h': bbb }, SHORT, 2);
    for (const [symbol, candles] of [['AAAUSDT', aaa], ['BBBUSDT', bbb]] as const) {
      const want = model(candles, SHORT, H4);
      expect(want.length).toBeGreaterThan(30);
      expectSameTrades(closed.filter((trade) => trade.symbol === symbol), want);
    }
  });
});
