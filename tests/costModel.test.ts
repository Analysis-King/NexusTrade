/**
 * Vadeli islem maliyet modeli (F1-3): izole marjin + likidasyon ve fonlama.
 *
 * Kurallar python/workers/execution_core.py'de. Testler sabit, elle kurulmus mumlarla her kurali
 * tek tek dogrular; strateji (STEP) `enter_at` numarali mumun kapanisinda sinyal verir, giris bir
 * sonraki mumun acilisinda. Mumlar 1 saatlik, ilk mum UTC 00:00'da: fonlama anlari 8. ve 16. mum.
 *
 * Varsayilan sayilar: sermaye 1000, komisyon 10 bps, kayma 0, kaldirac 10, tavan 5000 USDT.
 * Giris 100'den: adet 50, marjin 500, likidasyon fiyati 100 x (1 - 1/10 + %1) = 91.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

type Candle = { t: number; o: number; h: number; l: number; c: number; v: number };

interface Trade {
  side: 'long' | 'short';
  entryTime: number;
  entryPrice: number;
  exitTime: number;
  exitPrice: number;
  qty: number;
  notional: number;
  netPnl: number;
  grossPnl: number;
  feePaid: number;
  exitFee: number;
  fundingFee: number;
  fundingEvents: number;
  margin: number | null;
  liqPrice: number | null;
  rMultiple: number | null;
  reason: string;
}

interface BacktestResult {
  trades: Trade[];
  summary: {
    finalCapital: number;
    totalTrades: number;
    fundingFees: number;
    fundingEvents: number;
    liquidations: number;
  };
  execution: Record<string, unknown>;
}

const H = 3_600_000;
const T0 = Date.UTC(2026, 0, 1);
const STEP = `
def initialize():
    return {'enter_at': 1, 'exit_at': -1, 'side': 'buy', 'sl': 0}


def on_candle(candle, portfolio, config):
    index = len(indicators.candles()) - 1
    if portfolio.has_position:
        if index == int(config.get('exit_at', -1)):
            close()
        else:
            hold()
        return
    if index != int(config.get('enter_at', 1)):
        hold()
        return
    sl = float(config.get('sl') or 0)
    if sl > 0:
        set_sl(pct=sl)
    if config.get('side') == 'sell':
        sell()
    else:
        buy()
`;
const LEVERAGED = { leverage: 10, max_position_usd: 5000 };
const ISOLATED = { ...LEVERAGED, margin_mode: 'isolated' };
const INITIAL = 1000;

const FIXTURES = path.join(process.cwd(), 'tests', 'fixtures', 'candles');
const ZEC = JSON.parse(readFileSync(path.join(FIXTURES, 'ZECUSDT_1h_1200.json'), 'utf8')) as Candle[];

const require = createRequire(import.meta.url);
const portfolio = require('../scripts/lib/paper_portfolio.cjs') as {
  buildConfig: (input: Record<string, unknown>) => { params: Record<string, unknown> };
  createState: (config: unknown, symbols: string[], now: number) => Record<string, unknown> & {
    trades: unknown[];
    positions: Record<string, unknown>;
  };
  buildReport: (state: unknown, now: number) => { metrics: Record<string, unknown>; assumptions: Record<string, unknown> };
  fetchBinanceFunding: (
    symbol: string,
    start: number,
    end: number,
    getJson: (url: URL) => Promise<unknown>,
  ) => Promise<Array<[number, number]>>;
};

/** [acilis, yuksek, dusuk, kapanis] listesinden saatlik mumlar. */
function bars(rows: Array<[number, number, number, number]>): Candle[] {
  return rows.map(([o, h, l, c], index) => ({ t: T0 + index * H, o, h, l, c, v: 1 }));
}

const flat = (count: number, price = 100) =>
  bars(Array.from({ length: count }, () => [price, price + 0.5, price - 0.5, price] as [number, number, number, number]));

/** Giris 2. mumun acilisinda (100); 3. mum 95'e, 4. mum 88'e iner. */
const DROP = bars([
  [100, 100, 100, 100],
  [100, 100, 100, 100],
  [100, 101, 99, 100],
  [100, 100, 95, 96],
  [96, 96, 88, 90],
  [90, 91, 89, 90],
]);

let worker: PythonWorker;
let seq = 0;

beforeAll(() => {
  worker = startPythonWorker({ timeoutMs: 120_000 });
});

afterAll(() => {
  worker?.close();
});

async function run(
  candles: Candle[],
  params: Record<string, unknown>,
  request: Record<string, unknown> = {},
  strategy: { file?: string; code?: string } = { code: STEP },
): Promise<BacktestResult> {
  seq += 1;
  const instance = `cost_${seq}`;
  if (strategy.file) await worker.request('load', { instance, strategy_file: strategy.file, params });
  else await worker.request('load_code', { instance, source_code: strategy.code, params });
  try {
    return await worker.request<BacktestResult>('backtest', {
      instance,
      candles,
      params,
      initial_capital: INITIAL,
      fee_bps: 10,
      slippage_bps: 0,
      ...request,
    });
  } finally {
    await worker.request('drop', { instance });
  }
}

describe('isolated margin and liquidation', () => {
  test('a 10x long is liquidated at entry x (1 - 1/10 + 1%) and loses its margin, not more', { timeout: 60_000 }, async () => {
    const result = await run(DROP, ISOLATED);
    const [trade] = result.trades;
    expect(result.trades).toHaveLength(1);
    expect(trade!.reason).toBe('liquidation');
    expect(trade!.exitTime).toBe(DROP[4]!.t);
    expect(trade!.margin).toBeCloseTo(500, 6);
    expect(trade!.liqPrice).toBeCloseTo(91, 6);
    expect(trade!.exitPrice).toBeCloseTo(91, 6);
    // Fiyat zarari 9 x 50 = 450; kalan bakim marjini (50) tasfiye ucreti; giris komisyonu 5.
    expect(trade!.grossPnl).toBeCloseTo(-450, 4);
    expect(trade!.exitFee).toBeCloseTo(50, 4);
    expect(trade!.netPnl).toBeCloseTo(-505, 4);
    expect(result.summary.finalCapital).toBeCloseTo(495, 2);
    expect(result.summary.liquidations).toBe(1);
    expect(result.execution).toMatchObject({ margin_mode: 'isolated', margin_leverage: 10, maintenance_margin_pct: 1 });
  });

  test('without margin mode the same trade is not liquidated and loses more', { timeout: 60_000 }, async () => {
    const result = await run(DROP, LEVERAGED);
    expect(result.trades[0]!.reason).toBe('end_of_test');
    expect(result.trades[0]!.margin).toBeNull();
    expect(result.trades[0]!.netPnl).toBeLessThan(-505);
    expect(result.summary.liquidations).toBe(0);
  });

  test('a stop closer than the liquidation price is hit first', { timeout: 60_000 }, async () => {
    const result = await run(DROP, { ...ISOLATED, sl: 5 });
    expect(result.trades[0]!.reason).toBe('sl');
    expect(result.trades[0]!.exitPrice).toBeCloseTo(95, 6);
    // Ayni mumda hem SL (95) hem likidasyon (91) goruluyor: fiyat once SL'den gecer.
    const both = bars([[100, 100, 100, 100], [100, 100, 100, 100], [100, 101, 99, 100], [100, 100, 88, 90], [90, 91, 89, 90]]);
    const sameCandle = await run(both, { ...ISOLATED, sl: 5 });
    expect(sameCandle.trades[0]!.reason).toBe('sl');
    expect(sameCandle.trades[0]!.exitPrice).toBeCloseTo(95, 6);
  });

  test('a stop beyond the liquidation price never fills: liquidation first', { timeout: 60_000 }, async () => {
    const result = await run(DROP, { ...ISOLATED, sl: 12 });
    expect(result.trades[0]!.reason).toBe('liquidation');
    expect(result.trades[0]!.netPnl).toBeCloseTo(-505, 4);
  });

  test('a gap through the liquidation price still loses only the margin', { timeout: 60_000 }, async () => {
    const gap = bars([[100, 100, 100, 100], [100, 100, 100, 100], [100, 101, 99, 100], [85, 86, 84, 85], [85, 86, 84, 85]]);
    const result = await run(gap, ISOLATED);
    expect(result.trades[0]!.reason).toBe('liquidation');
    expect(result.trades[0]!.exitTime).toBe(gap[3]!.t);
    expect(result.trades[0]!.netPnl).toBeCloseTo(-505, 4);
    // SL (95) likidasyondan yakin olsa da acilis ikisinin de altinda: SL 85'ten dolmaz, likidasyon.
    const withStop = await run(gap, { ...ISOLATED, sl: 5 });
    expect(withStop.trades[0]!.reason).toBe('liquidation');
    expect(withStop.trades[0]!.netPnl).toBeCloseTo(-505, 4);
  });

  test('a 5x short is liquidated at entry x (1 + 1/5 - 1%)', { timeout: 60_000 }, async () => {
    const rise = bars([[100, 100, 100, 100], [100, 100, 100, 100], [100, 101, 99, 100], [100, 110, 100, 108], [108, 120, 107, 115]]);
    const result = await run(rise, { leverage: 5, max_position_usd: 2500, margin_mode: 'isolated', side: 'sell' });
    const [trade] = result.trades;
    expect(trade!.side).toBe('short');
    expect(trade!.reason).toBe('liquidation');
    expect(trade!.liqPrice).toBeCloseTo(119, 6);
    expect(trade!.netPnl).toBeCloseTo(-(500 + 2.5), 4);
  });

  test('stop on close: an intrabar wick to the liquidation price liquidates first', { timeout: 60_000 }, async () => {
    const result = await run(DROP, { ...ISOLATED, sl: 5, stop_trigger_mode: 'close' });
    expect(result.trades[0]!.reason).toBe('liquidation');
  });

  test('close_next_open fills: liquidation happens inside the candle, not at the next open', { timeout: 60_000 }, async () => {
    const result = await run(DROP, ISOLATED, { fill_model: 'close_next_open' });
    expect(result.trades[0]!.reason).toBe('liquidation');
    expect(result.trades[0]!.exitTime).toBe(DROP[4]!.t);
  });

  test('margin + entry fee cannot exceed free equity: the position shrinks', { timeout: 60_000 }, async () => {
    // 2x ve 5000 tavan: 1000 sermayeyle en fazla 1000 / (1/2 + %0.1) = 1996 USDT.
    const result = await run(flat(6), { leverage: 2, max_position_usd: 5000, margin_mode: 'isolated' });
    const [trade] = result.trades;
    expect(trade!.notional).toBeCloseTo(INITIAL / (0.5 + 0.001), 2);
    expect(trade!.margin).toBeCloseTo(trade!.notional / 2, 4);
  });

  test('equity never goes below zero; without margin mode it does', { timeout: 120_000 }, async () => {
    // Gercek veri, 40x ve tum sermaye: marjinsiz modelde zarar sermayeyi asiyor.
    const params = { leverage: 40, max_position_pct: 100 };
    const isolated = await run(ZEC, { ...params, margin_mode: 'isolated' }, {}, { file: 'donchian_momentum.py' });
    const plain = await run(ZEC, params, {}, { file: 'donchian_momentum.py' });
    expect(isolated.summary.liquidations).toBeGreaterThan(0);
    expect(isolated.summary.finalCapital).toBeGreaterThanOrEqual(0);
    expect(plain.summary.finalCapital).toBeLessThan(0);
  });
});

describe('funding', () => {
  test('fixed 1 bps every 8 hours: a long pays, a short receives', { timeout: 60_000 }, async () => {
    // Giris 2. mumun acilisi (02:00), test sonu 29. mum (05:00 ertesi gun): 08:00, 16:00, 00:00.
    const long = await run(flat(30), { funding_mode: 'fixed' });
    const trade = long.trades[0]!;
    expect(trade.fundingEvents).toBe(3);
    expect(trade.fundingFee).toBeCloseTo(3 * 1000 * 0.0001, 6);
    expect(trade.netPnl).toBeCloseTo(trade.grossPnl - trade.feePaid - trade.fundingFee, 4);
    expect(long.summary).toMatchObject({ fundingEvents: 3 });
    expect(long.summary.fundingFees).toBeCloseTo(0.3, 6);
    expect(long.summary.finalCapital).toBeCloseTo(INITIAL + trade.netPnl, 2);
    expect(long.execution).toMatchObject({ funding_mode: 'fixed', funding_rate_bps: 1, funding_interval_hours: 8 });

    const short = await run(flat(30), { funding_mode: 'fixed', side: 'sell' });
    expect(short.trades[0]!.fundingFee).toBeCloseTo(-0.3, 6);
  });

  test('entering at a funding time does not pay it; exiting at one does', { timeout: 60_000 }, async () => {
    // Sinyal 7. mumda, giris 8. mumun acilisi = 08:00; cikis sinyali 23. mumda, cikis 24. mum = 00:00.
    const result = await run(flat(30), { funding_mode: 'fixed', enter_at: 7, exit_at: 23 });
    const trade = result.trades[0]!;
    expect(trade.entryTime).toBe(T0 + 8 * H);
    expect(trade.exitTime).toBe(T0 + 24 * H);
    expect(trade.reason).toBe('signal');
    expect(trade.fundingEvents).toBe(2);
  });

  test('historical rates: only the funding times the position was open for', { timeout: 60_000 }, async () => {
    const rates = [[T0 + 8 * H, 0.001], [T0 + 16 * H, -0.0005], [T0 + 40 * H, 0.01]];
    const result = await run(flat(30), { funding_mode: 'historical' }, { funding_rates: rates });
    const trade = result.trades[0]!;
    expect(trade.fundingEvents).toBe(2);
    expect(trade.fundingFee).toBeCloseTo(1000 * 0.001 - 1000 * 0.0005, 6);
  });

  test('isolated margin: funding comes out of the margin and moves the liquidation price', { timeout: 60_000 }, async () => {
    // 08:00'de %2 fonlama: 50 x 100 x 0.02 = 100 marjinden gider; likidasyon 91'den 93'e kayar.
    const candles = bars([
      [100, 100, 100, 100],
      [100, 100, 100, 100],
      ...Array.from({ length: 7 }, () => [100, 100.5, 99.5, 100] as [number, number, number, number]),
      [100, 100, 92, 95],
      [95, 96, 94, 95],
    ]);
    const rates = [[T0 + 8 * H, 0.02]];
    const withFunding = await run(candles, { ...ISOLATED, funding_mode: 'historical' }, { funding_rates: rates });
    const trade = withFunding.trades[0]!;
    expect(trade.reason).toBe('liquidation');
    expect(trade.exitTime).toBe(T0 + 9 * H);
    expect(trade.exitPrice).toBeCloseTo(93, 6);
    expect(trade.fundingFee).toBeCloseTo(100, 6);
    // Toplam kayip yine giristeki marjin + giris komisyonu.
    expect(trade.netPnl).toBeCloseTo(-505, 4);
    expect(withFunding.summary.finalCapital).toBeCloseTo(495, 2);

    const without = await run(candles, ISOLATED);
    expect(without.trades[0]!.reason).toBe('end_of_test');
  });

  test('historical mode needs the rates; unknown settings are rejected', { timeout: 60_000 }, async () => {
    await expect(run(flat(6), { funding_mode: 'historical' })).rejects.toThrow(/funding_rates/);
    await expect(run(flat(6), { funding_mode: 'monthly' })).rejects.toThrow(/funding_mode/);
    await expect(run(flat(6), { margin_mode: 'cross' })).rejects.toThrow(/margin_mode/);
    await expect(run(flat(6), { margin_mode: 'isolated', maintenance_margin_pct: 60 })).rejects.toThrow(/maintenance_margin_pct/);
  });
});

describe('portfolio', () => {
  test('the margin of open positions is not free: the second entry shrinks', { timeout: 60_000 }, async () => {
    // 2 pozisyon, 10x: her biri sermaye / 2 x 10 = 5000 USDT, marjin 500. Ikinci giriste bos
    // sermaye 1000 - 5 (komisyon) - 500 = 495: en fazla 495 / (1/10 + %0.1) = 4901 USDT.
    const result = await worker.request<{
      opened: Array<{ key: string; notional: number; margin: number; margin_capped?: boolean }>;
      closed: Trade[];
      counters: Record<string, number>;
    }>('portfolio_backtest', {
      strategy_code: STEP,
      params: { margin_mode: 'isolated' },
      datasets: { 'AAAUSDT|1h': flat(6), 'BBBUSDT|1h': flat(6) },
      max_positions: 2,
      leverage: 10,
      initial_capital: INITIAL,
      fee_bps: 10,
      slippage_bps: 0,
    });
    const [first, second] = result.opened;
    expect(first!.key).toBe('AAAUSDT|1h');
    expect(first!.notional).toBeCloseTo(5000, 6);
    expect(first!.margin).toBeCloseTo(500, 6);
    expect(second!.notional).toBeCloseTo(495 / 0.101, 4);
    expect(second!.margin_capped).toBe(true);
    expect(result.counters.margin_capped).toBe(1);
  });
});

describe('backend', () => {
  test('a backtest fetches funding history only in historical mode, for its range', async () => {
    const { historicalFundingRates } = await import('../src/services/binance/funding.js');
    const calls: Array<[string, number, number]> = [];
    const fetcher = async (symbol: string, start: number, end: number) => {
      calls.push([symbol, start, end]);
      return [[start, 0.0001]] as Array<[number, number]>;
    };
    const range = { startTime: T0, endTime: T0 + 90 * 24 * H };
    expect(await historicalFundingRates('ZECUSDT', { funding_mode: 'fixed' }, range, fetcher)).toBeUndefined();
    expect(await historicalFundingRates('ZECUSDT', {}, range, fetcher)).toBeUndefined();
    expect(await historicalFundingRates('ZECUSDT', { funding_mode: 'historical' }, range, fetcher)).toEqual([[T0, 0.0001]]);
    expect(calls).toEqual([['ZECUSDT', range.startTime, range.endTime]]);
  });

  test('cost fields reach the UI; older results read as zero', async () => {
    const { normalizeBacktestResult } = await import('../src/services/backtest.js');
    const trade = { id: 'tr_1', side: 'long', entryTime: 1, exitTime: 2, entryPrice: 100, exitPrice: 91, qty: 50, netPnl: -505 };
    const fresh = normalizeBacktestResult({
      summary: { finalCapital: 495, totalTrades: 1, fundingFees: 0.3, fundingEvents: 3, liquidations: 1 },
      trades: [{ ...trade, reason: 'liquidation', fundingFee: 0.3, margin: 500, liqPrice: 91 }],
    }, 1000, 0, 3);
    expect(fresh.summary).toMatchObject({ fundingFees: 0.3, fundingEvents: 3, liquidations: 1 });
    expect(fresh.trades[0]).toMatchObject({ reason: 'liquidation', fundingFee: 0.3, margin: 500, liqPrice: 91 });

    const old = normalizeBacktestResult({ summary: { finalCapital: 1000, totalTrades: 1 }, trades: [{ ...trade, reason: 'sl' }] }, 1000, 0, 3);
    expect(old.summary).toMatchObject({ fundingFees: 0, fundingEvents: 0, liquidations: 0 });
    expect(old.trades[0]).toMatchObject({ fundingFee: 0, margin: null, liqPrice: null });
  });

  test('funding history: pages through Binance, keeps the range, maps an unknown symbol', async () => {
    const { fetchFundingRates } = await import('../src/services/binance/funding.js');
    const all = Array.from({ length: 1500 }, (_, index) => ({
      fundingTime: T0 + index * 8 * H,
      fundingRate: String((index % 3) * 0.0001),
    }));
    const urls: URL[] = [];
    const fakeFetch = async (url: string) => {
      const parsed = new URL(url);
      urls.push(parsed);
      if (parsed.searchParams.get('symbol') === 'NOPEUSDT') {
        return new Response(JSON.stringify({ code: -1121, msg: 'Invalid symbol.' }), { status: 400 });
      }
      const start = Number(parsed.searchParams.get('startTime'));
      const end = Number(parsed.searchParams.get('endTime'));
      const rows = all.filter((row) => row.fundingTime >= start && row.fundingTime <= end).slice(0, 1000);
      return new Response(JSON.stringify(rows), { status: 200 });
    };
    const start = T0 + 10 * 8 * H;
    const end = T0 + 1200 * 8 * H;
    const rows = await fetchFundingRates('ZECUSDT', start, end, { fetchImpl: fakeFetch });
    expect(rows).toHaveLength(1191);
    expect(rows[0]).toEqual([start, 0.0001]);
    expect(rows.at(-1)![0]).toBe(end);
    expect(urls).toHaveLength(2);
    expect(urls[0]!.pathname).toBe('/fapi/v1/fundingRate');

    await expect(fetchFundingRates('NOPEUSDT', start, end, { fetchImpl: fakeFetch })).rejects.toThrow(/NOPEUSDT.*fonlama verisi yok.*Invalid symbol/);
  });
});

describe('paper portfolio script', () => {
  test('cost flags go into the locked strategy params', () => {
    const config = portfolio.buildConfig({ strategyFile: 'x.py', marginMode: 'isolated', fundingMode: 'fixed' });
    expect(config.params).toMatchObject({
      margin_mode: 'isolated',
      maintenance_margin_pct: 1,
      funding_mode: 'fixed',
      funding_rate_bps: 1,
    });
    expect(portfolio.buildConfig({ strategyFile: 'x.py', fundingMode: 'historical' }).params).toEqual({ funding_mode: 'historical' });
    expect(() => portfolio.buildConfig({ strategyFile: 'x.py', maintenanceMarginPct: 1 })).toThrow(/--margin=isolated/);
    expect(() => portfolio.buildConfig({ strategyFile: 'x.py', fundingRateBps: 2 })).toThrow(/--funding=fixed/);
    expect(() => portfolio.buildConfig({ strategyFile: 'x.py', marginMode: 'cross' })).toThrow(/marjin/);
    expect(() => portfolio.buildConfig({ strategyFile: 'x.py', fundingMode: 'daily' })).toThrow(/fonlama/);
  });

  test('funding history is paged from the futures endpoint', async () => {
    const pages: URL[] = [];
    const getJson = async (url: URL) => {
      pages.push(url);
      const start = Number(url.searchParams.get('startTime'));
      return Array.from({ length: start === 0 ? 1000 : 3 }, (_, index) => ({
        fundingTime: start + index * 8 * H,
        fundingRate: '0.0001',
      }));
    };
    const rows = await portfolio.fetchBinanceFunding('ZECUSDT', 0, 2000 * 8 * H, getJson);
    expect(pages[0]!.host).toBe('fapi.binance.com');
    expect(pages).toHaveLength(2);
    expect(rows).toHaveLength(1003);
    expect(rows[0]).toEqual([0, 0.0001]);
  });

  test('the report shows funding and liquidations', () => {
    const now = Date.UTC(2026, 10, 29);
    const config = portfolio.buildConfig({ strategyFile: 'x.py', marginMode: 'isolated', fundingMode: 'historical', portfolioLeverage: 5 });
    const state = portfolio.createState(config, ['ADAUSDT'], now);
    state.trades.push(
      { netPnl: -50, fundingFee: 1.5, reason: 'liquidation', side: 'long', interval: '1h', meta: {} },
      { netPnl: 10, fundingFee: -0.5, reason: 'tp', side: 'short', interval: '1h', meta: {} },
    );
    state.positions = {
      'ADAUSDT|1h': {
        id: 'pp_1', key: 'ADAUSDT|1h', symbol: 'ADAUSDT', interval: '1h', side: 'long', entry_price: 1, sl: null,
        tp: null, target_pct: 0, qty: 10, notional: 10, entry_fee: 0.01, risk_amount: null, margin: 2,
        liq_price: 0.81, funding_fee: 0.25, signal_time: now, entry_time: now, meta: {},
      },
    };
    const report = portfolio.buildReport(state, now + 3_600_000);
    expect(report.metrics.liquidations).toBe(1);
    expect(report.metrics.fundingFees).toBeCloseTo(1.25, 6);
    expect(String(report.assumptions.margin)).toMatch(/izole marjin, kaldirac 5x/);
    expect(String(report.assumptions.funding)).toMatch(/Binance vadeli fonlama/);
  });
});
