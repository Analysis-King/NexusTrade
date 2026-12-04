/**
 * Standart deney raporu (F1-4): scripts/lib/experiment_report.cjs ve scripts/experiment_report.cjs.
 *
 * 1. Saf hesaplar elle kurulmuş işlem ve sermaye eğrileriyle: veri bölümü, dönem metrikleri (işlem
 *    çıkış zamanına göre), pencereler, kriterler, holdout'un gizlenmesi, protokol kuralları.
 * 2. Gerçek worker ile uçtan uca: rapordaki işlemler aynı ayarla doğrudan çalıştırılan worker
 *    `backtest` / `portfolio_backtest` ile birebir aynı; maliyet senaryoları ve parametre komşuluğu
 *    gerçekten çalışıyor; fonlama verisi olmayan sembol tek sembolde hata, portföyde atlanıyor.
 * 3. Çalıştırma kaydıyla (F1-5): holdout'a bakış sayısı, görüldükten sonra ayar değişince holdout'un
 *    kirlenmesi, kayıttaki farklı ayar sayısının sıkı eşikleri açması. Kayıt fonksiyonları ayrıca
 *    tests/experimentLog.test.ts'de.
 */
import { readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, test } from 'vitest';
import { startPythonWorker, type PythonWorker } from './helpers/pythonWorker.js';

type Candle = { t: number; o: number; h: number; l: number; c: number; v: number };
type Row = Record<string, unknown>;
interface Trade {
  side: 'long' | 'short';
  entryTime: number;
  exitTime: number;
  netPnl: number;
  rMultiple: number | null;
  reason: string;
  fundingFee?: number;
  symbol?: string;
}
interface Stats {
  trades: number;
  long: number;
  short: number;
  wins: number;
  losses: number;
  profitFactor: number | null;
  noLoss: boolean;
  avgR: number | null;
  totalR: number | null;
  rTrades: number;
  returnPct: number;
  maxDrawdownPct: number;
  startEquity: number;
  endEquity: number;
  fundingFees: number;
}
interface Segment { id: string; start: number; end: number; days: number }
interface Config extends Row {
  mode: string;
  segments: Segment[];
  startTime: number;
  endTime: number;
  params: Row;
  showHoldout: boolean;
}
interface Criterion { id: string; status: string; value: unknown; threshold: string; note: string | null }
interface Report {
  dataGaps: Array<{ symbol: string; interval: string; side: string; from: number; to: number; hours: number; dropped: number }>;
  holdoutShown: boolean;
  name: string;
  symbols: string[];
  skippedSymbols: Array<{ symbol: string; reason: string }>;
  segments: Array<Segment & { shown: boolean }>;
  scenarios: Record<string, { feeBps: number; slippageBps: number; stats: Record<string, Stats | undefined> }>;
  windows: { rows: Array<Row & { segment: string; start: number; end: number; eligible: boolean; partial: boolean; positive: boolean }>; bySegment: Record<string, { eligible: number; positive: number; pct: number | null }>; overall: { eligible: number; positive: number; pct: number | null } };
  neighbors: Array<{ param: string; value: number; label: string; stats: Stats }>;
  criteria: { rows: Criterion[]; verdict: string; verdictLabel: string; strict: boolean };
  traps: Array<{ id: string; status: string; note: string }>;
  trades: Trade[];
  strategy: { commit: string | null; sha256: string | null };
  execution: Row | null;
  run: Row | null;
  history: History | null;
  settings: Row;
}
interface History {
  priorRuns: number;
  variants: { declared: number; observed: number; effective: number };
  holdout: { priorViews: number; viewNumber: number | null; contaminated: boolean; changedViews: number; firstViewAt: number | null };
}

const require = createRequire(import.meta.url);
const lib = require('../scripts/lib/experiment_report.cjs') as {
  parseDay: (value: string, name: string) => number;
  buildExperimentConfig: (input: Row, now?: number) => Config;
  splitRange: (input: Row) => Segment[];
  checkProtocol: (config: Row, leverage: number) => void;
  neighborValues: (name: string, value: unknown, type?: string | null) => number[];
  periodStats: (trades: Trade[], equity: Array<{ t: number; value: number }>, range: { start: number; end: number }, initial: number) => Stats;
  portfolioEquity: (curve: Array<{ t: number; value: number }>, finalEquity?: number | null) => Array<{ t: number; value: number }>;
  windowTable: (run: Row, segments: Segment[], config: Row) => Report['windows'];
  buildReport: (input: Row) => Report;
  renderMarkdown: (report: Report) => string;
  runExperiment: (config: Config, deps?: Row) => Promise<Report>;
  workerTimeoutMs: (minutes: unknown) => number;
  trimAtGaps: (rows: Array<{ t: number }>, startTime: number, maxGapMs: number) => { rows: Array<{ t: number }>; gaps: Array<{ side: string; from: number; to: number; dropped: number }> };
  attachMarketIndex: (datasets: Record<string, Row[]>, symbols: string[]) => void;
};
const logLib = require('../scripts/lib/experiment_log.cjs') as {
  ENTRY_KIND: string;
  runDescriptor: (input: Row) => Row & { experimentKey: string; fingerprint: string; holdout: { start: number; end: number } };
  computeHistory: (entries: Row[], current: Row) => History;
  buildEntry: (report: Report, options?: Row) => Row & { results: Record<string, Row | undefined>; holdoutShown: boolean; holdoutViewNumber: number | null; holdoutContaminated: boolean | null };
};
const paper = require('../scripts/lib/paper_portfolio.cjs') as {
  startWorker: (options: Row) => { request: (cmd: string, payload: Row, timeout?: number) => Promise<unknown>; close: () => void };
  fetchBinanceCandles: (symbol: string, interval: string, options: Row, fetchJson: (url: URL) => Promise<unknown>) => Promise<Candle[]>;
};

const D = 86_400_000;
const H = 3_600_000;
const S = Date.UTC(2026, 0, 1);

// ── 1. Saf hesaplar ───────────────────────────────────────────

describe('veri bölümü', () => {
  test('varsayılan 60/20/20, gün sınırında, örtüşmeden ve boşluksuz', () => {
    const segments = lib.splitRange({ startTime: S, endTime: S + 100 * D - 1 });
    expect(segments.map((s) => [s.id, s.start, s.end, s.days])).toEqual([
      ['development', S, S + 60 * D - 1, 60],
      ['validation', S + 60 * D, S + 80 * D - 1, 20],
      ['holdout', S + 80 * D, S + 100 * D - 1, 20],
    ]);
  });

  test('holdout başlangıcı verilirse öncesi 60:20 bölünür; doğrulama başlangıcı da verilebilir', () => {
    const fromDate = lib.splitRange({ startTime: S, endTime: S + 100 * D - 1, holdoutFrom: '2026-03-02' });
    expect(fromDate[2].start).toBe(Date.UTC(2026, 2, 2));
    expect(fromDate[1].start).toBe(S + 45 * D); // 60 günün 3/4'ü
    const explicit = lib.splitRange({ startTime: S, endTime: S + 100 * D - 1, holdoutFrom: '2026-03-02', validationFrom: '2026-02-01' });
    expect(explicit[1].start).toBe(Date.UTC(2026, 1, 1));
    const custom = lib.splitRange({ startTime: S, endTime: S + 100 * D - 1, fractions: ['50', '25', '25'] });
    expect(custom.map((s) => s.days)).toEqual([50, 25, 25]);
  });

  test('geçersiz bölümler reddedilir', () => {
    const range = { startTime: S, endTime: S + 100 * D - 1 };
    expect(() => lib.splitRange({ ...range, holdoutFrom: '2026-06-01' })).toThrow(/aralığının içinde/);
    expect(() => lib.splitRange({ ...range, holdoutFrom: '2026-01-01' })).toThrow(/aralığının içinde/);
    expect(() => lib.splitRange({ ...range, holdoutFrom: '2026-02-01', validationFrom: '2026-03-01' })).toThrow(/geçersiz/);
    expect(() => lib.splitRange({ ...range, validationFrom: '2026-02-01' })).toThrow(/sadece --holdout-from/);
    expect(() => lib.splitRange({ ...range, fractions: [60, 40] })).toThrow(/üç pozitif/);
    expect(() => lib.parseDay('2026-02-30', 'x')).toThrow(/geçerli bir tarih/);
  });
});

describe('ayarlar ve protokol kuralları', () => {
  const NOW = Date.UTC(2026, 4, 1);
  const base = { strategyCode: 'x = 1', symbol: 'zecusdt', start: '2026-01-01', end: '2026-04-10', variants: 1, fundingMode: 'fixed' };

  test('varyant sayısı zorunlu; tek sembolde kaldıraç strateji parametresi olur', () => {
    expect(() => lib.buildExperimentConfig({ ...base, variants: undefined }, NOW)).toThrow(/--variants/);
    expect(() => lib.buildExperimentConfig({ ...base, variants: 0 }, NOW)).toThrow(/--variants/);
    const config = lib.buildExperimentConfig({ ...base, leverage: 3, marginMode: 'isolated', variants: 21 }, NOW);
    expect(config.symbol).toBe('ZECUSDT');
    expect(config.params).toMatchObject({ leverage: 3, margin_mode: 'isolated', maintenance_margin_pct: 1, funding_mode: 'fixed', funding_rate_bps: 1 });
    expect(config.strict).toBe(true);
    expect(config.historyBars).toBe(500);
    expect(config.endTime).toBe(Date.UTC(2026, 3, 11) - 1);
  });

  test('aralık, piyasa ve dolum modeli doğrulanır', () => {
    expect(() => lib.buildExperimentConfig({ ...base, end: '2026-05-01' }, NOW)).toThrow(/bugünden önce/);
    expect(() => lib.buildExperimentConfig({ ...base, start: undefined }, NOW)).toThrow(/Test aralığı/);
    expect(lib.buildExperimentConfig({ ...base, start: undefined, end: undefined, days: 30 }, NOW).startTime).toBe(NOW - 30 * D);
    expect(() => lib.buildExperimentConfig({ ...base, market: 'margin' }, NOW)).toThrow(/Bilinmeyen piyasa/);
    expect(() => lib.buildExperimentConfig({ ...base, fillModel: 'optimistic' }, NOW)).toThrow(/dolum modeli/);
    expect(() => lib.buildExperimentConfig({ ...base, symbol: undefined }, NOW)).toThrow(/Sembol gerekli/);
    expect(lib.buildExperimentConfig({ ...base, symbol: undefined, symbols: ['BTCUSDT', 'ETHUSDT'] }, NOW).mode).toBe('portfolio');
  });

  test('vadelide fonlama zorunlu, kaldıraçta izole marjin zorunlu, spot kaldıraçsız ve fonlamasız', () => {
    const config = (params: Row, market = 'futures') => ({ market, params });
    expect(() => lib.checkProtocol(config({ funding_mode: 'none' }), 1)).toThrow(/fonlama dahil/);
    expect(() => lib.checkProtocol(config({}), 1)).toThrow(/fonlama dahil/);
    expect(() => lib.checkProtocol(config({ funding_mode: 'historical' }), 2)).toThrow(/--margin=isolated/);
    expect(() => lib.checkProtocol(config({ funding_mode: 'historical', margin_mode: 'isolated' }), 2)).not.toThrow();
    expect(() => lib.checkProtocol(config({ funding_mode: 'fixed' }), 1)).not.toThrow();
    expect(() => lib.checkProtocol(config({ funding_mode: 'fixed' }, 'spot'), 1)).toThrow(/Spot piyasada fonlama yok/);
    expect(() => lib.checkProtocol(config({}, 'spot'), 2)).toThrow(/Spot piyasada kaldıraç yok/);
    expect(() => lib.checkProtocol(config({}, 'spot'), 1)).not.toThrow();
  });

  test('parametre komşuluğu ±%20; tam sayı yuvarlanır, değişmezse ±1; tip Python\'dan', () => {
    expect(lib.neighborValues('period', 34, 'int')).toEqual([27, 41]);
    expect(lib.neighborValues('stop_atr', 1.15, 'float')).toEqual([0.92, 1.38]);
    expect(lib.neighborValues('reward_risk', 2, 'float')).toEqual([1.6, 2.4]);
    expect(lib.neighborValues('confirm', 2, 'int')).toEqual([1, 3]);
    expect(lib.neighborValues('bars', 2)).toEqual([1, 3]);
    expect(lib.neighborValues('offset', -5, 'int')).toEqual([-4, -6]);
    expect(() => lib.neighborValues('x', 0, 'int')).toThrow(/0/);
    expect(() => lib.neighborValues('x', 'abc', 'str')).toThrow(/sayı değil/);
    expect(() => lib.neighborValues('x', true, 'bool')).toThrow(/sayı değil/);
  });

  test('veri boşluğu sınırı: varsayılan kapalı, en uzun periyottan uzun olmalı, verilince parmak izine girer', () => {
    expect(lib.buildExperimentConfig(base, NOW).maxGapHours).toBeNull();
    expect(lib.buildExperimentConfig({ ...base, maxGapHours: 24 }, NOW).maxGapHours).toBe(24);
    expect(() => lib.buildExperimentConfig({ ...base, maxGapHours: 1 }, NOW)).toThrow(/--max-gap-hours/);
    expect(() => lib.buildExperimentConfig({ ...base, symbol: undefined, symbols: ['BTCUSDT'], entryIntervals: ['4h'], maxGapHours: 4 }, NOW)).toThrow(/4 saat/);
    expect(() => lib.buildExperimentConfig({ ...base, maxGapHours: 'abc' }, NOW)).toThrow(/--max-gap-hours/);
    const print = (extra: Row) => logLib.runDescriptor({ config: lib.buildExperimentConfig({ ...base, ...extra }, NOW), resolvedParams: {}, leverage: 1, symbols: ['ZECUSDT'] }).fingerprint;
    // Eski çalıştırmaların parmak izi değişmez; verilen sınır ayrı ayar sayılır.
    expect(print({})).toBe(print({ maxGapHours: undefined }));
    expect(print({ maxGapHours: 24 })).not.toBe(print({}));
    expect(print({ maxGapHours: 24 })).not.toBe(print({ maxGapHours: 48 }));
  });

  test('fiyat kaynağı ve kısa pencere (EXP-026): varsayılan spot ve tam pencere; verilince parmak izine girer', () => {
    const multi = { ...base, symbol: undefined, symbols: ['BTCUSDT', 'ETHUSDT'] };
    const config = lib.buildExperimentConfig(multi, NOW);
    expect(config.priceSource).toBe('spot');
    expect(config.requireFullWindow).toBe(true);
    const futures = lib.buildExperimentConfig({ ...multi, priceSource: 'futures', allowShortWindow: true }, NOW);
    expect(futures.priceSource).toBe('futures');
    expect(futures.requireFullWindow).toBe(false);
    expect(() => lib.buildExperimentConfig({ ...multi, priceSource: 'perp' }, NOW)).toThrow(/fiyat kaynağı/);
    expect(() => lib.buildExperimentConfig({ ...multi, priceSource: 'futures', market: 'spot' }, NOW)).toThrow(/Spot piyasada vadeli fiyat/);
    expect(() => lib.buildExperimentConfig({ ...base, allowShortWindow: true }, NOW)).toThrow(/--allow-short-window/);
    const print = (extra: Row) => logLib.runDescriptor({ config: lib.buildExperimentConfig({ ...multi, ...extra }, NOW), resolvedParams: {}, leverage: 1, symbols: ['BTCUSDT', 'ETHUSDT'] }).fingerprint;
    // Eski çalıştırmaların izi değişmez; verilen her biri ayrı ayar sayılır.
    expect(print({ priceSource: 'spot', allowShortWindow: false })).toBe(print({}));
    expect(print({ priceSource: 'futures' })).not.toBe(print({}));
    expect(print({ allowShortWindow: true })).not.toBe(print({}));
    expect(print({ priceSource: 'futures', allowShortWindow: true })).not.toBe(print({ priceSource: 'futures' }));
  });

  test('spot bacağı (EXP-027): varsayılan yok; çok sembol ve vadeli fiyat ister; verilince parmak izine girer', () => {
    const multi = { ...base, symbol: undefined, symbols: ['BTCUSDT', 'ETHUSDT'], priceSource: 'futures' };
    expect(lib.buildExperimentConfig(multi, NOW).hedge).toBe('none');
    expect(lib.buildExperimentConfig({ ...multi, hedge: 'spot' }, NOW).hedge).toBe('spot');
    expect(() => lib.buildExperimentConfig({ ...multi, hedge: 'perp' }, NOW)).toThrow(/Bilinmeyen hedge/);
    expect(() => lib.buildExperimentConfig({ ...multi, priceSource: 'spot', hedge: 'spot' }, NOW)).toThrow(/--hedge=spot/);
    expect(() => lib.buildExperimentConfig({ ...base, priceSource: 'futures', hedge: 'spot' }, NOW)).toThrow(/--hedge=spot/);
    const print = (extra: Row) => logLib.runDescriptor({ config: lib.buildExperimentConfig({ ...multi, ...extra }, NOW), resolvedParams: {}, leverage: 1, symbols: ['BTCUSDT', 'ETHUSDT'] }).fingerprint;
    expect(print({ hedge: 'none' })).toBe(print({}));
    expect(print({ hedge: 'spot' })).not.toBe(print({}));
  });

  test('düşüş ölçeği (EXP-040): varsayılan kapalı; ikisi birlikte, çok sembol ve risk bazlı büyüklük ister; verilince parmak izine girer', () => {
    const multi = { ...base, symbol: undefined, symbols: ['BTCUSDT', 'ETHUSDT'], positionSizing: 'risk', riskPerTradePct: 1 };
    expect(lib.buildExperimentConfig(multi, NOW).drawdownStepPct).toBeNull();
    const on = lib.buildExperimentConfig({ ...multi, drawdownStepPct: 10, drawdownCutPct: 20 }, NOW);
    expect([on.drawdownStepPct, on.drawdownCutPct]).toEqual([10, 20]);
    expect(() => lib.buildExperimentConfig({ ...multi, drawdownStepPct: 10 }, NOW)).toThrow(/birlikte/);
    expect(() => lib.buildExperimentConfig({ ...multi, drawdownStepPct: 0, drawdownCutPct: 20 }, NOW)).toThrow(/Düşüş ölçeği/);
    expect(() => lib.buildExperimentConfig({ ...multi, drawdownStepPct: 10, drawdownCutPct: 120 }, NOW)).toThrow(/Düşüş ölçeği/);
    expect(() => lib.buildExperimentConfig({ ...multi, positionSizing: undefined, drawdownStepPct: 10, drawdownCutPct: 20 }, NOW)).toThrow(/--sizing=risk/);
    expect(() => lib.buildExperimentConfig({ ...base, positionSizing: 'risk', riskPerTradePct: 1, drawdownStepPct: 10, drawdownCutPct: 20 }, NOW)).toThrow(/çok sembolde/);
    const print = (extra: Row) => logLib.runDescriptor({ config: lib.buildExperimentConfig({ ...multi, ...extra }, NOW), resolvedParams: {}, leverage: 1, symbols: ['BTCUSDT', 'ETHUSDT'] }).fingerprint;
    expect(print({ drawdownStepPct: 10, drawdownCutPct: 20 })).not.toBe(print({}));
    expect(print({ drawdownStepPct: 10, drawdownCutPct: 30 })).not.toBe(print({ drawdownStepPct: 10, drawdownCutPct: 20 }));
  });

  test('yön sınırı (EXP-041): varsayılan yok; çok sembol, 1 ile pozisyon sayısı arası; verilince parmak izine girer', () => {
    const multi = { ...base, symbol: undefined, symbols: ['BTCUSDT', 'ETHUSDT'], maxPositions: 10 };
    expect(lib.buildExperimentConfig(multi, NOW).maxSidePositions).toBeNull();
    expect(lib.buildExperimentConfig({ ...multi, maxSidePositions: 6 }, NOW).maxSidePositions).toBe(6);
    for (const bad of [0, 10, 2.5, -1]) {
      expect(() => lib.buildExperimentConfig({ ...multi, maxSidePositions: bad }, NOW)).toThrow(/--max-side-positions/);
    }
    expect(() => lib.buildExperimentConfig({ ...base, maxSidePositions: 1 }, NOW)).toThrow(/--max-side-positions/);
    const print = (extra: Row) => logLib.runDescriptor({ config: lib.buildExperimentConfig({ ...multi, ...extra }, NOW), resolvedParams: {}, leverage: 1, symbols: ['BTCUSDT', 'ETHUSDT'] }).fingerprint;
    expect(print({ maxSidePositions: 6 })).not.toBe(print({}));
  });

  test('piyasa endeksi (EXP-046): varsayılan kapalı; sadece çok sembolde; verilince parmak izine girer', () => {
    const multi = { ...base, symbol: undefined, symbols: ['BTCUSDT', 'ETHUSDT'], maxPositions: 10 };
    expect(lib.buildExperimentConfig(multi, NOW).marketIndex).toBe(false);
    expect(lib.buildExperimentConfig({ ...multi, marketIndex: true }, NOW).marketIndex).toBe(true);
    expect(() => lib.buildExperimentConfig({ ...base, marketIndex: true }, NOW)).toThrow(/--market-index/);
    const print = (extra: Row) => logLib.runDescriptor({ config: lib.buildExperimentConfig({ ...multi, ...extra }, NOW), resolvedParams: {}, leverage: 1, symbols: ['BTCUSDT', 'ETHUSDT'] }).fingerprint;
    expect(print({ marketIndex: true })).not.toBe(print({}));
    expect(print({ marketIndex: false })).toBe(print({}));
  });

  test('piyasa endeksi mumlara (EXP-046): adım başına, önceki mumu tam bir aralık önce olan sembollerin log getirisi ortalaması', () => {
    const t0 = Date.UTC(2021, 0, 1);
    const at = (k: number) => t0 + k * 4 * H;
    const rows = (pairs: Array<[number, number]>) => pairs.map(([k, c]) => ({ t: at(k), o: c, h: c, l: c, c, v: 1 } as Row));
    // AAA her adımda; BBB 2. adımda başlıyor; CCC 3. mumu eksik (4. mumda önceki mum iki aralık önce); DDD listede değil.
    const aaa = rows([[0, 100], [1, 110], [2, 99], [3, 99], [4, 120]]);
    const bbb = rows([[2, 50], [3, 60], [4, 30]]);
    const ccc = rows([[0, 10], [1, 20], [2, 10], [4, 40]]);
    const ddd = rows([[0, 1], [1, 1000], [2, 1], [3, 1], [4, 1]]);
    const daily = rows([[0, 5], [6, 10]]).map((row, i) => ({ ...row, t: t0 + i * D }));
    const datasets = { 'AAAUSDT|4h': aaa, 'BBBUSDT|4h': bbb, 'CCCUSDT|4h': ccc, 'DDDUSDT|4h': ddd, 'AAAUSDT|1d': daily };
    lib.attachMarketIndex(datasets, ['AAAUSDT', 'BBBUSDT', 'CCCUSDT']);
    const ln = Math.log;
    const step1 = (ln(110 / 100) + ln(20 / 10)) / 2;
    const step2 = step1 + (ln(99 / 110) + ln(10 / 20)) / 2;
    const step3 = step2 + (ln(99 / 99) + ln(60 / 50)) / 2;
    const step4 = step3 + (ln(120 / 99) + ln(30 / 60)) / 2;
    const expected = [0, step1, step2, step3, step4];
    aaa.forEach((candle, k) => expect(candle.mkt).toBeCloseTo(expected[k]!, 12));
    expect(bbb.map((candle) => candle.mkt)).toEqual([step2, step3, step4].map((value) => expect.closeTo(value, 12)));
    expect(ccc.map((candle) => candle.mkt)).toEqual([0, step1, step2, step4].map((value) => expect.closeTo(value, 12)));
    // Listede olmayan sembole alan eklenmez; günlük periyodun endeksi ayrı (tek sembol: kendi log getirisi).
    expect(ddd.every((candle) => !('mkt' in candle))).toBe(true);
    expect(daily.map((candle) => candle.mkt)).toEqual([0, expect.closeTo(ln(2), 12)]);
  });

  test('piyasa endeksi (EXP-047): `mfr` = aynı mumda `fr`si olan listedeki sembollerin medyanı; hiçbirinde yoksa null', () => {
    const t0 = Date.UTC(2021, 0, 1);
    const rows = (frs: Array<number | null | undefined>) => frs.map((fr, k) => {
      const row: Row = { t: t0 + k * 4 * H, o: 1, h: 1, l: 1, c: 1, v: 1 };
      if (fr !== undefined) row.fr = fr;
      return row;
    });
    const a = rows([0.0001, 0.0001, 0.0003, null, 0.0001]);
    const b = rows([0.0001, 0.0005, 0.0002, null, undefined]);
    const c = rows([0.0001, -0.0002, 0.0007, null, 0.0004]);
    const d = rows([9, 9, 9, 9, 9]);
    lib.attachMarketIndex({ 'AAAUSDT|4h': a, 'BBBUSDT|4h': b, 'CCCUSDT|4h': c, 'DDDUSDT|4h': d }, ['AAAUSDT', 'BBBUSDT', 'CCCUSDT']);
    // Tek sayıda: ortadaki; çift sayıda (son mum: a ve c): ortadaki ikisinin ortalaması; hiçbirinde yoksa null.
    const want = [0.0001, 0.0001, 0.0003, null, (0.0001 + 0.0004) / 2];
    for (const series of [a, b, c]) {
      expect(series.map((row) => row.mfr)).toEqual(want.map((value) => (value === null ? null : expect.closeTo(value, 15))));
    }
    expect(d.every((row) => !('mfr' in row))).toBe(true);
  });

  test('fonlama mumlara (EXP-027): `fr` = (açılış, kapanış] aralığındaki oranların toplamı; kapsam dışında null', () => {
    const t0 = Date.UTC(2021, 0, 1);
    const candles = (n: number, step: number) => Array.from({ length: n }, (_, i) => ({ t: t0 + i * step, o: 1, h: 1, l: 1, c: 1, v: 1 } as Row));
    const daily = candles(5, 24 * H);
    const hourly = candles(30, H);
    // İlk fonlama ilk günün 16:00'sında; sonra her 8 saatte; son fonlama 3. günün 16:00'sı.
    const rates: Array<[number, number]> = [];
    for (let k = 0; k < 7; k += 1) rates.push([t0 + 16 * H + k * 8 * H, (k + 1) / 10_000]);
    const datasets = { 'AAAUSDT|1d': daily, 'AAAUSDT|1h': hourly, 'BBBUSDT|1d': candles(2, 24 * H) };
    lib.attachFunding(datasets, { AAAUSDT: rates.slice().reverse() });
    const sum = (from: number, to: number) => rates.filter(([t]) => t > from && t <= to).reduce((s, [, r]) => s + r, 0);
    expect(daily.map((candle) => candle.fr)).toEqual([
      sum(t0, t0 + 24 * H), // 16:00 (kapanış 00:00 dahil)
      sum(t0 + 24 * H, t0 + 48 * H),
      sum(t0 + 48 * H, t0 + 72 * H),
      null, // son fonlamadan sonra açılan mum
      null,
    ].map((value) => (value === null ? null : expect.closeTo(value, 12))));
    expect(daily[0]!.fr).toBeCloseTo(0.0001 + 0.0002, 12);
    // Saatlik: ilk fonlamadan önce kapanan mumlar null; fonlama anında kapanan mumda oran, diğerlerinde 0.
    expect(hourly.slice(0, 15).every((candle) => candle.fr === null)).toBe(true);
    expect(hourly[15]!.fr).toBeCloseTo(0.0001, 12);
    expect(hourly[16]!.fr).toBe(0);
    expect(hourly[23]!.fr).toBeCloseTo(0.0002, 12);
    // Fonlaması olmayan sembolde her mum null.
    expect(datasets['BBBUSDT|1d'].every((candle) => candle.fr === null)).toBe(true);
  });

  test('mum kaynağı: varsayılan spot, market futures ise vadeli (fapi)', async () => {
    const urls: string[] = [];
    const fetchJson = async (url: URL) => { urls.push(String(url)); return [[1, '1', '2', '0.5', '1.5', '10']]; };
    const spot = await paper.fetchBinanceCandles('BTCUSDT', '1d', { startTime: 5 }, fetchJson);
    await paper.fetchBinanceCandles('BZRXUSDT', '1d', { startTime: 5, limit: 3, market: 'futures' }, fetchJson);
    expect(urls).toEqual([
      'https://api.binance.com/api/v3/klines?symbol=BTCUSDT&interval=1d&startTime=5&limit=1000',
      'https://fapi.binance.com/fapi/v1/klines?symbol=BZRXUSDT&interval=1d&startTime=5&limit=3',
    ]);
    expect(spot).toEqual([{ t: 1, o: 1, h: 2, l: 0.5, c: 1.5, v: 10 }]);
  });

  test('veri boşluğu: teste uzanan ilk parça tutulur; öncesi ve ilk boşluktan sonrası atılır', () => {
    const rows = (times: number[]) => times.map((t) => ({ t: t * H }));
    const gap = 24 * H;
    const none = rows([0, 1, 2, 3]);
    expect(lib.trimAtGaps(none, 2 * H, gap)).toEqual({ rows: none, gaps: [] });
    // Testte boşluk (LUNA 2022-05): sonrası atılır.
    expect(lib.trimAtGaps(rows([0, 1, 2, 40, 41]), 1 * H, gap)).toEqual({
      rows: rows([0, 1, 2]), gaps: [{ side: 'after', from: 2 * H, to: 40 * H, dropped: 2 }],
    });
    // Isınmada boşluk: öncesi atılır; testteki ikinci boşlukta sonrası da.
    expect(lib.trimAtGaps(rows([0, 1, 30, 31, 32, 70]), 31 * H, gap)).toEqual({
      rows: rows([30, 31, 32]),
      gaps: [{ side: 'before', from: 1 * H, to: 30 * H, dropped: 2 }, { side: 'after', from: 32 * H, to: 70 * H, dropped: 1 }],
    });
    // Tam sınır boşluk sayılmaz.
    expect(lib.trimAtGaps(rows([0, 24, 48]), 0, gap).gaps).toEqual([]);
    expect(lib.trimAtGaps(rows([0, 25]), 0, gap).gaps).toHaveLength(1);
    // Başlangıçtan önce biten parça tutulmaz; hiçbiri teste uzanmıyorsa son parça.
    expect(lib.trimAtGaps(rows([0, 1, 50, 51]), 100 * H, gap).rows).toEqual(rows([50, 51]));
  });
});

describe('dönem metrikleri ve pencereler', () => {
  const trades: Trade[] = [
    { side: 'long', entryTime: S + 1 * D, exitTime: S + 2 * D, netPnl: 20, rMultiple: 2, reason: 'tp' },
    { side: 'short', entryTime: S + 3 * D, exitTime: S + 4 * D, netPnl: -10, rMultiple: -1, reason: 'sl' },
    // Sınırı geçen işlem: girişi ilk parçada, çıkışı ikincide → ikinci parçaya yazılır.
    { side: 'long', entryTime: S + 9 * D, exitTime: S + 11 * D, netPnl: 5, rMultiple: null, reason: 'signal' },
  ];
  const values = [1000, 1000, 1020, 1020, 1010, 1005, 1030, 1000, 990, 995, 1010, 1015];
  const equity = values.map((value, k) => ({ t: S + k * D, value }));

  test('işlem çıkış zamanına göre; düşüş parçanın başındaki sermayeden; R sadece R\'si olanlardan', () => {
    const first = lib.periodStats(trades, equity, { start: S, end: S + 10 * D - 1 }, 1000);
    expect(first).toMatchObject({
      trades: 2, long: 1, short: 1, wins: 1, losses: 1, profitFactor: 2, noLoss: false,
      avgR: 0.5, totalR: 1, rTrades: 2, startEquity: 1000, endEquity: 995, returnPct: -0.5,
    });
    expect(first.maxDrawdownPct).toBeCloseTo((1030 - 990) / 1030 * 100, 2);

    const second = lib.periodStats(trades, equity, { start: S + 10 * D, end: S + 20 * D - 1 }, 1000);
    expect(second).toMatchObject({ trades: 1, avgR: null, rTrades: 0, profitFactor: null, noLoss: true, startEquity: 995, endEquity: 1015, maxDrawdownPct: 0 });
    expect(second.returnPct).toBeCloseTo((1015 / 995 - 1) * 100, 2);
  });

  test('portföy eğrisi (EXP-036): nokta mumun kapanışından 1 ms sonra damgalı; son mum kendi döneminde', () => {
    const step = 4 * H;
    // Portföy motoru: t'de açılan mumun noktası t + step'te. Dönem [S, S + 3 step - 1] üç mum.
    const curve = [1010, 1020, 990, 1100].map((value, k) => ({ t: S + (k + 1) * step, value }));
    const shifted = lib.portfolioEquity(curve);
    expect(lib.periodStats([], shifted, { start: S, end: S + 3 * step - 1 }, 1000)).toMatchObject({ startEquity: 1000, endEquity: 990 });
    expect(lib.periodStats([], shifted, { start: S + 3 * step, end: S + 4 * step - 1 }, 1000)).toMatchObject({ startEquity: 990, endEquity: 1100 });
    // Kaydırmadan bloğun son mumu dışarıda kalıyordu.
    expect(lib.periodStats([], curve, { start: S, end: S + 3 * step - 1 }, 1000).endEquity).toBe(1020);
    // Test sonu kapanışlarından sonraki sermaye son mumun zamanıyla sona eklenir.
    const closed = lib.portfolioEquity(curve, 1097.5);
    expect(closed.at(-1)).toEqual({ t: S + 4 * step - 1, value: 1097.5 });
    expect(lib.periodStats([], closed, { start: S + 3 * step, end: S + 4 * step - 1 }, 1000).endEquity).toBe(1097.5);
  });

  test('pencereler parça sınırını geçmez; yarıdan kısa son pencere orana girmez; holdout gizliyse yok', () => {
    const curve = [
      ...[0, 1, 2, 3, 4, 5, 6].map((k) => 1000 + k), // pencere 1: yükselir
      ...[7, 8, 9, 10, 11, 12, 13].map((k) => 1006 - (k - 6)), // pencere 2: düşer
      ...[14, 15, 16, 17, 18, 19].map((k) => 999 + (k - 13)), // pencere 3 (6 gün, kısmi): yükselir
      ...[20, 21, 22, 23, 24, 25, 26].map((k) => 1005 + (k - 19)), // doğrulama 1: yükselir
      ...[27, 28].map((k) => 1012 - (k - 26)), // doğrulama 2 (2 gün): düşer ama orana girmez
      ...Array.from({ length: 11 }, () => 900), // holdout
    ].map((value, k) => ({ t: S + k * D, value }));
    const segments = lib.splitRange({ startTime: S, endTime: S + 40 * D - 1, holdoutFrom: '2026-01-30', validationFrom: '2026-01-21' });
    const config = { windowDays: 7, initialCapital: 1000, showHoldout: false };
    const windows = lib.windowTable({ trades: [], equity: curve }, segments, config);
    expect(windows.rows.map((row) => [row.segment, row.partial, row.eligible, row.positive])).toEqual([
      ['development', false, true, true],
      ['development', false, true, false],
      ['development', true, true, true],
      ['validation', false, true, true],
      ['validation', true, false, false],
    ]);
    for (const row of windows.rows) {
      const segment = segments.find((item) => item.id === row.segment)!;
      expect(row.start >= segment.start && row.end <= segment.end).toBe(true);
    }
    expect(windows.bySegment.development).toEqual({ eligible: 3, positive: 2, pct: 66.7 });
    expect(windows.bySegment.validation).toEqual({ eligible: 1, positive: 1, pct: 100 });
    expect(windows.overall).toEqual({ eligible: 4, positive: 3, pct: 75 });
    expect(windows.bySegment.holdout).toBeUndefined();

    const shown = lib.windowTable({ trades: [], equity: curve }, segments, { ...config, showHoldout: true });
    expect(shown.rows.filter((row) => row.segment === 'holdout')).toHaveLength(2);
  });
});

/** 100 gün, her gün üç işlem (iki kazanç, bir kayıp); sermaye her gün artar. */
function syntheticRun(options: { win?: number; loss?: number; holdoutWin?: number; side?: 'long' | 'short'; noR?: boolean } = {}) {
  const win = options.win ?? 10;
  const loss = options.loss ?? -10;
  const trades: Trade[] = [];
  const equity: Array<{ t: number; value: number }> = [];
  let value = 1000;
  for (let day = 0; day < 100; day++) {
    const holdout = day >= 80;
    const dayWin = holdout && options.holdoutWin !== undefined ? options.holdoutWin : win;
    for (const pnl of [dayWin, dayWin, loss]) {
      trades.push({
        side: options.side ?? 'long',
        entryTime: S + day * D + 2 * H,
        exitTime: S + day * D + 10 * H,
        netPnl: pnl,
        rMultiple: options.noR && holdout ? null : pnl / 10,
        reason: pnl > 0 ? 'tp' : 'sl',
      });
      value += pnl;
    }
    equity.push({ t: S + day * D + 12 * H, value });
  }
  return { trades, equity, feeBps: 10, slippageBps: 2 };
}

const PROVENANCE = { commit: 'abc1234def', dirty: false, sha256: 'f'.repeat(64) };

function syntheticConfig(overrides: Row = {}) {
  return lib.buildExperimentConfig({
    strategyCode: 'x = 1', symbol: 'ZECUSDT', start: '2026-01-01', end: '2026-04-10', variants: 1,
    fundingMode: 'fixed', windowDays: 10, ...overrides,
  }, Date.UTC(2026, 4, 1));
}

/** Sentetik raporun kayıttaki kimliği ve verilen önceki satırlara göre geçmişi. */
function syntheticHistory(overrides: Row, entries: Row[]) {
  const run = logLib.runDescriptor({ config: syntheticConfig(overrides), resolvedParams: { a: 1 }, leverage: 1, symbols: ['ZECUSDT'], provenance: PROVENANCE });
  return { run, history: logLib.computeHistory(entries, run) };
}

function syntheticReport(overrides: Row = {}, runOptions: Parameters<typeof syntheticRun>[0] = {}, extraRuns: Row = {}, extra: Row = {}) {
  const config = syntheticConfig(overrides);
  const runs = {
    base: syntheticRun(runOptions),
    cost0: syntheticRun({ ...runOptions, win: 12, loss: -8 }),
    cost15: syntheticRun({ ...runOptions, win: 8, loss: -12, holdoutWin: runOptions.holdoutWin === undefined ? undefined : runOptions.holdoutWin - 2 }),
    cost20: syntheticRun({ ...runOptions, win: 7, loss: -13 }),
    ...extraRuns,
  };
  return lib.buildReport({ config, runs, resolvedParams: { a: 1 }, leverage: 1, symbols: ['ZECUSDT'], provenance: PROVENANCE, generatedAt: Date.UTC(2026, 4, 1), ...extra });
}

const status = (report: Report, id: string) => report.criteria.rows.find((row) => row.id === id)?.status;

describe('kriterler ve holdout', () => {
  test('holdout gizliyken rapor holdout\'tan türeyen hiçbir sayı içermez', () => {
    const report = syntheticReport();
    expect(report.holdoutShown).toBe(false);
    for (const scenario of Object.values(report.scenarios)) {
      expect(Object.keys(scenario.stats).sort()).toEqual(['development', 'inSample', 'validation']);
    }
    const validationEnd = report.segments[1].end;
    expect(report.trades.length).toBe(240);
    expect(report.trades.every((trade) => trade.exitTime <= validationEnd)).toBe(true);
    expect(report.windows.rows.some((row) => row.segment === 'holdout')).toBe(false);
    for (const row of report.criteria.rows.filter((item) => item.id.startsWith('holdout'))) {
      expect(row.value).toBeNull();
      expect(row.status).toBe('hidden');
    }
    expect(report.criteria.verdict).toBe('incomplete');
    // 300 işlemin 60'ı holdout'ta; toplam sayı (300) sızmamalı (doğrulamada da 60 işlem var).
    expect(JSON.stringify(report)).not.toMatch(/"trades":\s*300\b/);
    const markdown = lib.renderMarkdown(report);
    expect(markdown).toContain('| Holdout | gizli | gizli | gizli | gizli | gizli |');
    expect(markdown).toContain('**Holdout gizli.**');
  });

  test('her kriter sağlanınca "İleriye dönük teste hazır"', () => {
    const report = syntheticReport({ showHoldout: true }, {}, {
      neighbor_a_down: { ...syntheticRun(), kind: 'neighbor', param: 'a', baseValue: 1, value: 0.8, label: 'a=0.8' },
    }, syntheticHistory({ showHoldout: true }, []));
    expect(report.criteria.rows.map((row) => [row.id, row.status])).toEqual([
      ['in_sample_trades', 'pass'],
      ['holdout_trades', 'pass'],
      ['holdout_avg_r', 'pass'],
      ['holdout_avg_r_cost15', 'pass'],
      ['holdout_pf', 'pass'],
      ['positive_windows', 'pass'],
      ['holdout_drawdown', 'pass'],
      ['neighbors', 'pass'],
      ['spot_long_only', 'na'],
      ['unseen_holdout', 'pass'],
    ]);
    expect(report.criteria.verdict).toBe('pass');
    expect(report.scenarios.base.stats.holdout).toMatchObject({ trades: 60, avgR: 0.3333, profitFactor: 2 });
    expect(report.scenarios.base.stats.all!.trades).toBe(300);
    expect(lib.renderMarkdown(report)).toContain('İleriye dönük teste hazır');
  });

  test('holdout zararda ise kaldı; maliyet ×1,5 ayrıca ölçülür', () => {
    const report = syntheticReport({ showHoldout: true }, { holdoutWin: 4 });
    expect(status(report, 'holdout_avg_r')).toBe('fail');
    expect(status(report, 'holdout_avg_r_cost15')).toBe('fail');
    expect(status(report, 'holdout_pf')).toBe('fail');
    expect(report.criteria.verdict).toBe('fail');
    expect(report.criteria.verdictLabel).toMatch(/Kriterleri geçmedi: .*Holdout ort\. R/);
  });

  test('20\'den fazla varyant: holdout PF ≥ 1,4 ve toplam işlem ≥ 200', () => {
    const report = syntheticReport({ showHoldout: true, variants: 21 }, { holdoutWin: 6.5 });
    expect(report.criteria.strict).toBe(true);
    expect(report.criteria.rows.find((row) => row.id === 'holdout_pf')).toMatchObject({ threshold: '≥ 1.4', value: 1.3, status: 'fail' });
    expect(report.criteria.rows.find((row) => row.id === 'total_trades')).toMatchObject({ value: 300, status: 'pass' });
    const relaxed = syntheticReport({ showHoldout: true, variants: 20 }, { holdoutWin: 6.5 });
    expect(status(relaxed, 'holdout_pf')).toBe('pass');
    expect(status(relaxed, 'total_trades')).toBeUndefined();
  });

  test('R\'si olmayan işlemler ölçülmedi sayılır; spot\'ta short işlem kaldırır; komşuluk PF ≤ 1 kaldırır', () => {
    const noR = syntheticReport({ showHoldout: true }, { noR: true });
    expect(noR.criteria.rows.find((row) => row.id === 'holdout_avg_r')).toMatchObject({ status: 'not_measured' });
    expect(noR.criteria.verdict).toBe('incomplete');

    const spot = syntheticReport({ market: 'spot', fundingMode: undefined, showHoldout: true }, { side: 'short' });
    expect(spot.criteria.rows.find((row) => row.id === 'spot_long_only')).toMatchObject({ value: 300, status: 'fail' });

    const losing = syntheticReport({}, {}, {
      neighbor_a_up: { ...syntheticRun({ win: 4 }), kind: 'neighbor', param: 'a', baseValue: 1, value: 1.2, label: 'a=1.2' },
    });
    expect(losing.criteria.rows.find((row) => row.id === 'neighbors')).toMatchObject({ value: '0/1', status: 'fail', note: 'PF ≤ 1: a=1.2' });
    expect(losing.criteria.verdictLabel).toMatch(/holdout'a bakmadan/);
  });

  test('markdown deney kaydı şablonunun alanlarını içerir', () => {
    const markdown = lib.renderMarkdown(syntheticReport({ name: 'EXP-099 deneme' }));
    for (const field of ['# Deney raporu: EXP-099 deneme', '**Strateji dosyası ve commit:** satır içi kod @ abc1234', '**Veri bölümü:**',
      '**Denenen varyant sayısı:** 1', '**Maliyet varsayımı:** komisyon 10 bps, kayma 2 bps, fonlama sabit 1 bps / 8 saat',
      '| Dönem | İşlem | Ort. R | PF | Pozitif pencere | En büyük düşüş |', '## Kriterler', '## Pencereler', '## Tuzak kontrol listesi']) {
      expect(markdown).toContain(field);
    }
  });
});

describe('çalıştırma kaydıyla kriterler (F1-5)', () => {
  const neighbor = { neighbor_a_down: { ...syntheticRun(), kind: 'neighbor', param: 'a', baseValue: 1, value: 0.8, label: 'a=0.8' } };
  const view = (run: Row & { experimentKey: string; holdout: Row }, fingerprint: string, at: number) => ({
    kind: logLib.ENTRY_KIND, runId: `r${at}`, at, experimentId: run.experimentId, experimentKey: run.experimentKey,
    strategy: run.strategy, fingerprint, holdout: run.holdout, holdoutShown: true,
  });

  test('kayıt kapalıysa "holdout görülmemiş" ölçülmez; diğer her kriter sağlansa da sonuç eksik', () => {
    const report = syntheticReport({ showHoldout: true }, {}, neighbor);
    expect(report.criteria.rows.find((row) => row.id === 'unseen_holdout')).toMatchObject({ status: 'not_measured', note: 'çalıştırma kaydı kapalı (--no-log)' });
    expect(report.criteria.verdict).toBe('incomplete');
    expect(report.traps.find((item) => item.id === 'reuse')).toMatchObject({ status: 'manual' });
    expect(lib.renderMarkdown(report)).toContain('**Çalıştırma kaydı:** kapalı (--no-log)');
  });

  test('aynı ayarla tekrar bakmak holdout\'u kirletmez; görüldükten sonra ayar değişirse kaldı (gizli raporda da)', () => {
    const { run } = syntheticHistory({ showHoldout: true }, []);
    const same = syntheticReport({ showHoldout: true }, {}, neighbor, syntheticHistory({ showHoldout: true }, [view(run, run.fingerprint, Date.UTC(2026, 3, 20))]));
    expect(same.history!.holdout).toMatchObject({ priorViews: 1, viewNumber: 2, contaminated: false });
    expect(status(same, 'unseen_holdout')).toBe('pass');
    expect(same.criteria.verdict).toBe('pass');
    expect(lib.renderMarkdown(same)).toContain("holdout'a 2. bakış (öncekiler aynı ayarla)");

    // Aynı dosyayla başka deneyin bakışı, bu ayar kayda girdikten sonra: kirletmez ve öyle yazılır.
    const other = { ...run, experimentId: 'EXP-902', experimentKey: 'exp:EXP-902' };
    const registered = { ...view(run, run.fingerprint, Date.UTC(2026, 3, 19)), holdoutShown: false };
    const preRegistered = syntheticReport({ showHoldout: true }, {}, neighbor, syntheticHistory({ showHoldout: true }, [registered, view(other, 'baska-ayar', Date.UTC(2026, 3, 20))]));
    expect(preRegistered.history!.holdout).toMatchObject({ priorViews: 1, viewNumber: 2, contaminated: false, otherSettingsViews: 1 });
    expect(status(preRegistered, 'unseen_holdout')).toBe('pass');
    expect(lib.renderMarkdown(preRegistered)).toContain("holdout'a 2. bakış (1 tanesi başka deneyde, bu ayar kayda girdikten sonra)");
    expect(preRegistered.traps.find((item) => item.id === 'reuse')!.note).toContain('önceki bakışlardan 1 tanesi başka deneyde');

    const firstView = Date.UTC(2026, 3, 20);
    const dirty = syntheticReport({}, {}, neighbor, syntheticHistory({}, [view(run, 'baska-ayar', firstView)]));
    expect(dirty.holdoutShown).toBe(false);
    expect(dirty.history!.holdout).toMatchObject({ priorViews: 1, viewNumber: null, contaminated: true, changedViews: 1 });
    expect(dirty.criteria.rows.find((row) => row.id === 'unseen_holdout')).toMatchObject({ status: 'fail', value: '1 önceki bakış' });
    expect(dirty.criteria.verdict).toBe('fail');
    expect(dirty.criteria.verdictLabel).toMatch(/Holdout görülmemiş/);
    const trap = dirty.traps.find((item) => item.id === 'reuse')!;
    expect(trap.status).toBe('warn');
    expect(trap.note).toMatch(/KİRLİ.*2026-04-20/);
    expect(lib.renderMarkdown(dirty)).toContain('holdout **kirli** (2026-04-20 tarihinde bakıldı, sonra ayar değişti)');
    // Önceki bakışın sonucu bu rapora taşınmaz: holdout satırları hâlâ gizli.
    expect(Object.keys(dirty.scenarios.base.stats).sort()).toEqual(['development', 'inSample', 'validation']);
  });

  test('kayıttaki farklı ayar sayısı beyandan büyükse sıkı eşikler uygulanır', () => {
    const { run } = syntheticHistory({ showHoldout: true }, []);
    const earlier = Array.from({ length: 20 }, (_, k) => ({ ...view(run, `ayar-${k}`, Date.UTC(2026, 3, 1) + k * D), holdoutShown: false }));
    const report = syntheticReport({ showHoldout: true }, { holdoutWin: 6.5 }, neighbor, syntheticHistory({ showHoldout: true }, earlier));
    expect(report.history!.variants).toEqual({ declared: 1, observed: 21, effective: 21 });
    expect(report.criteria.strict).toBe(true);
    expect(report.settings).toMatchObject({ variants: 1, variantsObserved: 21, variantsEffective: 21, strict: true });
    expect(report.criteria.rows.find((row) => row.id === 'holdout_pf')).toMatchObject({ threshold: '≥ 1.4', status: 'fail' });
    expect(report.criteria.rows.find((row) => row.id === 'total_trades')).toBeDefined();
    expect(report.traps.find((item) => item.id === 'reuse')).toMatchObject({ status: 'warn' });
    expect(lib.renderMarkdown(report)).toContain('**Denenen varyant sayısı:** 1; kayıtta bu deney için 21 farklı ayar var, eşiklerde 21 kullanıldı');
    // Gizli bakışlar (holdoutShown: false) bakış sayılmaz.
    expect(report.history!.holdout.priorViews).toBe(0);
  });

  test('kayıt satırı: holdout gizliyse holdout sonucu yok; gösterildiyse kaçıncı bakış olduğu yazılır', () => {
    const hidden = syntheticReport({ name: 'EXP-099 deneme' }, {}, {}, syntheticHistory({ name: 'EXP-099 deneme' }, []));
    const entry = logLib.buildEntry(hidden, { reportPath: 'data/experiments/x.md' });
    expect(entry).toMatchObject({ experimentId: 'EXP-099', experimentKey: 'exp:EXP-099', holdoutShown: false, holdoutViewNumber: null, holdoutContaminated: false, report: 'data/experiments/x.md' });
    expect(Object.keys(entry.results)).toEqual(['development', 'validation']);
    expect(entry.results.development).toMatchObject({ trades: 180 });
    // 300 işlemin 60'ı holdout'ta; toplam sayı kayda sızmamalı (doğrulamada da 60 işlem var).
    expect(JSON.stringify(entry)).not.toMatch(/"trades":\s*300\b/);
    expect(entry.results.holdout).toBeUndefined();

    const shown = syntheticReport({ name: 'EXP-099 deneme', showHoldout: true }, {}, {}, syntheticHistory({ name: 'EXP-099 deneme', showHoldout: true }, []));
    const shownEntry = logLib.buildEntry(shown);
    expect(shownEntry).toMatchObject({ holdoutShown: true, holdoutViewNumber: 1 });
    expect(shownEntry.results.holdout).toMatchObject({ trades: 60, avgR: 0.3333, profitFactor: 2 });
    expect(() => logLib.buildEntry(syntheticReport())).toThrow(/çalıştırma kimliği/);
  });
});

// ── 2. Gerçek worker ile uçtan uca ────────────────────────────

const FIXTURES = path.join(process.cwd(), 'tests', 'fixtures', 'candles');
const ZEC = JSON.parse(readFileSync(path.join(FIXTURES, 'ZECUSDT_1h_1200.json'), 'utf8')) as Candle[];
// İkinci sembol: TRX fiyatları ZEC'in zaman çizelgesinde.
const TRX = (JSON.parse(readFileSync(path.join(FIXTURES, 'TRXUSDT_1h_1200.json'), 'utf8')) as Candle[])
  .map((candle, index) => ({ ...candle, t: ZEC[index].t }));
const DATA: Record<string, Candle[]> = { ZECUSDT: ZEC, TRXUSDT: TRX };

/**
 * Her `every` saatte bir, sırayla long/short; SL ve TP yüzde. Giriş zamanı pencereden bağımsız.
 * Strateji 100 mumdan uzun pencere görürse işlem açmaz: raporun paper penceresini
 * (max_history_bars) çekirdeğe verdiğini doğrular.
 */
const ROTATE = `
def initialize():
    return {'every': 10, 'sl': 2.0, 'tp': 3.0}


def on_candle(candle, portfolio, config):
    bar = int(candle.time // 3600000)
    every = int(config.get('every', 10))
    if len(indicators.candles()) > 100 or portfolio.has_position or bar % every != 0:
        hold()
        return
    set_sl(pct=float(config.get('sl', 2.0)))
    set_tp(pct=float(config.get('tp', 3.0)))
    if (bar // every) % 2 == 0:
        buy()
    else:
        sell()
`;
const LEVERED = ROTATE.replace("{'every': 10, 'sl': 2.0, 'tp': 3.0}", "{'every': 10, 'sl': 2.0, 'tp': 3.0, 'leverage': 3}");

const NOW = Date.UTC(2026, 3, 27);
const INPUT = {
  strategyCode: ROTATE, symbol: 'ZECUSDT', interval: '1h', start: '2026-03-13', end: '2026-04-25',
  variants: 3, fundingMode: 'fixed', historyBars: 100, windowDays: 7, positionSizing: 'risk', riskPerTradePct: 1,
};

const fetchCandles = async (symbol: string, _interval: string, options: { startTime: number; limit: number }) =>
  DATA[symbol].filter((candle) => candle.t >= options.startTime).slice(0, options.limit);
const quietWorker = (options: Row) => paper.startWorker({ ...options, onStderr: () => undefined });
const deps = (extra: Row = {}) => ({ fetchCandles, startWorker: quietWorker, provenance: { commit: 'test', dirty: false, sha256: null }, now: NOW, ...extra });
const FUNDING = (start: number, end: number) => {
  const rows: Array<[number, number]> = [];
  for (let t = Math.ceil(start / (8 * H)) * 8 * H; t <= end; t += 8 * H) rows.push([t, 0.0001]);
  return rows;
};

let worker: PythonWorker;
beforeAll(() => {
  worker = startPythonWorker({ timeoutMs: 120_000 });
});
afterAll(() => {
  worker?.close();
});

const pick = (trade: Trade) => [trade.side, trade.entryTime, trade.exitTime, trade.netPnl, trade.rMultiple, trade.reason];

describe('uçtan uca (gerçek worker)', () => {
  test('tek sembol: rapordaki işlemler doğrudan worker backtest\'i ile aynı; maliyetler sırayla kötüleşir; komşuluk çalışır', async () => {
    const config = lib.buildExperimentConfig({ ...INPUT, showHoldout: true, neighbors: ['every', 'sl'] }, NOW);
    const report = await lib.runExperiment(config, deps());

    await worker.request('load_code', { instance: 'direct_single', source_code: ROTATE, params: config.params });
    const warmup = config.startTime - 100 * H;
    const direct = await worker.request<{ trades: Trade[]; summary: { finalCapital: number } }>('backtest', {
      instance: 'direct_single',
      candles: ZEC.filter((candle) => candle.t >= warmup && candle.t <= config.endTime),
      initial_capital: 1000, fee_bps: 10, slippage_bps: 2, params: config.params,
      start_time: config.startTime, max_history_bars: 100,
    });
    expect(direct.trades.length).toBeGreaterThan(40);
    expect(report.trades.map(pick)).toEqual(direct.trades.map(pick));
    const stats = report.scenarios.base.stats;
    expect(stats.all!.trades).toBe(direct.trades.length);
    expect(stats.all!.endEquity).toBeCloseTo(direct.summary.finalCapital, 2);
    expect(stats.development!.trades + stats.validation!.trades + stats.holdout!.trades).toBe(direct.trades.length);
    expect(stats.inSample!.trades).toBe(stats.development!.trades + stats.validation!.trades);

    const inSampleR = ['cost0', 'base', 'cost15', 'cost20'].map((id) => report.scenarios[id].stats.inSample!.avgR!);
    expect(inSampleR[0]).toBeGreaterThan(inSampleR[1]);
    expect(inSampleR[1]).toBeGreaterThan(inSampleR[2]);
    expect(inSampleR[2]).toBeGreaterThan(inSampleR[3]);
    expect(report.scenarios.cost15).toMatchObject({ feeBps: 15, slippageBps: 3 });

    expect(report.neighbors.map((row) => row.label).sort()).toEqual(['every=12', 'every=8', 'sl=1.6', 'sl=2.4']);
    const byLabel = Object.fromEntries(report.neighbors.map((row) => [row.label, row.stats]));
    expect(byLabel['every=8'].trades).not.toBe(stats.inSample!.trades);
    expect(byLabel['every=12'].trades).toBeLessThan(byLabel['every=8'].trades);
    expect(report.criteria.rows.find((row) => row.id === 'neighbors')!.status).not.toBe('not_measured');
  }, 120_000);

  test('holdout gizliyken ilerleme satırları da holdout işlemlerini saymaz; dolum modeli çekirdeğe gider', async () => {
    const lines: string[] = [];
    const config = lib.buildExperimentConfig({ ...INPUT, fillModel: 'close_next_open' }, NOW);
    const report = await lib.runExperiment(config, deps({ log: (line: string) => lines.push(line) }));
    const visible = report.trades.length;
    const baseLine = lines.find((line) => line.includes('Maliyet ×1 ('))!;
    expect(baseLine).toContain(`(${visible} işlem, holdout hariç)`);
    expect(report.scenarios.base.stats.holdout).toBeUndefined();
    expect(report.trades.every((trade) => trade.exitTime <= report.segments[1].end)).toBe(true);
    expect(report.execution).toMatchObject({ fill_model: 'close_next_open', max_history_bars: 100 });
  }, 120_000);

  test('geçmiş fonlama işlemlere yansır; vadeli kontratı olmayan sembol tek sembolde hata', async () => {
    const config = lib.buildExperimentConfig({ ...INPUT, fundingMode: 'historical' }, NOW);
    const calls: Array<[string, number, number]> = [];
    const report = await lib.runExperiment(config, deps({
      fetchFunding: async (symbol: string, start: number, end: number) => {
        calls.push([symbol, start, end]);
        return FUNDING(start, end);
      },
    }));
    expect(calls).toEqual([['ZECUSDT', config.startTime - 100 * H, config.endTime]]);
    expect(report.trades.some((trade) => (trade.fundingFee ?? 0) !== 0)).toBe(true);
    expect(report.scenarios.base.stats.inSample!.fundingFees).not.toBe(0);

    await expect(lib.runExperiment(config, deps({
      fetchFunding: async () => { throw new Error('HTTP 400: {"code":-1121,"msg":"Invalid symbol."}'); },
    }))).rejects.toThrow(/vadeli kontrat yok/);
  }, 120_000);

  test('stratejinin kendi kaldıracı da protokole tabi', async () => {
    const config = lib.buildExperimentConfig({ ...INPUT, strategyCode: LEVERED }, NOW);
    await expect(lib.runExperiment(config, deps())).rejects.toThrow(/3x.*--margin=isolated/);
  }, 60_000);

  test('çok sembol: rapor doğrudan portfolio_backtest ile aynı; fonlaması olmayan sembol atlanır ve listelenir', async () => {
    const input = { ...INPUT, symbol: undefined, symbols: ['ZECUSDT', 'TRXUSDT'], maxPositions: 2, showHoldout: true };
    const config = lib.buildExperimentConfig(input, NOW);
    const report = await lib.runExperiment(config, deps());
    expect(report.symbols).toEqual(['ZECUSDT', 'TRXUSDT']);

    const warmup = config.startTime - 100 * H;
    const slice = (candles: Candle[]) => candles.filter((candle) => candle.t >= warmup && candle.t <= config.endTime);
    const direct = await worker.request<{ closed: Trade[] }>('portfolio_backtest', {
      strategy_code: ROTATE, params: config.params,
      datasets: { 'ZECUSDT|1h': slice(ZEC), 'TRXUSDT|1h': slice(TRX) },
      initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: 2, leverage: 1,
      score_mode: 'target_distance', entry_intervals: ['1h'], confirm_intervals: [], confirm_bars: 3,
      max_history_bars: 100, start_time: config.startTime, require_full_window: true,
    });
    expect(direct.closed.length).toBeGreaterThan(40);
    expect(new Set(direct.closed.map((trade) => trade.symbol))).toEqual(new Set(['ZECUSDT', 'TRXUSDT']));
    expect(report.trades.map((trade) => [trade.symbol, ...pick(trade)])).toEqual(direct.closed.map((trade) => [trade.symbol, ...pick(trade)]));
    // Blok sonu sermayesi (EXP-036): son mum ve test sonu kapanışları dönemin içinde; sermaye = başlangıç +
    // işlemlerin net toplamı.
    const all = report.scenarios.base.stats.all as Stats;
    const net = report.trades.reduce((sum, trade) => sum + Number(trade.netPnl), 0);
    expect(report.trades.some((trade) => trade.reason === 'end_of_test')).toBe(true);
    expect(all.endEquity).toBeCloseTo(1000 + net, 1);

    const historical = lib.buildExperimentConfig({ ...input, fundingMode: 'historical' }, NOW);
    const skipped = await lib.runExperiment(historical, deps({
      fetchFunding: async (symbol: string, start: number, end: number) => {
        if (symbol === 'TRXUSDT') throw new Error('HTTP 400: {"code":-1121,"msg":"Invalid symbol."}');
        return FUNDING(start, end);
      },
    }));
    expect(skipped.symbols).toEqual(['ZECUSDT']);
    expect(skipped.skippedSymbols).toEqual([{ symbol: 'TRXUSDT', reason: 'vadeli kontrat yok' }]);
    expect(skipped.trades.every((trade) => trade.symbol === 'ZECUSDT')).toBe(true);
    expect(skipped.traps.find((item) => item.id === 'skipped_symbols')).toMatchObject({ status: 'warn' });
  }, 180_000);

  test('düşüş ölçeği (EXP-040): ayar çekirdeğe gider; rapor doğrudan portfolio_backtest ile aynı ve ölçeksizden farklı', async () => {
    const input = { ...INPUT, symbol: undefined, symbols: ['ZECUSDT', 'TRXUSDT'], maxPositions: 2, showHoldout: true, drawdownStepPct: 1, drawdownCutPct: 30 };
    const config = lib.buildExperimentConfig(input, NOW);
    const report = await lib.runExperiment(config, deps());
    const warmup = config.startTime - 100 * H;
    const slice = (candles: Candle[]) => candles.filter((candle) => candle.t >= warmup && candle.t <= config.endTime);
    const request = {
      strategy_code: ROTATE, params: config.params,
      datasets: { 'ZECUSDT|1h': slice(ZEC), 'TRXUSDT|1h': slice(TRX) },
      initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: 2, leverage: 1,
      score_mode: 'target_distance', entry_intervals: ['1h'], confirm_intervals: [], confirm_bars: 3,
      max_history_bars: 100, start_time: config.startTime, require_full_window: true,
    };
    const direct = await worker.request<{ closed: Trade[] }>('portfolio_backtest', { ...request, drawdown_step_pct: 1, drawdown_cut_pct: 30 });
    const plain = await worker.request<{ closed: Trade[] }>('portfolio_backtest', request);
    expect(report.trades.map((trade) => [trade.symbol, ...pick(trade)])).toEqual(direct.closed.map((trade) => [trade.symbol, ...pick(trade)]));
    expect(direct.closed.map((trade) => trade.netPnl)).not.toEqual(plain.closed.map((trade) => trade.netPnl));
    expect(lib.renderMarkdown(report)).toContain('zirveden her %1 düşüşte risk 30 puan azalır');
  }, 180_000);

  test('yön sınırı (EXP-041): ayar çekirdeğe gider; rapor doğrudan portfolio_backtest ile aynı', async () => {
    const input = { ...INPUT, symbol: undefined, symbols: ['ZECUSDT', 'TRXUSDT'], maxPositions: 2, showHoldout: true, maxSidePositions: 1 };
    const config = lib.buildExperimentConfig(input, NOW);
    const report = await lib.runExperiment(config, deps());
    const warmup = config.startTime - 100 * H;
    const slice = (candles: Candle[]) => candles.filter((candle) => candle.t >= warmup && candle.t <= config.endTime);
    const direct = await worker.request<{ closed: Trade[]; counters: Record<string, number> }>('portfolio_backtest', {
      strategy_code: ROTATE, params: config.params,
      datasets: { 'ZECUSDT|1h': slice(ZEC), 'TRXUSDT|1h': slice(TRX) },
      initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: 2, leverage: 1,
      score_mode: 'target_distance', entry_intervals: ['1h'], confirm_intervals: [], confirm_bars: 3,
      max_history_bars: 100, start_time: config.startTime, require_full_window: true, max_side_positions: 1,
    });
    expect(direct.counters.side_capped).toBeGreaterThan(0);
    expect(report.trades.map((trade) => [trade.symbol, ...pick(trade)])).toEqual(direct.closed.map((trade) => [trade.symbol, ...pick(trade)]));
    expect(lib.renderMarkdown(report)).toContain('en fazla 2 pozisyon (aynı yönde en fazla 1)');
  }, 180_000);

  test('piyasa endeksi (EXP-046): mumlara `mkt` eklenir; rapor doğrudan portfolio_backtest ile aynı; endeks yoksa işlem yok', async () => {
    const input = {
      ...INPUT, strategyCode: undefined, strategyFile: 'xs_momentum.py', params: { lookback_days: 1, atr_days: 1 },
      symbol: undefined, symbols: ['ZECUSDT', 'TRXUSDT'], maxPositions: 2, maxSidePositions: 1, scoreMode: 'quality', showHoldout: true,
      marketIndex: true,
    };
    const config = lib.buildExperimentConfig(input, NOW);
    const report = await lib.runExperiment(config, deps());
    const warmup = config.startTime - 100 * H;
    const slice = (candles: Candle[]) => candles.filter((candle) => candle.t >= warmup && candle.t <= config.endTime).map((candle) => ({ ...candle }));
    const datasets = { 'ZECUSDT|1h': slice(ZEC), 'TRXUSDT|1h': slice(TRX) };
    lib.attachMarketIndex(datasets as unknown as Record<string, Row[]>, ['ZECUSDT', 'TRXUSDT']);
    const direct = await worker.request<{ closed: Trade[] }>('portfolio_backtest', {
      strategy_file: 'xs_momentum.py', params: config.params, datasets,
      initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: 2, leverage: 1,
      score_mode: 'quality', entry_intervals: ['1h'], confirm_intervals: [], confirm_bars: 3,
      max_history_bars: 100, start_time: config.startTime, require_full_window: true, max_side_positions: 1,
    });
    expect(report.trades.length).toBeGreaterThan(5);
    expect(report.trades.map((trade) => [trade.symbol, ...pick(trade)])).toEqual(direct.closed.map((trade) => [trade.symbol, ...pick(trade)]));
    // İki sembolde endekse göre getiriler zıt işaretli: her pazartesi biri long, biri short.
    const byEntry = new Map<number, string[]>();
    for (const trade of report.trades) byEntry.set(trade.entryTime, [...(byEntry.get(trade.entryTime) ?? []), trade.side].sort());
    expect([...byEntry.values()].every((sides) => sides.join() === 'long,short')).toBe(true);
    expect(report.settings.marketIndex).toBe(true);
    expect(lib.renderMarkdown(report)).toContain('piyasa endeksi `mkt`');
    const without = await lib.runExperiment(lib.buildExperimentConfig({ ...input, marketIndex: false }, NOW), deps());
    expect(without.trades).toEqual([]);
  }, 180_000);

  test('fonlama sinyali (EXP-047): geçmiş fonlama ve `mfr` mumlara eklenir; rapor doğrudan portfolio_backtest ile aynı', async () => {
    const input = {
      ...INPUT, strategyCode: undefined, strategyFile: 'xs_momentum.py', params: { signal: 'funding', funding_days: 1, atr_days: 1 },
      symbol: undefined, symbols: ['ZECUSDT', 'TRXUSDT'], maxPositions: 2, maxSidePositions: 1, scoreMode: 'quality', showHoldout: true,
      marketIndex: true, fundingMode: 'historical',
    };
    // ZEC'in fonlaması günden güne değişiyor, TRX'inki sabit: haftadan haftaya yön değişir.
    const rates = (symbol: string, start: number, end: number) => FUNDING(start, end)
      .map(([t]) => [t, symbol === 'ZECUSDT' ? 0.0001 * Math.sin(t / (5 * 24 * H)) * 3 : 0.0001] as [number, number]);
    const fetchFunding = async (symbol: string, start: number, end: number) => rates(symbol, start, end);
    const config = lib.buildExperimentConfig(input, NOW);
    const report = await lib.runExperiment(config, deps({ fetchFunding }));
    const warmup = config.startTime - 100 * H;
    const slice = (candles: Candle[]) => candles.filter((candle) => candle.t >= warmup && candle.t <= config.endTime).map((candle) => ({ ...candle }));
    const datasets = { 'ZECUSDT|1h': slice(ZEC), 'TRXUSDT|1h': slice(TRX) };
    const funding = { ZECUSDT: rates('ZECUSDT', warmup, config.endTime), TRXUSDT: rates('TRXUSDT', warmup, config.endTime) };
    lib.attachFunding(datasets, funding);
    lib.attachMarketIndex(datasets as unknown as Record<string, Row[]>, ['ZECUSDT', 'TRXUSDT']);
    const direct = await worker.request<{ closed: Trade[] }>('portfolio_backtest', {
      strategy_file: 'xs_momentum.py', params: config.params, datasets, funding_rates: funding,
      initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: 2, leverage: 1,
      score_mode: 'quality', entry_intervals: ['1h'], confirm_intervals: [], confirm_bars: 3,
      max_history_bars: 100, start_time: config.startTime, require_full_window: true, max_side_positions: 1,
    });
    expect(report.trades.length).toBeGreaterThan(3);
    expect(report.trades.map((trade) => [trade.symbol, ...pick(trade)])).toEqual(direct.closed.map((trade) => [trade.symbol, ...pick(trade)]));
    expect(new Set(report.trades.map((trade) => `${trade.symbol} ${trade.side}`)).size).toBeGreaterThan(2);
  }, 180_000);

  test('veri boşluğu: sembol boşlukta listeden çıkar, açık pozisyon boşluktan önce kapanır; rapor doğrudan portfolio_backtest ile aynı', async () => {
    const input = { ...INPUT, symbol: undefined, symbols: ['ZECUSDT', 'TRXUSDT'], maxPositions: 2, showHoldout: true, maxGapHours: 24 };
    const config = lib.buildExperimentConfig(input, NOW);
    const gapFrom = config.startTime + 15 * D + 5 * H;
    const gapTo = gapFrom + 31 * H;
    const holed = TRX.filter((candle) => candle.t <= gapFrom || candle.t >= gapTo);
    const gapped = async (symbol: string, _interval: string, options: { startTime: number; limit: number }) =>
      (symbol === 'TRXUSDT' ? holed : DATA[symbol]).filter((candle) => candle.t >= options.startTime).slice(0, options.limit);
    const lines: string[] = [];
    const report = await lib.runExperiment(config, deps({ fetchCandles: gapped, log: (line: string) => lines.push(line) }));
    expect(report.dataGaps).toEqual([{ symbol: 'TRXUSDT', interval: '1h', side: 'after', from: gapFrom, to: gapTo, hours: 31, dropped: holed.filter((candle) => candle.t >= gapTo && candle.t <= config.endTime).length }]);
    expect(lines.some((line) => line.startsWith('Veri boşluğu: TRXUSDT 1h'))).toBe(true);
    expect(report.traps.find((item) => item.id === 'data_gaps')).toMatchObject({ status: 'warn' });
    expect(report.traps.find((item) => item.id === 'data_gaps')!.note).toContain('sonrası atıldı');
    const trx = report.trades.filter((trade) => trade.symbol === 'TRXUSDT');
    expect(trx.length).toBeGreaterThan(5);
    expect(Math.max(...trx.map((trade) => trade.exitTime))).toBeLessThanOrEqual(gapFrom);
    expect(report.trades.some((trade) => trade.symbol === 'ZECUSDT' && trade.exitTime > gapTo)).toBe(true);

    const warmup = config.startTime - 100 * H;
    const slice = (candles: Candle[], end: number) => candles.filter((candle) => candle.t >= warmup && candle.t <= end);
    const direct = await worker.request<{ closed: Trade[] }>('portfolio_backtest', {
      strategy_code: ROTATE, params: config.params,
      datasets: { 'ZECUSDT|1h': slice(ZEC, config.endTime), 'TRXUSDT|1h': slice(TRX, gapFrom) },
      initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: 2, leverage: 1,
      score_mode: 'target_distance', entry_intervals: ['1h'], confirm_intervals: [], confirm_bars: 3,
      max_history_bars: 100, start_time: config.startTime, require_full_window: true,
    });
    expect(report.trades.map((trade) => [trade.symbol, ...pick(trade)])).toEqual(direct.closed.map((trade) => [trade.symbol, ...pick(trade)]));

    // Sınır verilmezse aynı veri kesilmez: boşluğun sonrasında TRX işlemi var.
    const open = await lib.runExperiment(lib.buildExperimentConfig({ ...input, maxGapHours: undefined }, NOW), deps({ fetchCandles: gapped }));
    expect(open.dataGaps).toEqual([]);
    expect(open.trades.some((trade) => trade.symbol === 'TRXUSDT' && trade.entryTime > gapTo)).toBe(true);
  }, 180_000);

  test('yeni listelenen sembol (EXP-026): vadeli mumlar istenir, kısa pencereyle strateji ilk mumdan çalışır', async () => {
    const input = {
      strategyFile: 'listing_short.py', symbols: ['ZECUSDT', 'TRXUSDT'], entryIntervals: ['1h'], maxPositions: 2,
      start: '2026-03-13', end: '2026-04-25', variants: 1, fundingMode: 'fixed', historyBars: 100, windowDays: 7,
      showHoldout: true, priceSource: 'futures', allowShortWindow: true,
    };
    const config = lib.buildExperimentConfig(input, NOW);
    const listed = config.startTime + 5 * D + 7 * H;
    const markets = new Set<unknown>();
    const fresh = async (symbol: string, _interval: string, options: { startTime: number; limit: number; market?: string }) => {
      markets.add(options.market);
      return DATA[symbol].filter((candle) => candle.t >= options.startTime && (symbol !== 'TRXUSDT' || candle.t >= listed)).slice(0, options.limit);
    };
    const report = await lib.runExperiment(config, deps({ fetchCandles: fresh }));
    expect([...markets]).toEqual(['futures']);
    // Sadece yeni sembolde giriş: listeleme mumundan sonraki açılışta short. ZEC'in verisi pencereden önce başlıyor.
    expect(report.trades.map((trade) => [trade.symbol, trade.side, trade.entryTime])).toEqual([['TRXUSDT', 'short', listed + H]]);
    expect(report.traps.find((item) => item.id === 'repaint')!.note).toContain('--allow-short-window');
    expect(lib.renderMarkdown(report)).toContain('fiyat vadeli mumlarından');

    // Pencere kuralı açıkken aynı veride yeni sembol ilk 100 mumda beklenir: giriş yok.
    const strict = await lib.runExperiment(lib.buildExperimentConfig({ ...input, allowShortWindow: false }, NOW), deps({ fetchCandles: fresh }));
    expect(strict.trades).toEqual([]);
    expect(strict.traps.find((item) => item.id === 'repaint')!.note).not.toContain('--allow-short-window');
  }, 180_000);

  test('spot bacağı (EXP-027): vadeli ve spot mumları ayrı istenir; rapor doğrudan portfolio_backtest ile aynı', async () => {
    const input = {
      strategyFile: 'funding_carry.py', symbols: ['ZECUSDT', 'TRXUSDT'], entryIntervals: ['1h'], maxPositions: 2,
      start: '2026-03-13', end: '2026-04-25', variants: 1, fundingMode: 'historical', historyBars: 100, windowDays: 7,
      showHoldout: true, priceSource: 'futures', hedge: 'spot', marginMode: 'isolated', leverage: 1,
    };
    const config = lib.buildExperimentConfig(input, NOW);
    // Spot fiyatı vadeliden %0,1 aşağıda; ZEC'in fonlaması günde bir kez yüksek.
    const spotOf = (candle: Candle) => ({ ...candle, o: candle.o * 0.999, h: candle.h * 0.999, l: candle.l * 0.999, c: candle.c * 0.999 });
    const markets = new Set<unknown>();
    const twoMarkets = async (symbol: string, _interval: string, options: { startTime: number; limit: number; market?: string }) => {
      markets.add(options.market);
      const rows = DATA[symbol].filter((candle) => candle.t >= options.startTime).slice(0, options.limit);
      return options.market === 'spot' ? rows.map(spotOf) : rows;
    };
    const rates = (symbol: string, start: number, end: number) => FUNDING(start, end)
      .map(([t]) => [t, symbol === 'ZECUSDT' && (t / (8 * H)) % 3 === 0 ? 0.003 : 0.0001] as [number, number]);
    const fetchFunding = async (symbol: string, start: number, end: number) => rates(symbol, start, end);
    const report = await lib.runExperiment(config, deps({ fetchCandles: twoMarkets, fetchFunding }));
    expect([...markets].sort()).toEqual(['futures', 'spot']);
    expect(report.settings.hedge).toBe('spot');
    expect(report.trades.length).toBeGreaterThan(5);
    expect(report.trades.every((trade) => trade.side === 'short' && trade.hedge)).toBe(true);
    expect(report.traps.find((item) => item.id === 'hedge')).toMatchObject({ status: 'manual' });
    const markdown = lib.renderMarkdown(report);
    expect(markdown).toContain('spot long');
    expect(markdown).toContain('iki bacakta da');

    const warmup = config.startTime - 100 * H;
    const slice = (candles: Candle[]) => candles.filter((candle) => candle.t >= warmup && candle.t <= config.endTime);
    const datasets = { 'ZECUSDT|1h': slice(ZEC).map((candle) => ({ ...candle })), 'TRXUSDT|1h': slice(TRX).map((candle) => ({ ...candle })) };
    const funding = { ZECUSDT: rates('ZECUSDT', warmup, config.endTime), TRXUSDT: rates('TRXUSDT', warmup, config.endTime) };
    lib.attachFunding(datasets, funding);
    const direct = await worker.request<{ closed: Trade[] }>('portfolio_backtest', {
      strategy_file: 'funding_carry.py', params: config.params, datasets, funding_rates: funding,
      hedge: 'spot', hedge_datasets: { 'ZECUSDT|1h': slice(ZEC).map(spotOf), 'TRXUSDT|1h': slice(TRX).map(spotOf) },
      initial_capital: 1000, fee_bps: 10, slippage_bps: 2, max_positions: 2, leverage: 1,
      score_mode: 'target_distance', entry_intervals: ['1h'], confirm_intervals: [], confirm_bars: 3,
      max_history_bars: 100, start_time: config.startTime, require_full_window: true,
    });
    expect(report.trades.map((trade) => [trade.symbol, ...pick(trade)])).toEqual(direct.closed.map((trade) => [trade.symbol, ...pick(trade)]));

    // Spot mumu olmayan sembol atlanır.
    const noSpot = async (symbol: string, interval: string, options: { startTime: number; limit: number; market?: string }) =>
      (options.market === 'spot' && symbol === 'TRXUSDT' ? [] : twoMarkets(symbol, interval, options));
    const partial = await lib.runExperiment(config, deps({ fetchCandles: noSpot, fetchFunding }));
    expect(partial.symbols).toEqual(['ZECUSDT']);
    expect(partial.skippedSymbols).toEqual([{ symbol: 'TRXUSDT', reason: '1h spot mum yok' }]);

    // Borsada olmayan sembol (Binance -1121) atlanır, vadelide de spot'ta da; başka hata raporu durdurur.
    const invalid = new Error('HTTP 400: {"code":-1121,"msg":"Invalid symbol."}');
    const noFutures = async (symbol: string, interval: string, options: { startTime: number; limit: number; market?: string }) => {
      if (options.market === 'futures' && symbol === 'TRXUSDT') throw invalid;
      return twoMarkets(symbol, interval, options);
    };
    const missing = await lib.runExperiment(config, deps({ fetchCandles: noFutures, fetchFunding }));
    expect(missing.symbols).toEqual(['ZECUSDT']);
    expect(missing.skippedSymbols).toEqual([{ symbol: 'TRXUSDT', reason: '1h borsada yok (Invalid symbol)' }]);
    expect(missing.trades.map((trade) => [trade.symbol, ...pick(trade)])).toEqual(partial.trades.map((trade) => [trade.symbol, ...pick(trade)]));
    const noSpotSymbol = async (symbol: string, interval: string, options: { startTime: number; limit: number; market?: string }) => {
      if (options.market === 'spot' && symbol === 'TRXUSDT') throw invalid;
      return twoMarkets(symbol, interval, options);
    };
    const spotMissing = await lib.runExperiment(config, deps({ fetchCandles: noSpotSymbol, fetchFunding }));
    expect(spotMissing.skippedSymbols).toEqual([{ symbol: 'TRXUSDT', reason: '1h spot borsada yok (Invalid symbol)' }]);
    const serverError = async (symbol: string, interval: string, options: { startTime: number; limit: number; market?: string }) => {
      if (symbol === 'TRXUSDT') throw new Error('HTTP 500: {"code":-1000,"msg":"Unknown error."}');
      return twoMarkets(symbol, interval, options);
    };
    await expect(lib.runExperiment(config, deps({ fetchCandles: serverError, fetchFunding }))).rejects.toThrow('HTTP 500');
  }, 240_000);

  test('strateji kökeni: kodun sha256\'sı ve git commit\'i', async () => {
    const config = lib.buildExperimentConfig({ ...INPUT, start: '2026-04-10' }, NOW);
    const report = await lib.runExperiment(config, { fetchCandles, startWorker: quietWorker, now: NOW });
    expect(report.strategy.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(report.strategy.commit).toMatch(/^[0-9a-f]{40}$/);
  }, 60_000);

  test('çalıştırma kaydı: bakış sayılır; görüldükten sonra ayar değişirse holdout kirli; maliyet değişikliği varyant değil', async () => {
    const input = { ...INPUT, name: 'EXP-900 kayıt testi', start: '2026-03-27' };
    const lines: string[] = [];
    const first = await lib.runExperiment(lib.buildExperimentConfig({ ...input, showHoldout: true }, NOW), deps({ logEntries: [], log: (line: string) => lines.push(line) }));
    expect(first.history!.holdout).toMatchObject({ priorViews: 0, viewNumber: 1, contaminated: false });
    // Holdout gösterilecek olsa da ilerleme satırı holdout işlemlerini saymaz (kayda yazılmadan önce).
    expect(lines.find((line) => line.includes('Maliyet ×1 ('))).toContain(`(${first.scenarios.base.stats.inSample!.trades} işlem, holdout hariç)`);
    expect(first.scenarios.base.stats.holdout!.trades).toBeGreaterThan(0);
    expect(status(first, 'unseen_holdout')).toBe('pass');
    const firstEntry = logLib.buildEntry(first, { reportPath: 'data/experiments/a.md' });
    expect(firstEntry.results.holdout).toMatchObject({ trades: first.scenarios.base.stats.holdout!.trades });

    const tuned = await lib.runExperiment(lib.buildExperimentConfig({ ...input, params: { every: 12 } }, NOW), deps({ logEntries: [firstEntry] }));
    expect(tuned.history!.holdout).toMatchObject({ priorViews: 1, viewNumber: null, contaminated: true });
    expect(status(tuned, 'unseen_holdout')).toBe('fail');
    expect(tuned.criteria.verdict).toBe('fail');
    const tunedEntry = logLib.buildEntry(tuned);
    expect(tunedEntry).toMatchObject({ holdoutShown: false, holdoutContaminated: true });
    expect(tunedEntry.results.holdout).toBeUndefined();

    const again = await lib.runExperiment(lib.buildExperimentConfig({ ...input, showHoldout: true, feeBps: 15 }, NOW), deps({ logEntries: [firstEntry, tunedEntry] }));
    expect(again.history!.holdout).toMatchObject({ priorViews: 1, viewNumber: 2, contaminated: false });
    expect(again.history!.priorRuns).toBe(2);
    expect(again.history!.variants).toEqual({ declared: 3, observed: 2, effective: 3 });
  }, 120_000);

  test('komut satırı: holdout bakışı kayda yazılmadan gösterilmez', () => {
    const result = spawnSync(process.execPath, ['scripts/experiment_report.cjs', '--strategy=donchian_momentum.py', '--symbol=ZECUSDT', '--days=30',
      '--variants=1', '--funding=fixed', '--show-holdout', '--no-log'], { cwd: process.cwd(), encoding: 'utf8' });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/--no-log ile --show-holdout birlikte kullanılamaz/);
  });

  test('komut satırı: varyant sayısı olmadan çalışmaz', () => {
    const result = spawnSync(process.execPath, ['scripts/experiment_report.cjs', '--strategy=donchian_momentum.py', '--symbol=ZECUSDT', '--days=30'], {
      cwd: process.cwd(), encoding: 'utf8',
    });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/--variants=<sayı>/);
  });

  test('worker süre sınırı: --timeout-min her isteğe gider, geçersiz değer çalıştırmadan durur', async () => {
    expect(lib.workerTimeoutMs(undefined)).toBe(60 * 60_000);
    expect(lib.workerTimeoutMs('600')).toBe(600 * 60_000);
    expect(lib.workerTimeoutMs('1.5')).toBe(90_000);
    for (const bad of ['0', '-5', 'abc', '', ' ', 'true', '10081']) expect(() => lib.workerTimeoutMs(bad)).toThrow(/--timeout-min/);

    const seen: unknown[] = [];
    const stub = (options: Row) => ({
      request: (_cmd: string, _payload: Row, timeout?: number) => {
        seen.push(options.timeoutMs, timeout);
        return Promise.reject(new Error('durdur'));
      },
      close: () => undefined,
    });
    const config = lib.buildExperimentConfig({ strategyFile: 'donchian_momentum.py', symbol: 'ZECUSDT', days: 30, variants: 1, fundingMode: 'fixed' }, NOW);
    await expect(lib.runExperiment(config, { fetchCandles, startWorker: stub, timeoutMs: 123_000, now: NOW })).rejects.toThrow('durdur');
    expect(seen.length).toBeGreaterThan(0);
    expect(new Set(seen)).toEqual(new Set([123_000]));

    const result = spawnSync(process.execPath, ['scripts/experiment_report.cjs', '--strategy=donchian_momentum.py', '--symbol=ZECUSDT', '--days=30',
      '--variants=1', '--funding=fixed', '--no-log', '--timeout-min=0'], { cwd: process.cwd(), encoding: 'utf8' });
    expect(result.status).toBe(1);
    expect(result.stderr).toMatch(/--timeout-min 0'dan büyük/);
  });
});
