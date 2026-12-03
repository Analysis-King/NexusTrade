/**
 * Çalıştırma kaydı (F1-5): scripts/lib/experiment_log.cjs.
 *
 * Deney numarası, ayar parmak izi (maliyet varsayımları hariç), kayıttan holdout bakışı ve varyant
 * sayısı hesabı, dosyaya ekleme ve okuma. Raporla birlikte davranış (kriter, tuzak, gerçek worker
 * ile akış) tests/experimentReport.test.ts'de.
 */
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, test } from 'vitest';

type Row = Record<string, unknown>;
interface History {
  priorRuns: number;
  variants: { declared: number; observed: number; effective: number };
  holdout: { priorViews: number; viewNumber: number | null; contaminated: boolean; changedViews: number; firstViewAt: number | null; firstChangedAt: number | null; firstChangedRun: string | null };
}

const require = createRequire(import.meta.url);
const log = require('../scripts/lib/experiment_log.cjs') as {
  ENTRY_KIND: string;
  MARKDOWN_HEADER: string;
  logPaths: (dir?: string) => { dir: string; jsonl: string; markdown: string };
  experimentId: (name: unknown, explicit?: unknown) => string | null;
  fingerprint: (input: Row) => string;
  computeHistory: (entries: Row[], current: Row) => History;
  readLog: (file: string) => { entries: Row[]; invalid: number };
  markdownRow: (entry: Row) => string;
  appendEntry: (paths: { dir: string; jsonl: string; markdown: string }, entry: Row) => void;
};

const D = 86_400_000;
const T0 = Date.UTC(2026, 5, 12);

describe('deney numarası', () => {
  test('addan ya da açıkça; biçim düzeltilir; geçersiz açık numara reddedilir', () => {
    expect(log.experimentId('EXP-019 Donchian ZEC')).toBe('EXP-019');
    expect(log.experimentId('risk filtreli exp-13C tekrar')).toBe('EXP-13c');
    expect(log.experimentId('Donchian ZEC')).toBeNull();
    expect(log.experimentId('EXP-019 Donchian', 'exp-020')).toBe('EXP-020');
    expect(() => log.experimentId('x', '19')).toThrow(/EXP-019 biçiminde/);
    expect(log.experimentId(undefined, '')).toBeNull();
  });
});

describe('ayar parmak izi', () => {
  const base = {
    strategy: { file: 'donchian_momentum.py', sha256: 'a'.repeat(64) },
    params: { period: 20, stop_atr: 1.5, funding_mode: 'fixed', funding_rate_bps: 1, margin_mode: 'isolated', maintenance_margin_pct: 1, position_sizing: 'risk', risk_per_trade_pct: 1 },
    settings: { mode: 'single', market: 'futures', entryIntervals: ['1h'], confirmIntervals: [], historyBars: 500, fillModel: null, feeBps: 10, slippageBps: 2 },
    symbols: ['ZECUSDT'],
    leverage: 1,
  };
  const fp = (patch: Row = {}) => log.fingerprint({ ...base, ...patch });

  test('anahtar sırası ve maliyet varsayımları (komisyon, kayma, fonlama, marjin modeli) izi değiştirmez', () => {
    const reordered = { ...base, params: Object.fromEntries(Object.entries(base.params).reverse()) };
    expect(log.fingerprint(reordered)).toBe(fp());
    expect(fp({ params: { ...base.params, funding_mode: 'historical', funding_rate_bps: undefined, maintenance_margin_pct: 2 } })).toBe(fp());
    expect(fp({ settings: { ...base.settings, feeBps: 15, slippageBps: 3 } })).toBe(fp());
    expect(fp()).toMatch(/^[0-9a-f]{16}$/);
  });

  test('sonradan eklenen ayar (veri boşluğu sınırı, EXP-025) verilmedikçe ize girmez: eski kayıtların izi aynı kalır', () => {
    // EXP-025 öncesi kodla hesaplanan iz.
    expect(fp()).toBe('5dbc78e1921cc4aa');
    expect(fp({ settings: { ...base.settings, maxGapHours: null } })).toBe('5dbc78e1921cc4aa');
    // EXP-026: varsayılan fiyat kaynağı ve tam pencere de izi değiştirmez.
    expect(fp({ settings: { ...base.settings, priceSource: 'spot', requireFullWindow: true } })).toBe('5dbc78e1921cc4aa');
    expect(fp({ settings: { ...base.settings, priceSource: 'futures' } })).not.toBe(fp());
    expect(fp({ settings: { ...base.settings, requireFullWindow: false } })).not.toBe(fp());
    expect(fp({ settings: { ...base.settings, maxGapHours: 24 } })).not.toBe(fp());
    // EXP-027: spot bacağı yoksa iz aynı; verilince ayrı ayar.
    expect(fp({ settings: { ...base.settings, hedge: 'none' } })).toBe('5dbc78e1921cc4aa');
    expect(fp({ settings: { ...base.settings, hedge: 'spot' } })).not.toBe(fp());
  });

  test('strateji kodu, parametre, sembol, periyot, kaldıraç, büyüklük ve pencere izi değiştirir; sembol sırası değiştirmez', () => {
    const changed = [
      fp({ strategy: { ...base.strategy, sha256: 'b'.repeat(64) } }),
      fp({ params: { ...base.params, period: 21 } }),
      fp({ params: { ...base.params, risk_per_trade_pct: 2 } }),
      fp({ symbols: ['BTCUSDT'] }),
      fp({ settings: { ...base.settings, entryIntervals: ['4h'] } }),
      fp({ settings: { ...base.settings, historyBars: 300 } }),
      fp({ leverage: 2 }),
    ];
    expect(new Set([fp(), ...changed]).size).toBe(changed.length + 1);
    const portfolio = { settings: { ...base.settings, mode: 'portfolio' } };
    expect(fp({ ...portfolio, symbols: ['A', 'B'] })).toBe(fp({ ...portfolio, symbols: ['B', 'A'] }));
  });
});

describe('kayıttan geçmiş', () => {
  const holdout = { start: T0, end: T0 + 100 * D - 1 };
  const current = {
    experimentId: 'EXP-019', experimentKey: 'exp:EXP-019', strategy: { file: 'donchian_momentum.py', inline: false, sha256: 'a'.repeat(64) },
    fingerprint: 'ayar-a', holdout, holdoutShown: true, variantsDeclared: 2,
  };
  let at = T0 + 200 * D;
  const entry = (patch: Row = {}) => ({
    kind: log.ENTRY_KIND, runId: `r${at}`, at: (at += D), experimentId: 'EXP-019', experimentKey: 'exp:EXP-019',
    strategy: current.strategy, fingerprint: 'ayar-a', holdout, holdoutShown: false, ...patch,
  });

  test('boş kayıt: ilk bakış, kirli değil, tek ayar', () => {
    expect(log.computeHistory([], current)).toMatchObject({
      priorRuns: 0,
      variants: { declared: 2, observed: 1, effective: 2 },
      holdout: { priorViews: 0, viewNumber: 1, contaminated: false, firstViewAt: null },
    });
    expect(log.computeHistory([], { ...current, holdoutShown: false }).holdout.viewNumber).toBeNull();
  });

  test('gizli çalıştırmalar bakış sayılmaz ama varyant sayılır; aynı ayarla bakış kirletmez', () => {
    const history = log.computeHistory([entry({ fingerprint: 'ayar-b' }), entry({ fingerprint: 'ayar-c' }), entry({ holdoutShown: true })], current);
    expect(history.priorRuns).toBe(3);
    expect(history.variants).toEqual({ declared: 2, observed: 3, effective: 3 });
    expect(history.holdout).toMatchObject({ priorViews: 1, viewNumber: 2, contaminated: false, changedViews: 0 });
  });

  test('farklı ayarla bakılmış holdout kirli; ilk farklı bakış ve tarihi kayda geçer', () => {
    const first = entry({ fingerprint: 'ayar-b', holdoutShown: true });
    const history = log.computeHistory([first, entry({ holdoutShown: true })], current);
    expect(history.holdout).toMatchObject({ priorViews: 2, contaminated: true, changedViews: 1, firstViewAt: first.at, firstChangedAt: first.at, firstChangedRun: first.runId });

    // Önce aynı ayarla, sonra farklı ayarla bakıldıysa tarih farklı ayarla yapılan bakışın tarihi.
    const same = entry({ holdoutShown: true });
    const later = entry({ fingerprint: 'ayar-b', holdoutShown: true });
    expect(log.computeHistory([same, later], current).holdout).toMatchObject({ firstViewAt: same.at, firstChangedAt: later.at, firstChangedRun: later.runId });
  });

  test('aynı dosyayla başka deneyin bakışı: ayar bakıştan önce kayıttaysa kirletmez, sonra girdiyse kirletir', () => {
    // EXP-019 ile EXP-020 aynı strateji dosyasının önceden sabitlenmiş iki adayı.
    const other = { experimentId: 'EXP-020', experimentKey: 'exp:EXP-020' };
    const registered = entry();
    const otherView = entry({ ...other, fingerprint: 'ayar-b', holdoutShown: true });
    expect(log.computeHistory([registered, otherView], current).holdout).toMatchObject({ priorViews: 1, viewNumber: 2, contaminated: false, changedViews: 0, otherSettingsViews: 1 });
    // Bu deneyde hiç kayıt yoksa (ya da kayıt bakıştan sonraysa) ayar bakıştan sonra seçilmiş olabilir.
    expect(log.computeHistory([otherView], current).holdout).toMatchObject({ contaminated: true, firstChangedRun: otherView.runId, otherSettingsViews: 0 });
    const lateRegistration = entry();
    expect(log.computeHistory([otherView, lateRegistration], current).holdout.contaminated).toBe(true);
    // Önceden kayıtta olan başka bir ayara geçmek yine kirli: kayıt bu ayar için değil.
    const registeredB = entry({ fingerprint: 'ayar-b' });
    const viewB = entry({ ...other, fingerprint: 'ayar-c', holdoutShown: true });
    expect(log.computeHistory([registeredB, viewB], current).holdout.contaminated).toBe(true);
    // Aynı deneyde önceden kayda yazılmış olmak kurtarmaz: farklı ayarla bakış holdout'a göre seçimdir.
    const sameExperimentView = entry({ fingerprint: 'ayar-b', holdoutShown: true });
    expect(log.computeHistory([registered, sameExperimentView], current).holdout.contaminated).toBe(true);
  });

  test('holdout aralığı örtüşmüyorsa ya da başka strateji ve deneyse ilgisiz; aynı strateji dosyası numarasız da eşleşir', () => {
    const before = { start: T0 - 100 * D, end: T0 - 1 };
    const unrelated = [
      entry({ fingerprint: 'x', holdoutShown: true, holdout: before }),
      entry({ fingerprint: 'x', holdoutShown: true, experimentId: 'EXP-020', experimentKey: 'exp:EXP-020', strategy: { file: 'other.py' } }),
      entry({ fingerprint: 'x', holdoutShown: true, holdout: null }),
    ];
    expect(log.computeHistory(unrelated, current).holdout).toMatchObject({ priorViews: 0, contaminated: false });

    const sameFileNoId = entry({ fingerprint: 'x', holdoutShown: true, experimentId: null, experimentKey: 'strategy:donchian_momentum.py', holdout: { start: T0 + 50 * D, end: T0 + 150 * D } });
    expect(log.computeHistory([sameFileNoId], current).holdout).toMatchObject({ priorViews: 1, contaminated: true });
    const sameIdOtherFile = entry({ fingerprint: 'x', holdoutShown: true, strategy: { file: 'renamed.py' } });
    expect(log.computeHistory([sameIdOtherFile], current).holdout.contaminated).toBe(true);
    // Başka türden satırlar yok sayılır.
    expect(log.computeHistory([{ ...sameFileNoId, kind: 'baska' }], current).holdout.priorViews).toBe(0);
  });
});

describe('kayıt dosyaları', () => {
  const dirs: string[] = [];
  afterEach(() => {
    for (const dir of dirs.splice(0)) rmSync(dir, { recursive: true, force: true });
  });
  const temp = () => {
    const dir = mkdtempSync(path.join(os.tmpdir(), 'nexus-runlog-'));
    dirs.push(dir);
    return log.logPaths(path.join(dir, 'arastirma'));
  };
  const sample = (patch: Row = {}) => ({
    kind: log.ENTRY_KIND, version: 1, runId: 'r1', at: T0, atIso: new Date(T0).toISOString(), experimentId: 'EXP-019', experimentKey: 'exp:EXP-019',
    name: 'EXP-019 Donchian | ZEC', strategy: { file: 'donchian_momentum.py', commit: '20179a6aaaa', dirty: true, sha256: 'a'.repeat(64) },
    fingerprint: 'ayar-a', mode: 'single', market: 'futures', symbols: ['ZECUSDT'], symbolCount: 1, entryIntervals: ['1h'], confirmIntervals: [],
    segments: [{ id: 'development', start: T0, end: T0 + 60 * D - 1 }, { id: 'validation', start: T0 + 60 * D, end: T0 + 80 * D - 1 }, { id: 'holdout', start: T0 + 80 * D, end: T0 + 100 * D - 1 }],
    holdout: { start: T0 + 80 * D, end: T0 + 100 * D - 1 }, holdoutShown: false, holdoutViewNumber: null, holdoutContaminated: false,
    variantsDeclared: 1, variantsObserved: 3,
    results: { development: { trades: 237, avgR: 0.1151, profitFactor: 1.17, noLoss: false }, validation: { trades: 79, avgR: -0.02, profitFactor: 0.97, noLoss: false } },
    verdict: 'fail', report: 'data/experiments/x.md', ...patch,
  });

  test('tablo satırı: gizli holdout, kayıttaki varyant, commit edilmemiş değişiklik; | kaçışlı', () => {
    const row = log.markdownRow(sample());
    expect(row).toBe('| 2026-06-12 00:00 | EXP-019 Donchian \\| ZEC | donchian_momentum.py @ 20179a6 (commit edilmemiş değişiklik) | ZECUSDT 1h | 2026-06-12 → 2026-09-19, holdout 2026-08-31\'den | 1 (kayıtta 3) | gizli | 237 işlem, +0.115R, PF 1.17 | 79 işlem, -0.020R, PF 0.97 | gizli | kaldı | `data/experiments/x.md` |');
    const shown = log.markdownRow(sample({ holdoutShown: true, holdoutViewNumber: 2, holdoutContaminated: true, variantsObserved: 1, results: { ...sample().results, holdout: { trades: 31, avgR: 0.2, profitFactor: null, noLoss: true } }, verdict: 'pass' }));
    expect(shown).toContain('| 1 | gösterildi (2. bakış, **kirli**) |');
    expect(shown).toContain('| 31 işlem, +0.200R, PF ∞ | hazır |');
    const portfolio = log.markdownRow(sample({ mode: 'portfolio', symbolCount: 120, entryIntervals: ['1h', '4h'], confirmIntervals: ['1d'] }));
    expect(portfolio).toContain('| 120 sembol 1h,4h (onay 1d) |');
  });

  test('ekle ve oku: tablo başlığı bir kez; eksik satır sonu düzeltilir; bozuk satır atlanır', () => {
    const paths = temp();
    expect(log.readLog(paths.jsonl)).toEqual({ entries: [], invalid: 0 });
    log.appendEntry(paths, sample());
    log.appendEntry(paths, sample({ runId: 'r2' }));
    const markdown = readFileSync(paths.markdown, 'utf8');
    expect(markdown.startsWith(log.MARKDOWN_HEADER)).toBe(true);
    expect(markdown.split('# Çalıştırma kaydı')).toHaveLength(2);
    expect(markdown.trimEnd().split('\n').slice(-2).every((line) => line.startsWith('| 2026-06-12 00:00 | EXP-019'))).toBe(true);

    writeFileSync(paths.jsonl, `${readFileSync(paths.jsonl, 'utf8')}bozuk satır\n{"kind":"baska"}\n${JSON.stringify(sample({ runId: 'r3' }))}`);
    log.appendEntry(paths, sample({ runId: 'r4' }));
    const read = log.readLog(paths.jsonl);
    expect(read.invalid).toBe(2);
    expect(read.entries.map((item) => item.runId)).toEqual(['r1', 'r2', 'r3', 'r4']);
  });

  test('git elle kopyalanan CRLF satır sonlarıyla da okunur; başlığı olmayan boş tabloya başlık yazılır', () => {
    const paths = temp();
    log.appendEntry(paths, sample());
    writeFileSync(paths.jsonl, readFileSync(paths.jsonl, 'utf8').replace(/\n/g, '\r\n'));
    expect(log.readLog(paths.jsonl).entries).toHaveLength(1);
    writeFileSync(paths.markdown, '');
    log.appendEntry(paths, sample({ runId: 'r2' }));
    expect(readFileSync(paths.markdown, 'utf8').startsWith(log.MARKDOWN_HEADER)).toBe(true);
  });
});
