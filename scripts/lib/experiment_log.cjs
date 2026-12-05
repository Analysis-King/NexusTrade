// Çalıştırma kaydı (F1-5). Protokol: docs/03-ARASTIRMA-PROTOKOLU.md.
//
// Deney raporunun (scripts/experiment_report.cjs) her çalıştırması iki dosyaya birer satır ekler:
// - docs/arastirma/calistirmalar.jsonl: makine için kaynak (bir satır = bir JSON).
// - docs/arastirma/CALISTIRMALAR.md: aynı satırlar okunabilir tablo olarak.
// İki dosya da sadece sona eklenir; .gitattributes'ta `merge=union`, dallar birleşirken satırlar
// çakışmadan birleşir.
//
// Kayıttan iki şey hesaplanır:
// - Holdout'a bakma: aynı deney (EXP numarası) ya da aynı strateji dosyası için, holdout aralığı bu
//   çalıştırmanınkiyle örtüşen ve holdout'u GÖSTEREN önceki çalıştırmalar. Bunlardan biri bu
//   çalıştırmadan farklı bir ayarla (strateji kodu, parametre, sembol, periyot...) yapıldıysa holdout
//   "kirli": sonucu görüldükten sonra strateji değişmiş, holdout artık görülmemiş veri değil
//   (protokol 2. bölüm).
// - Denenen varyant: aynı deneyin kayıttaki farklı ayar sayısı (bu çalıştırma dahil). Sıkı eşik
//   hesabında beyan edilen sayı ile bu sayının büyüğü kullanılır.
//
// "Ayar" parmak izi: strateji kodunun sha256'sı, parametreler (maliyet modeli hariç), mod, piyasa,
// semboller, periyotlar, portföy ayarları, kaldıraç, strateji penceresi, dolum modeli. Komisyon, kayma,
// fonlama ve marjin modeli maliyet varsayımıdır; değişmeleri yeni varyant sayılmaz.
// Kayıt holdout gizliyken holdout'tan türeyen hiçbir sayı içermez.
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_DIR = path.join(ROOT, 'docs', 'arastirma');
const JSONL_NAME = 'calistirmalar.jsonl';
const MARKDOWN_NAME = 'CALISTIRMALAR.md';
const ENTRY_KIND = 'nexustrade.experiment_run';
const ENTRY_VERSION = 1;
const COST_PARAM_KEYS = new Set(['funding_mode', 'funding_rate_bps', 'margin_mode', 'maintenance_margin_pct']);
const MAX_LOGGED_SYMBOLS = 40;

const MARKDOWN_HEADER = [
  '# Çalıştırma kaydı',
  '',
  '`scripts/experiment_report.cjs` her çalıştırmada buraya bir satır ekler (F1-5); elle düzenleme.',
  'Aynı satırlar ayrıntılı olarak [calistirmalar.jsonl](calistirmalar.jsonl)\'de. Deneyin kararı ve',
  'gerekçesi [DENEY-KAYDI.md](DENEY-KAYDI.md)\'ye elle yazılır; kurallar',
  '[03-ARASTIRMA-PROTOKOLU.md](../03-ARASTIRMA-PROTOKOLU.md)\'da.',
  '',
  '- **Varyant:** beyan edilen (`--variants`); kayıttaki farklı ayar sayısı daha büyükse parantez içinde.',
  '- **Holdout:** gizli ya da gösterildiyse kaçıncı bakış. **kirli:** bu holdout\'a daha önce farklı bir',
  '  strateji kodu ya da ayarla bakılmış; görülmemiş veri sayılmaz.',
  '- **Sonuç sütunları:** maliyet ×1 ile işlem sayısı, işlem başına ortalama R, profit factor.',
  '',
  '| Tarih (UTC) | Deney | Strateji @ commit | Semboller / periyot | Veri bölümü | Varyant | Holdout | Geliştirme | Doğrulama | Holdout sonucu | Kriter | Rapor |',
  '|---|---|---|---|---|---|---|---|---|---|---|---|',
  '',
].join('\n');

/** Kayıt dosyalarının yolları. dir verilmezse docs/arastirma. */
function logPaths(dir = DEFAULT_DIR) {
  return { dir, jsonl: path.join(dir, JSONL_NAME), markdown: path.join(dir, MARKDOWN_NAME) };
}

/** Deney numarası: açıkça verilen (--exp) ya da addaki EXP-019 / EXP-013c. Yoksa null. */
function experimentId(name, explicit) {
  const normalize = (text) => {
    const match = /^EXP-(\d+)([a-z]?)$/i.exec(String(text).trim());
    return match ? `EXP-${match[1]}${match[2].toLowerCase()}` : null;
  };
  if (explicit !== undefined && explicit !== null && explicit !== '') {
    const id = normalize(explicit);
    if (!id) throw new Error(`Deney numarası EXP-019 biçiminde olmalı: ${explicit}`);
    return id;
  }
  const found = /\bEXP-\d+[a-z]?\b/i.exec(String(name || ''));
  return found ? normalize(found[0]) : null;
}

/** Anahtar sırası sabit JSON (parmak izi için). */
function canonical(value) {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`;
  if (value && typeof value === 'object') {
    return `{${Object.keys(value).sort().map((key) => `${JSON.stringify(key)}:${canonical(value[key])}`).join(',')}}`;
  }
  return JSON.stringify(value === undefined ? null : value);
}

/** Ayar parmak izi (16 hex). Maliyet varsayımları (komisyon, kayma, fonlama, marjin modeli) hariç. */
function fingerprint({ strategy = {}, params = {}, settings = {}, symbols = [], leverage = 1 }) {
  const decisionParams = Object.fromEntries(Object.entries(params || {}).filter(([key]) => !COST_PARAM_KEYS.has(key)));
  const portfolioMode = settings.mode === 'portfolio';
  const body = {
    strategy: strategy.sha256 || strategy.file || null,
    params: decisionParams,
    mode: settings.mode || null,
    market: settings.market || null,
    symbols: [...symbols].map(String).sort(),
    entryIntervals: settings.entryIntervals || [],
    confirmIntervals: portfolioMode ? settings.confirmIntervals || [] : [],
    confirmBars: portfolioMode ? settings.confirmBars ?? null : null,
    maxPositions: portfolioMode ? settings.maxPositions ?? null : null,
    scoreMode: portfolioMode ? settings.scoreMode ?? null : null,
    leverage: Number(leverage) || 1,
    historyBars: settings.historyBars ?? null,
    fillModel: settings.fillModel || null,
    // Sonradan eklendi (EXP-025): verilmediğinde eski parmak izleri değişmesin diye sadece verildiğinde.
    ...(settings.maxGapHours ? { maxGapHours: Number(settings.maxGapHours) } : {}),
    ...(settings.hedge && settings.hedge !== 'none' ? { hedge: settings.hedge } : {}),
    // EXP-026: aynı sebeple sadece varsayılandan farklıysa.
    ...(settings.priceSource === 'futures' ? { priceSource: 'futures' } : {}),
    ...(settings.requireFullWindow === false ? { requireFullWindow: false } : {}),
    // EXP-040: düşüş ölçeği sadece verildiğinde.
    ...(settings.drawdownStepPct ? { drawdownStepPct: Number(settings.drawdownStepPct), drawdownCutPct: Number(settings.drawdownCutPct) } : {}),
    // EXP-041: yön sınırı sadece verildiğinde.
    ...(settings.maxSidePositions ? { maxSidePositions: Number(settings.maxSidePositions) } : {}),
    // EXP-077: çöküş çıkışı sadece verildiğinde.
    ...(settings.crashExitPct ? { crashExitPct: Number(settings.crashExitPct), crashExitDays: Number(settings.crashExitDays) } : {}),
  };
  return crypto.createHash('sha256').update(canonical(body)).digest('hex').slice(0, 16);
}

/** Bu çalıştırmanın kayıtla karşılaştırılan kimliği (rapor üretilmeden önce, çalıştırmadan sonra). */
function runDescriptor({ config, resolvedParams, leverage, symbols, provenance = {} }) {
  const strategy = { file: config.strategyFile || null, inline: Boolean(config.strategyCode), sha256: provenance.sha256 || null };
  const holdout = config.segments.find((segment) => segment.id === 'holdout');
  const id = config.experimentId || null;
  return {
    experimentId: id,
    experimentKey: id ? `exp:${id}` : strategy.file ? `strategy:${strategy.file}` : `inline:${(strategy.sha256 || 'unknown').slice(0, 12)}`,
    strategy,
    fingerprint: fingerprint({ strategy, params: resolvedParams, settings: config, symbols, leverage }),
    holdout: holdout ? { start: holdout.start, end: holdout.end } : null,
    holdoutShown: Boolean(config.showHoldout),
    variantsDeclared: config.variants,
  };
}

function sameStrategy(a, b) {
  if (a.file || b.file) return Boolean(a.file) && a.file === b.file;
  return Boolean(a.sha256) && a.sha256 === b.sha256;
}

function overlaps(a, b) {
  return Boolean(a && b) && a.start <= b.end && b.start <= a.end;
}

/** Bu holdout'la ilgili önceki çalıştırma mı: aralık örtüşür ve aynı deney ya da aynı strateji. */
function relatedHoldout(entry, current) {
  if (!overlaps(entry.holdout, current.holdout)) return false;
  if (entry.experimentId && current.experimentId && entry.experimentId === current.experimentId) return true;
  return sameStrategy(entry.strategy || {}, current.strategy || {});
}

/**
 * Kayıttan bu çalıştırmanın geçmişi. Önceki çalıştırmaların sonuçları kullanılmaz (sadece sayılar,
 * tarihler, parmak izleri); böylece gizli holdout'lu raporlar önceki bakışların sonucunu taşımaz.
 *
 * Kirleten bakış: farklı ayarla yapılmış ilgili bakış. Aynı deneyde her biri kirletir (bakıştan sonra
 * ayar değiştirmek ya da önceden denenmiş başka bir ayara geçmek holdout'a göre seçmektir). Başka
 * deneyin bakışı (ör. aynı strateji dosyasıyla, önceden kayda yazılmış ikinci aday) sadece bu deneyin
 * bu ayarı o bakıştan sonra kayda girdiyse kirletir: ayar bakıştan önce sabitlenmişse holdout'a göre
 * seçilmiş olamaz. Bakıştan sonra numara değiştirip yeni ayar denemek yine kirli sayılır.
 */
function computeHistory(entries, current) {
  const valid = entries.filter((entry) => entry && entry.kind === ENTRY_KIND);
  const sameExperiment = valid.filter((entry) => entry.experimentKey === current.experimentKey);
  const fingerprints = new Set(sameExperiment.map((entry) => entry.fingerprint));
  fingerprints.add(current.fingerprint);
  // Bu deneyde bu ayarın kayda ilk girdiği an; hiç girmediyse bu çalıştırma (bütün bakışlardan sonra).
  const settingsLoggedAt = sameExperiment
    .filter((entry) => entry.fingerprint === current.fingerprint)
    .reduce((first, entry) => Math.min(first, entry.at), Infinity);
  const views = valid
    .filter((entry) => entry.holdoutShown && relatedHoldout(entry, current))
    .sort((a, b) => a.at - b.at);
  const changed = views.filter((entry) => entry.fingerprint !== current.fingerprint
    && (entry.experimentKey === current.experimentKey || !(settingsLoggedAt < entry.at)));
  const declared = current.variantsDeclared;
  return {
    logged: true,
    experimentId: current.experimentId,
    experimentKey: current.experimentKey,
    fingerprint: current.fingerprint,
    priorRuns: sameExperiment.length,
    variants: { declared, observed: fingerprints.size, effective: Math.max(declared, fingerprints.size) },
    holdout: {
      priorViews: views.length,
      viewNumber: current.holdoutShown ? views.length + 1 : null,
      firstViewAt: views.length ? views[0].at : null,
      lastViewAt: views.length ? views[views.length - 1].at : null,
      changedViews: changed.length,
      // Farklı ayarla ama kirletmeden: başka deneyin, bu ayar kayda girdikten sonraki bakışı.
      otherSettingsViews: views.filter((entry) => entry.fingerprint !== current.fingerprint).length - changed.length,
      firstChangedAt: changed.length ? changed[0].at : null,
      firstChangedRun: changed.length ? changed[0].runId : null,
      contaminated: changed.length > 0,
    },
  };
}

/** Kayıt dosyasını okur; bozuk satırları atlar ve sayar. Dosya yoksa boş. */
function readLog(file) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') return { entries: [], invalid: 0 };
    throw error;
  }
  const entries = [];
  let invalid = 0;
  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;
    try {
      const entry = JSON.parse(line);
      if (entry && entry.kind === ENTRY_KIND) entries.push(entry);
      else invalid += 1;
    } catch {
      invalid += 1;
    }
  }
  return { entries, invalid };
}

function compactStats(stats) {
  if (!stats) return null;
  return {
    trades: stats.trades,
    avgR: stats.avgR,
    profitFactor: stats.profitFactor,
    noLoss: stats.noLoss,
    returnPct: stats.returnPct,
    maxDrawdownPct: stats.maxDrawdownPct,
  };
}

/** Rapordan kayıt satırı. Holdout gizliyse holdout sonucu yok. */
function buildEntry(report, { reportPath = null, runId = null } = {}) {
  if (!report.run) throw new Error('Raporda çalıştırma kimliği yok (runDescriptor).');
  const s = report.settings;
  const params = report.resolvedParams || {};
  const base = report.scenarios.base.stats;
  const history = report.history;
  const segment = (id) => report.segments.find((item) => item.id === id);
  const holdout = segment('holdout');
  const symbols = report.symbols || [];
  return {
    kind: ENTRY_KIND,
    version: ENTRY_VERSION,
    runId: runId || `${new Date(report.generatedAt).toISOString().replace(/[-:.]/g, '').slice(0, 15)}-${crypto.randomBytes(3).toString('hex')}`,
    at: report.generatedAt,
    atIso: report.generatedAtIso,
    experimentId: report.run.experimentId,
    experimentKey: report.run.experimentKey,
    name: report.name,
    strategy: {
      file: report.strategy.file || null,
      inline: Boolean(report.strategy.inline),
      commit: report.strategy.commit || null,
      dirty: report.strategy.dirty ?? null,
      sha256: report.strategy.sha256 || null,
    },
    fingerprint: report.run.fingerprint,
    mode: s.mode,
    market: s.market,
    symbols: symbols.slice(0, MAX_LOGGED_SYMBOLS),
    symbolCount: symbols.length,
    entryIntervals: s.entryIntervals,
    confirmIntervals: s.confirmIntervals,
    segments: report.segments.map((item) => ({ id: item.id, start: item.start, end: item.end })),
    holdout: holdout ? { start: holdout.start, end: holdout.end } : null,
    holdoutShown: Boolean(report.holdoutShown),
    holdoutViewNumber: report.holdoutShown && history ? history.holdout.viewNumber : null,
    holdoutContaminated: history ? history.holdout.contaminated : null,
    variantsDeclared: s.variants,
    variantsObserved: history ? history.variants.observed : null,
    strict: Boolean(s.strict),
    params,
    cost: {
      feeBps: s.feeBps,
      slippageBps: s.slippageBps,
      fundingMode: params.funding_mode || 'none',
      marginMode: params.margin_mode || 'none',
      leverage: report.leverage,
      sizing: params.position_sizing || 'notional',
      riskPct: params.position_sizing === 'risk' ? params.risk_per_trade_pct : null,
      capital: s.initialCapital,
    },
    results: {
      development: compactStats(base.development),
      validation: compactStats(base.validation),
      ...(report.holdoutShown ? { holdout: compactStats(base.holdout) } : {}),
    },
    verdict: report.criteria.verdict,
    report: reportPath,
  };
}

function cell(value) {
  return String(value ?? '–').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
}

function day(time) {
  return new Date(time).toISOString().slice(0, 10);
}

function fmtResult(stats) {
  if (!stats) return 'gizli';
  const r = stats.avgR === null || stats.avgR === undefined ? '–' : `${stats.avgR >= 0 ? '+' : ''}${Number(stats.avgR).toFixed(3)}R`;
  const pf = !stats.trades ? '–' : stats.profitFactor === null ? (stats.noLoss ? '∞' : '–') : Number(stats.profitFactor).toFixed(2);
  return `${stats.trades} işlem, ${r}, PF ${pf}`;
}

/** Okunabilir tablo satırı. */
function markdownRow(entry) {
  const strategy = `${entry.strategy.file || 'satır içi kod'}${entry.strategy.commit ? ` @ ${entry.strategy.commit.slice(0, 7)}` : ''}${entry.strategy.dirty ? ' (commit edilmemiş değişiklik)' : ''}`;
  const intervals = entry.entryIntervals.join(',') + (entry.confirmIntervals && entry.confirmIntervals.length ? ` (onay ${entry.confirmIntervals.join(',')})` : '');
  const where = entry.mode === 'single' ? `${entry.symbols[0]} ${intervals}` : `${entry.symbolCount} sembol ${intervals}`;
  const first = entry.segments[0];
  const last = entry.segments[entry.segments.length - 1];
  const data = entry.holdout ? `${day(first.start)} → ${day(last.end)}, holdout ${day(entry.holdout.start)}'den` : `${day(first.start)} → ${day(last.end)}`;
  const variants = entry.variantsObserved && entry.variantsObserved > entry.variantsDeclared
    ? `${entry.variantsDeclared} (kayıtta ${entry.variantsObserved})`
    : String(entry.variantsDeclared);
  const dirtyHoldout = entry.holdoutContaminated ? ', **kirli**' : '';
  const holdout = entry.holdoutShown
    ? `gösterildi (${entry.holdoutViewNumber ?? '?'}. bakış${dirtyHoldout})`
    : `gizli${entry.holdoutContaminated ? ' (**kirli**)' : ''}`;
  const verdict = { pass: 'hazır', fail: 'kaldı', incomplete: 'eksik' }[entry.verdict] || entry.verdict;
  const cells = [
    entry.atIso.replace('T', ' ').slice(0, 16),
    entry.name,
    strategy,
    where,
    data,
    variants,
    holdout,
    fmtResult(entry.results.development),
    fmtResult(entry.results.validation),
    fmtResult(entry.results.holdout),
    verdict,
    entry.report ? `\`${entry.report}\`` : '–',
  ];
  return `| ${cells.map(cell).join(' | ')} |`;
}

function appendLine(file, line, header = '') {
  let prefix = '';
  if (!fs.existsSync(file)) prefix = header;
  else {
    const size = fs.statSync(file).size;
    if (size > 0) {
      const fd = fs.openSync(file, 'r');
      try {
        const last = Buffer.alloc(1);
        fs.readSync(fd, last, 0, 1, size - 1);
        if (last[0] !== 0x0a) prefix = '\n';
      } finally {
        fs.closeSync(fd);
      }
    } else prefix = header;
  }
  fs.appendFileSync(file, `${prefix}${line}\n`);
}

/** Satırı iki dosyaya ekler (önce JSONL, sonra tablo). Tablo dosyası yoksa başlıkla oluşur. */
function appendEntry(paths, entry) {
  fs.mkdirSync(paths.dir, { recursive: true });
  appendLine(paths.jsonl, JSON.stringify(entry));
  appendLine(paths.markdown, markdownRow(entry), MARKDOWN_HEADER);
}

module.exports = {
  ENTRY_KIND,
  ENTRY_VERSION,
  MARKDOWN_HEADER,
  logPaths,
  experimentId,
  fingerprint,
  runDescriptor,
  computeHistory,
  readLog,
  buildEntry,
  markdownRow,
  appendEntry,
};
