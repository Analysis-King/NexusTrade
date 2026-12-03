/**
 * EXP-024 stratejisi (python/strategies/spike_reversal.py): son 24 saatteki degisim +esigi yukari gecince
 * short, -esigi asagi gecince long; pozisyon yonundeki son kesisimden `hold_hours` sonra cikis; ilk stop
 * sinyal kapanisindan hareketin `stop_frac` kati ters yonde. `sides` ile tek yon (EXP-025: sadece long).
 * `mode: momentum` ile ayni yonde islem: yukari kesisimde long, asagi kesisimde short (EXP-030).
 * Beklenen islemler sentetik mumlarda testin kendi modeliyle bulunur; strateji gercek worker'da
 * (`backtest`) calisir.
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
interface Params { threshold_pct: number; move_hours: number; hold_hours: number; stop_frac: number; sides?: 'both' | 'long' | 'short'; mode?: 'reversal' | 'momentum' }
interface Expected { side: 'long' | 'short'; entryTime: number; exitTime: number; reason: string; sl: number }

const HOUR = 3_600_000;
const H4 = 4 * HOUR;
const T0 = Date.UTC(2020, 0, 1);
const SLIP = 0.0002;
const DEFAULTS: Params = { threshold_pct: 20, move_hours: 24, hold_hours: 72, stop_frac: 0.5 };

/** Kapanislardan mum: acilis bir onceki kapanis, fitiller %0,2. `lows` / `highs` belirli mumlarda fitili degistirir. */
function candlesFrom(closes: number[], step: number, extremes: { lows?: Record<number, number>; highs?: Record<number, number> } = {}): Candle[] {
  return closes.map((c, i) => {
    const o = i === 0 ? c : closes[i - 1]!;
    return {
      t: T0 + i * step,
      o,
      h: extremes.highs?.[i] ?? Math.max(o, c) * 1.002,
      l: extremes.lows?.[i] ?? Math.min(o, c) * 0.998,
      c,
      v: 1000,
    };
  });
}

/**
 * 4h: (1) yatay, 2 mumda +%30 (kesisim), yavas geri donus; (2) 2 mumda -%30 (kesisim), yatay; (3) tek mumda
 * +%25 (kesisim), -%20 geri cekilme ve dipte bekleme, 3 mumda +%22 ile ayni yonde ikinci kesisim (sure
 * yenilenir; stop %12,5 yukarida, dokunulmaz).
 */
function spikeCloses(): number[] {
  const closes: number[] = [];
  const flat = (n: number) => { const base = closes.at(-1) ?? 100; for (let i = 0; i < n; i += 1) closes.push(base * (1 + 0.003 * Math.sin(i))); };
  const move = (n: number, total: number) => { const base = closes.at(-1)!; for (let i = 1; i <= n; i += 1) closes.push(base * (1 + total) ** (i / n)); };
  flat(40);
  move(2, 0.3);
  move(20, -0.15);
  flat(40);
  move(2, -0.3);
  flat(40);
  move(1, 0.25);
  move(3, -0.2);
  flat(3);
  move(3, 0.22);
  flat(40);
  return closes;
}

/** Ters pozisyon kilidi: yukari sicramadan (+%30) 3 mum sonra sert dusus (24 saatte -%26). */
function flipCloses(): number[] {
  const closes: number[] = [];
  const flat = (n: number) => { const base = closes.at(-1) ?? 100; for (let i = 0; i < n; i += 1) closes.push(base * (1 + 0.003 * Math.sin(i))); };
  const move = (n: number, total: number) => { const base = closes.at(-1)!; for (let i = 1; i <= n; i += 1) closes.push(base * (1 + total) ** (i / n)); };
  flat(40);
  move(2, 0.3);
  flat(3);
  move(2, -0.35);
  flat(40);
  return closes;
}

/**
 * Model: kapanista karar, sonraki acilista islem; stop giris mumundan itibaren fitil degince. Pozisyondayken
 * ayni yonde kesisim sureyi yeniler; son kesisimden `hold` mum sonra cikis karari.
 */
function model(candles: Candle[], params: Params, step: number): Expected[] {
  const move = Math.max(1, Math.round((params.move_hours * HOUR) / step));
  const hold = Math.max(1, Math.round((params.hold_hours * HOUR) / step));
  const th = params.threshold_pct / 100;
  const change = (i: number) => candles[i]!.c / candles[i - move]!.c - 1;
  const crossing = (i: number): 'up' | 'down' | null => {
    const now = change(i);
    const before = change(i - 1);
    if (now >= th && before < th) return 'up';
    if (now <= -th && before > -th) return 'down';
    return null;
  };
  const trades: Expected[] = [];
  let open: { side: 'long' | 'short'; sl: number; entryTime: number; lastCross: number } | null = null;
  let pendingExit = false;
  let pendingEntry: { side: 'long' | 'short'; sl: number; lastCross: number } | null = null;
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
    if (i === candles.length - 1 || i - 1 - move < 0) continue;
    const cross = crossing(i);
    const momentum = params.mode === 'momentum';
    // Islemi acan kesisim: geri donuste short <- yukari, long <- asagi; devamda long <- yukari, short <- asagi.
    const opener = (side: 'long' | 'short') => ((side === 'short') !== momentum ? 'up' : 'down');
    if (open) {
      if (cross === opener(open.side)) open.lastCross = i;
      if (i - open.lastCross >= hold) pendingExit = true;
      continue;
    }
    if (cross === null) continue;
    const side: 'long' | 'short' = (cross === 'up') !== momentum ? 'short' : 'long';
    const sides = params.sides ?? 'both';
    if (sides !== 'both' && sides !== side) continue;
    const size = Math.abs(change(i));
    pendingEntry = { side, sl: bar.c * (side === 'short' ? 1 + params.stop_frac * size : 1 - params.stop_frac * size), lastCross: i };
  }
  return trades;
}

/** Acilis bosluklu, ara sira sert hareketli rastgele yuruyus. */
function randomWalk(count: number, step: number, seed: number): Candle[] {
  let state = seed;
  const rand = () => { state = (state * 1103515245 + 12345) % 2 ** 31; return state / 2 ** 31; };
  const candles: Candle[] = [];
  let close = 100;
  for (let i = 0; i < count; i += 1) {
    const open = close * (1 + (rand() - 0.5) * 0.02);
    const jump = rand() < 0.02 ? (rand() - 0.5) * 0.3 : 0;
    close = open * (1 + (rand() - 0.5) * 0.05 + jump);
    const h = Math.max(open, close) * (1 + rand() * 0.02);
    const l = Math.min(open, close) * (1 - rand() * 0.02);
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

async function backtest(candles: Candle[], params: Partial<Params>, maxHistoryBars = 0): Promise<Trade[]> {
  const instance = `spike_${randomUUID()}`;
  await worker.request('load', { instance, strategy_file: 'spike_reversal.py', params });
  const result = await worker.request<{ trades: Trade[] }>('backtest', {
    instance, candles, params, initial_capital: 1000, fee_bps: 10, slippage_bps: 2, fill_model: 'pessimistic_ohlc', max_history_bars: maxHistoryBars,
  });
  await worker.request('drop', { instance });
  return result.trades;
}

/** Yon, giris, cikis ve sebep birebir; stop goreli 1e-9 icinde. */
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

describe('spike_reversal.py (EXP-024)', () => {
  test('4h: yukari kesisimde short, asagi kesisimde long; son kesisimden 18 mum sonra cikis; stop hareketin yarisi', async () => {
    const candles = candlesFrom(spikeCloses(), H4);
    const want = model(candles, DEFAULTS, H4);
    expect(want.map((trade) => [trade.side, trade.reason])).toEqual([['short', 'signal'], ['long', 'signal'], ['short', 'signal']]);

    const trades = await backtest(candles, {});
    expectSameTrades(trades, want);
    for (const trade of trades) {
      const entry = candles.findIndex((candle) => candle.t === trade.entryTime);
      const exit = candles.findIndex((candle) => candle.t === trade.exitTime);
      const long = trade.side === 'long';
      // Sinyal mumunun kapanisi = giris mumunun acilisi; kayma aleyhte.
      const signal = candles[entry - 1]!;
      expect(trade.entryPrice).toBeCloseTo(signal.c * (long ? 1 + SLIP : 1 - SLIP), 6);
      expect(trade.exitPrice).toBeCloseTo(candles[exit - 1]!.c * (long ? 1 - SLIP : 1 + SLIP), 6);
      const move = Math.abs(signal.c / candles[entry - 1 - 6]!.c - 1);
      expect(move).toBeGreaterThanOrEqual(0.2);
      expect(trade.slPrice).toBeCloseTo(signal.c * (long ? 1 - 0.5 * move : 1 + 0.5 * move), 6);
    }
    // Ilk iki islem tek kesisimle: 18 mum tutuldu. Ucuncude 9 mum sonraki ikinci kesisim sureyi yeniledi.
    const held = trades.map((trade) => (trade.exitTime - trade.entryTime) / H4);
    expect(held).toEqual([18, 18, 27]);
  });

  test('ilk stop dokununca cikis (long ve short); stop sonradan tasinmaz', async () => {
    const closes = spikeCloses();
    const plain = candlesFrom(closes, H4);
    const want = model(plain, DEFAULTS, H4);
    const short = want.find((trade) => trade.side === 'short')!;
    const long = want.find((trade) => trade.side === 'long')!;
    const shortEntry = plain.findIndex((candle) => candle.t === short.entryTime);
    const longEntry = plain.findIndex((candle) => candle.t === long.entryTime);

    // Girisin 3 mum sonrasinda fitil stopun %1 otesine uzar; kapanislar degismez.
    for (const [index, side, sl] of [[shortEntry + 3, 'short', short.sl], [longEntry + 3, 'long', long.sl]] as const) {
      const extremes = side === 'long' ? { lows: { [index]: sl * 0.99 } } : { highs: { [index]: sl * 1.01 } };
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

  test('rastgele yuruyuste her islem testin kendi modeliyle ayni (4h ve 1h; yenilenen sure ve stoplar dahil)', async () => {
    const cases: Array<{ candles: Candle[]; step: number; params: Params }> = [
      { candles: randomWalk(6000, H4, 7), step: H4, params: { ...DEFAULTS, threshold_pct: 12 } },
      { candles: randomWalk(6000, HOUR, 11), step: HOUR, params: { threshold_pct: 15, move_hours: 24, hold_hours: 36, stop_frac: 0.3 } },
    ];
    for (const { candles, step, params } of cases) {
      const want = model(candles, params, step);
      expect(want.length).toBeGreaterThan(20);
      expect(want.some((trade) => trade.reason === 'sl')).toBe(true);
      expect(want.some((trade) => trade.reason === 'signal')).toBe(true);
      expect(want.some((trade) => trade.side === 'long')).toBe(true);
      expect(want.some((trade) => trade.side === 'short')).toBe(true);
      const hold = Math.round((params.hold_hours * HOUR) / step);
      expect(want.some((trade) => trade.reason === 'signal' && (trade.exitTime - trade.entryTime) / step > hold)).toBe(true);
      const trades = await backtest(candles, params);
      expectSameTrades(trades, want);
      // Durum tutmadigi icin kisa pencere (hold + move + 1 mumdan uzun) ayni islemleri verir.
      expect(await backtest(candles, params, 120)).toEqual(trades);
    }
  });

  test('sides: sadece long / sadece short modelle ayni; tek yon iki yonun suzulmesi degil; bilinmeyen deger hata', async () => {
    // Iki yonde short acikken gelen dusus long acmaz; sadece long'da yukari sicrama yok sayilir, long acilir.
    const flip = candlesFrom(flipCloses(), H4);
    const flipBoth = model(flip, DEFAULTS, H4);
    const flipLong = model(flip, { ...DEFAULTS, sides: 'long' }, H4);
    expect(flipBoth.map((trade) => trade.side)).toEqual(['short']);
    expect(flipLong.map((trade) => trade.side)).toEqual(['long']);
    expect(flipLong[0]!.entryTime).toBeGreaterThan(flipBoth[0]!.entryTime);
    expect(flipLong[0]!.entryTime).toBeLessThan(flipBoth[0]!.exitTime);
    expectSameTrades(await backtest(flip, {}), flipBoth);
    expectSameTrades(await backtest(flip, { sides: 'long' }), flipLong);
    expectSameTrades(await backtest(flip, { sides: 'short' }), flipBoth);

    const candles = randomWalk(6000, H4, 7);
    const base: Params = { ...DEFAULTS, threshold_pct: 12 };
    for (const sides of ['long', 'short'] as const) {
      const want = model(candles, { ...base, sides }, H4);
      expect(want.length).toBeGreaterThan(20);
      expect(want.every((trade) => trade.side === (sides === 'long' ? 'long' : 'short'))).toBe(true);
      expect(want.some((trade) => trade.reason === 'sl')).toBe(true);
      const trades = await backtest(candles, { ...base, sides });
      expectSameTrades(trades, want);
      expect(await backtest(candles, { ...base, sides }, 120)).toEqual(trades);
    }
    // Varsayilan ve "both" ayni (EXP-024 degismedi).
    expect(await backtest(candles, { ...base, sides: 'both' })).toEqual(await backtest(candles, base));
    await expect(backtest(candles, { ...base, sides: 'longs' as 'long' })).rejects.toThrow(/sides/);
  });

  test('mode momentum (EXP-030): yukari kesisimde long, asagi kesisimde short; modelle ayni; varsayilan degismedi', async () => {
    const plain = candlesFrom(spikeCloses(), H4);
    const want = model(plain, { ...DEFAULTS, mode: 'momentum' }, H4);
    // Ayni seride geri donusun tersi: ilk kesisim yukari -> long.
    expect(want.map((trade) => trade.side).slice(0, 2)).toEqual(['long', 'short']);
    const trades = await backtest(plain, { mode: 'momentum' });
    expectSameTrades(trades, want);
    const first = trades[0]!;
    const entry = plain.findIndex((candle) => candle.t === first.entryTime);
    const signal = plain[entry - 1]!;
    const move = Math.abs(signal.c / plain[entry - 1 - 6]!.c - 1);
    expect(first.slPrice).toBeCloseTo(signal.c * (1 - 0.5 * move), 6);

    const candles = randomWalk(6000, H4, 7);
    const base: Params = { ...DEFAULTS, threshold_pct: 12, mode: 'momentum' };
    for (const sides of ['both', 'long', 'short'] as const) {
      const expected = model(candles, { ...base, sides }, H4);
      expect(expected.length).toBeGreaterThan(20);
      expect(expected.some((trade) => trade.reason === 'sl')).toBe(true);
      if (sides !== 'both') expect(expected.every((trade) => trade.side === sides)).toBe(true);
      const got = await backtest(candles, { ...base, sides });
      expectSameTrades(got, expected);
      expect(await backtest(candles, { ...base, sides }, 120)).toEqual(got);
    }
    // Varsayilan "reversal" ile ayni (EXP-024/025 degismedi); bilinmeyen mod hata.
    const reversal = { ...DEFAULTS, threshold_pct: 12 };
    expect(await backtest(candles, { ...reversal, mode: 'reversal' })).toEqual(await backtest(candles, reversal));
    await expect(backtest(candles, { ...reversal, mode: 'trend' as 'momentum' })).rejects.toThrow(/mode/);
  });
});
