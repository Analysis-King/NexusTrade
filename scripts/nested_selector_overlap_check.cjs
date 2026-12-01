#!/usr/bin/env node
// EXP-013c kontrolü: iç içe seçicinin Haziran sonucu, 45 günlük pencerelerin 15 günde bir kaymasından
// (örtüşmeden) mi geliyor? Sadece 2026-06-12/14 raporlarını okur; sonrasındaki veriye dokunmaz.
//
//   node scripts/nested_selector_overlap_check.cjs --root=<data/ klasörünü içeren kök> --out=<çıktı klasörü>
//
// Üç ölçüm:
//   1. Haziran'ın sonucunu aynı kaynaklarla yeniden üretir (örtüşen pencereler, 14 kör pencere).
//   2. Aynı profil için "önceki pencere" ile "şimdiki pencere" günlük getirisinin korelasyonu:
//      1 pencere geri (30 gün ortak) ve 3 pencere geri (ortak gün yok).
//   3. Haziran'ın en yeni kör pencerede seçtiği sabit kural (risk sınırı %20 ve %30): örtüşen pencerelerle
//      ve her 3. pencere alınarak örtüşmesiz (üç ayrı başlangıçla). Örtüşmesiz yolda geçmiş şartı aynı
//      gün sayısına çevrilir (6 örtüşen pencere ≈ 120 gün ≈ 2 örtüşmesiz pencere) ve olduğu gibi de verilir.
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const blend = require('./strategy_portfolio_blend.cjs');

const SOURCE_REPORT = path.join('data', 'nested_selector_riskfiltered_14w_20260614.json');

function argValue(name, fallback) {
  const hit = process.argv.slice(2).find((raw) => raw.startsWith(`--${name}=`));
  return hit ? hit.slice(name.length + 3) : fallback;
}

const root = path.resolve(argValue('root', process.cwd()));
const outDir = path.resolve(argValue('out', path.join(root, 'data', 'experiments', 'EXP-013c_overlap_check')));
const report = JSON.parse(fs.readFileSync(path.join(root, SOURCE_REPORT), 'utf8'));
const sources = report.sources.map((s) => ({ strategy: s.strategy, file: path.join(root, s.file) }));
fs.mkdirSync(outDir, { recursive: true });

function runSelector(inputs, testWindows, tag) {
  const out = path.join(outDir, `nested_${tag}.json`);
  const res = spawnSync(process.execPath, [path.join(__dirname, 'nested_strategy_selector.cjs'),
    `--inputs=${inputs.map((s) => `${s.strategy}=${s.file}`).join(',')}`,
    `--testWindows=${testWindows}`, '--minValidationWindows=4',
    `--output=${out}`, `--markdown=${out.replace(/\.json$/, '.md')}`], { encoding: 'utf8', cwd: outDir, maxBuffer: 1 << 26 });
  if (res.status !== 0) throw new Error(res.stderr);
  return JSON.parse(fs.readFileSync(out, 'utf8'));
}

// Her 3. pencere (ortak gün yok), offset'ten başlayarak; pencere numaraları 0, 1, 2... olarak yeniden sıralanır.
function nonOverlapping(offset) {
  const dir = path.join(outDir, `nonoverlap_o${offset}`);
  fs.mkdirSync(dir, { recursive: true });
  return sources.map((s) => {
    const data = JSON.parse(fs.readFileSync(s.file, 'utf8'));
    data.results = (data.results || [])
      .filter((r) => r.windowIndex >= offset && (r.windowIndex - offset) % 3 === 0)
      .map((r) => ({ ...r, windowIndex: (r.windowIndex - offset) / 3 }));
    const file = path.join(dir, path.basename(s.file));
    fs.writeFileSync(file, JSON.stringify(data));
    return { strategy: s.strategy, file };
  });
}

function profilesOf(inputs) {
  return blend.buildProfiles(inputs.map((s) => ({ ...s, report: JSON.parse(fs.readFileSync(s.file, 'utf8')) })));
}

function correlation(pairs) {
  const n = pairs.length;
  const mx = pairs.reduce((a, [x]) => a + x, 0) / n;
  const my = pairs.reduce((a, [, y]) => a + y, 0) / n;
  let sxy = 0; let sxx = 0; let syy = 0;
  for (const [x, y] of pairs) { sxy += (x - mx) * (y - my); sxx += (x - mx) ** 2; syy += (y - my) ** 2; }
  return blend.round(sxy / Math.sqrt(sxx * syy), 3);
}

function lagCorrelations() {
  const pairs = { 1: [], 3: [] };
  for (const profile of profilesOf(sources).values()) {
    const byIndex = new Map(profile.windows.map((w) => [w.windowIndex, w.dailyPct]));
    for (const [index, current] of byIndex) {
      for (const lag of [1, 3]) {
        const previous = byIndex.get(index + lag);
        if (Number.isFinite(current) && Number.isFinite(previous)) pairs[lag].push([previous, current]);
      }
    }
  }
  return [1, 3].map((lag) => ({ lag, sharedDays: Math.max(0, 45 - 15 * lag), pairs: pairs[lag].length, correlation: correlation(pairs[lag]) }));
}

function brief(model) {
  const s = model.summary;
  return { riskLimitPct: model.riskLimitPct, periods: s.periods, positive: s.positivePeriods, avgDailyPct: s.avgDailyPct, worstDailyPct: s.worstDailyPct,
    windows: model.periods.map((p) => ({ windowIndex: p.windowIndex, dailyPct: p.dailyPct })) };
}

function simulate(plan, profiles, rule) {
  const r = blend.evaluatePlan(plan, profiles, rule);
  return { periods: r.periods, positive: r.positivePeriods, avgDailyPct: r.avgDailyPct, worstDailyPct: r.worstDailyPct,
    windows: r.periodsDetail.map((p) => ({ windowIndex: p.windowIndex, dailyPct: p.dailyPct })) };
}

function pooled(rows) {
  const values = rows.flatMap((row) => row.windows.map((w) => w.dailyPct)).filter(Number.isFinite);
  return { periods: values.length, positive: values.filter((v) => v > 0).length, avgDailyPct: blend.round(blend.avg(values)) };
}

const result = { generatedAt: new Date().toISOString(), sourceReport: SOURCE_REPORT };
result.reproduce = runSelector(sources, 14, 'overlap_14w').models.map(brief);
result.lagCorrelation = lagCorrelations();
const offsets = [0, 1, 2].map((offset) => ({ offset, inputs: nonOverlapping(offset) }));
result.nestedNonOverlap = offsets.map(({ offset, inputs }) => ({ offset, models: runSelector(inputs, 8, `nonoverlap_o${offset}`).models.map(brief) }));

const overlapProfiles = profilesOf(sources);
result.fixedRule = report.models.filter((m) => [20, 30].includes(m.riskLimitPct)).map((m) => {
  const chosen = m.periods.find((row) => row.windowIndex === 0);
  const plan = chosen.selectedPlan;
  const rule = chosen.selectedRule;
  const sameDays = { ...rule, minHistoryWindows: Math.max(2, Math.ceil(rule.minHistoryWindows / 3)) };
  const nonOverlap = offsets.map(({ offset, inputs }) => ({ offset, ...simulate(plan, profilesOf(inputs), rule) }));
  const nonOverlapSameDays = offsets.map(({ offset, inputs }) => ({ offset, ...simulate(plan, profilesOf(inputs), sameDays) }));
  return {
    riskLimitPct: m.riskLimitPct, plan, rule,
    overlap: simulate(plan, overlapProfiles, rule),
    nonOverlap, nonOverlapPooled: pooled(nonOverlap),
    sameDaysMinHistoryWindows: sameDays.minHistoryWindows,
    nonOverlapSameDays, nonOverlapSameDaysPooled: pooled(nonOverlapSameDays),
  };
});

fs.writeFileSync(path.join(outDir, 'summary.json'), `${JSON.stringify(result, null, 2)}\n`);
for (const row of result.lagCorrelation) console.log(`önceki-şimdiki korelasyon, ${row.lag} pencere geri (${row.sharedDays} gün ortak): ${row.correlation} (${row.pairs} çift)`);
for (const m of result.reproduce.filter((x) => [20, 30].includes(x.riskLimitPct))) console.log(`Haziran yeniden üretim, sınır %${m.riskLimitPct}: ${m.positive}/${m.periods} pozitif, ort. günlük %${m.avgDailyPct}`);
for (const f of result.fixedRule) {
  console.log(`Sabit kural %${f.riskLimitPct} (${f.plan}): örtüşen ${f.overlap.positive}/${f.overlap.periods}, %${f.overlap.avgDailyPct}; `
    + `örtüşmesiz ${f.nonOverlapPooled.positive}/${f.nonOverlapPooled.periods}, %${f.nonOverlapPooled.avgDailyPct}; `
    + `örtüşmesiz aynı gün geçmişi ${f.nonOverlapSameDaysPooled.positive}/${f.nonOverlapSameDaysPooled.periods}, %${f.nonOverlapSameDaysPooled.avgDailyPct}`);
}
console.log(`Rapor: ${path.join(outDir, 'summary.json')}`);
