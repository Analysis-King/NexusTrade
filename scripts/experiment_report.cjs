#!/usr/bin/env node

// Standart deney raporu (F1-4). Protokol: docs/03-ARASTIRMA-PROTOKOLU.md; yöntem:
// scripts/lib/experiment_report.cjs.
//
// Her çalıştırma çalıştırma kaydına bir satır ekler (F1-5, scripts/lib/experiment_log.cjs):
// docs/arastirma/CALISTIRMALAR.md ve calistirmalar.jsonl. Holdout'a kaç kez bakıldığı ve
// görüldükten sonra ayarın değişip değişmediği bu kayıttan hesaplanır. Holdout gösterilmeden önce
// satır yazılır; kayıt yazılamazsa holdout gösterilmez.
//
// Tek sembol:
//   node scripts/experiment_report.cjs --name="EXP-019 Donchian ZEC" --strategy=donchian_momentum.py \
//     --symbol=ZECUSDT --interval=1h --start=2025-01-01 --holdout-from=2026-06-12 \
//     --variants=1 --funding=historical --margin=isolated --leverage=2 --sizing=risk --risk-pct=1
// Çok sembol (paper portföy ile aynı kurallar):
//   node scripts/experiment_report.cjs --strategy=harmonic_scanner_v2.py --symbols=BTCUSDT,ETHUSDT \
//     --intervals=1h,4h --confirm-intervals=4h,1d --confirm-bars=3 --positions=15 --days=540 ...
//
// Ayarlar:
//   --name               deney adı (dosya adı da buradan); içindeki EXP-019 deney numarası olur
//   --exp=EXP-019        deney numarası (addan farklıysa). Kayıtta aynı deneyin çalıştırmaları
//                        bununla eşleşir; yoksa strateji dosyasıyla
//   --strategy           python/strategies altındaki dosya (zorunlu)
//   --symbol --interval  tek sembol (varsayılan periyot 1h)
//   --symbols            çok sembol: virgülle liste ya da sayı (bugünün hacmine göre ilk N; uyarı verir)
//   --intervals --confirm-intervals --confirm-bars --positions --score   çok sembol ayarları
//   --start / --days, --end   test aralığı, UTC gün (bitiş varsayılan dün, dahil)
//   --split=60,20,20     geliştirme / doğrulama / holdout oranı
//   --holdout-from=YYYY-AA-GG   görülmemiş veri o günden başlar (ör. parametrelerin sabitlendiği gün);
//                        --validation-from verilmezse öncesi 60:20 bölünür
//   --variants           denenen varyant sayısı (zorunlu; 20'den fazlaysa sıkı eşikler)
//   --market             futures (varsayılan) | spot. Vadelide fonlama zorunlu; kaldıraç > 1 ise
//                        --margin=isolated zorunlu. Spot'ta kaldıraç ve fonlama yok.
//   --price-source       mumların kaynağı: spot (varsayılan) | futures (Binance USD-M, delist olanlar dahil)
//   --params             strateji parametreleri, JSON
//   --sizing --risk-pct --margin --mmr --funding --funding-bps --leverage --capital
//   --fee-bps --slippage-bps --fill-model --history-bars (varsayılan 500, paper ile aynı)
//   --max-gap-hours      mumlarda bu kadar saatten uzun boşluk: sembol o anda listeden çıkmış sayılır
//                        (delist, yeniden adlandırma, aynı sembolün başka coine verilmesi). Teste uzanan
//                        ilk parça tutulur, ilk boşluktan sonrası atılır (varsayılan kapalı)
//   --allow-short-window çok sembolde strateji sembolün ilk --history-bars mumunda da çalışır, elindeki
//                        kadarını görür (yeni listelenen semboller için; varsayılan: bu mumlar beklenir)
//   --hedge=spot         her vadeli short'un yanında aynı adette spot long (delta-nötr fonlama; çok sembol,
//                        --price-source=futures ile). --funding=historical'da mumların `fr` alanı fonlama
//   --dd-step-pct --dd-cut-pct  düşüş ölçeği (EXP-040; çok sembol, --sizing=risk): portföyün mark zirvesinden
//                        her --dd-step-pct puan düşüşte işlem riski --dd-cut-pct puan azalır (varsayılan kapalı)
//   --max-side-positions aynı yönde (long ya da short) en fazla bu kadar pozisyon (EXP-041; çok sembol,
//                        --positions'tan küçük; varsayılan sınır yok)
//   --metrics=<klasör>   pozisyonlanma verisi (EXP-044; vadeli fiyatla): <klasör>/<SEMBOL>.csv saatlik özetleri
//                        mumlara gla, tta, ttp, oi, oiv, tkr alanları olarak eklenir; dosyası olmayan sembol
//                        çok sembolde atlanır
//   --window-days        örtüşmeyen pencere uzunluğu (varsayılan 45)
//   --neighbors=a,b      parametre komşuluğu: her biri ±%20 (geliştirme + doğrulama)
//   --show-holdout       holdout sonuçlarını göster (protokol: bir kez bak; bakış kayda yazılır)
//   --no-log             çalıştırma kaydına yazma (deneme amaçlı; kriter sonucu "eksik" kalır,
//                        --show-holdout ile kullanılamaz)
//   --log-dir            kayıt klasörü (varsayılan docs/arastirma; testler için)
//   --jobs               paralel çalıştırma (varsayılan tek sembolde 3, çok sembolde 1)
//   --timeout-min        bir çalıştırmanın süre sınırı, dakika (varsayılan 60; büyük portföyde artır)
//   --out                çıktı yolu, uzantısız (varsayılan data/experiments/<ad>_<zaman>)

const fs = require('node:fs');
const path = require('node:path');
const experiment = require('./lib/experiment_report.cjs');
const experimentLog = require('./lib/experiment_log.cjs');

const ROOT = path.resolve(__dirname, '..');

main().catch((error) => {
  console.error(`Deney raporu durdu: ${error.message}`);
  process.exitCode = 1;
});

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const config = experiment.buildExperimentConfig(inputFromArgs(args));
  const timeoutMs = experiment.workerTimeoutMs(args['timeout-min']);
  const logging = args['no-log'] !== 'true';
  if (!logging && config.showHoldout) {
    throw new Error('Holdout\'a bakış kayda yazılmak zorunda: --no-log ile --show-holdout birlikte kullanılamaz.');
  }
  if (config.strategyFile && !fs.existsSync(path.join(ROOT, 'python', 'strategies', config.strategyFile))) {
    throw new Error(`Strateji dosyası yok: python/strategies/${config.strategyFile}`);
  }
  const logPaths = experimentLog.logPaths(args['log-dir'] ? path.resolve(ROOT, args['log-dir']) : undefined);
  let logEntries = null;
  const started = Date.now();
  console.log(`Deney: ${config.name}${config.experimentId ? ` (${config.experimentId})` : ''}`);
  console.log(`Aralık: ${day(config.startTime)} → ${day(config.endTime)}; ${config.segments.map((s) => `${s.label} ${day(s.start)} → ${day(s.end)}`).join(', ')}`);
  console.log(config.showHoldout ? 'Holdout GÖSTERİLECEK (bakış kayda yazılır).' : 'Holdout gizli (göstermek için --show-holdout).');
  if (logging) {
    const read = experimentLog.readLog(logPaths.jsonl);
    logEntries = read.entries;
    console.log(`Çalıştırma kaydı: ${path.relative(ROOT, logPaths.markdown)} (${logEntries.length} satır${read.invalid ? `, okunamayan ${read.invalid} satır atlandı` : ''})`);
  } else {
    console.log('Uyarı: --no-log: bu çalıştırma kayda yazılmayacak; kriter sonucu "eksik" kalır.');
  }

  const report = await experiment.runExperiment(config, { log: (line) => console.log(line), logEntries, timeoutMs });
  const outBase = path.resolve(ROOT, args.out || path.join('data', 'experiments', `${slugify(config.name)}_${stamp(report.generatedAt)}`));
  const reportPath = path.relative(ROOT, `${outBase}.md`).replace(/\\/g, '/');
  // Önce kayıt: holdout'tan türeyen hiçbir sayı kayda yazılmadan dosyaya ya da ekrana çıkmaz.
  if (logging) experimentLog.appendEntry(logPaths, experimentLog.buildEntry(report, { reportPath }));
  fs.mkdirSync(path.dirname(outBase), { recursive: true });
  fs.writeFileSync(`${outBase}.json`, `${JSON.stringify(report, null, 2)}\n`);
  fs.writeFileSync(`${outBase}.md`, experiment.renderMarkdown(report));

  const base = report.scenarios.base.stats;
  console.log('');
  for (const id of ['development', 'validation', 'holdout']) {
    const stats = base[id];
    if (!stats) {
      console.log(`${id.padEnd(12)} gizli`);
      continue;
    }
    console.log(`${id.padEnd(12)} islem=${stats.trades} ortR=${stats.avgR ?? '-'} PF=${stats.profitFactor ?? (stats.noLoss ? 'inf' : '-')} getiri=${stats.returnPct}% dusus=${stats.maxDrawdownPct}%`);
  }
  console.log(`Kriter sonucu: ${report.criteria.verdictLabel}`);
  if (report.history) {
    const view = report.history.holdout;
    if (view.contaminated) console.log(`Uyarı: holdout kirli: ${day(view.firstChangedAt)} tarihinde bakıldı, sonra ayar değişti.`);
    else if (config.showHoldout) console.log(`Holdout'a ${view.viewNumber}. bakış kayda yazıldı.`);
    console.log(`Kayıt: ${path.relative(ROOT, logPaths.markdown)} (bu deneyin ${report.history.priorRuns + 1}. çalıştırması, ${report.history.variants.observed} farklı ayar)`);
  }
  console.log(`Rapor: ${path.relative(ROOT, outBase)}.md / .json (${Math.round((Date.now() - started) / 1000)} sn)`);
}

function inputFromArgs(args) {
  const list = (value) => (value === undefined ? undefined : String(value).split(',').map((item) => item.trim()).filter(Boolean));
  const number = (value) => (value === undefined ? undefined : Number(value));
  const symbols = args.symbols === undefined ? {} : /^\d+$/.test(String(args.symbols))
    ? { symbolCount: Number(args.symbols) }
    : { symbols: list(args.symbols) };
  let params;
  if (args.params !== undefined) {
    try {
      params = JSON.parse(args.params);
    } catch (error) {
      throw new Error(`--params geçerli JSON değil: ${error.message}`);
    }
  }
  return {
    name: args.name,
    experimentId: args.exp,
    strategyFile: args.strategy,
    symbol: args.symbol,
    interval: args.interval,
    ...symbols,
    entryIntervals: list(args.intervals),
    confirmIntervals: list(args['confirm-intervals']),
    confirmBars: number(args['confirm-bars']),
    maxPositions: number(args.positions),
    scoreMode: args.score,
    start: args.start,
    end: args.end,
    days: number(args.days),
    split: list(args.split),
    validationFrom: args['validation-from'],
    holdoutFrom: args['holdout-from'],
    variants: args.variants,
    market: args.market,
    priceSource: args['price-source'],
    params,
    positionSizing: args.sizing,
    riskPerTradePct: number(args['risk-pct']),
    marginMode: args.margin,
    maintenanceMarginPct: number(args.mmr),
    fundingMode: args.funding,
    fundingRateBps: number(args['funding-bps']),
    leverage: number(args.leverage),
    initialCapital: number(args.capital),
    feeBps: number(args['fee-bps']),
    slippageBps: number(args['slippage-bps']),
    fillModel: args['fill-model'],
    historyBars: number(args['history-bars']),
    maxGapHours: number(args['max-gap-hours']),
    allowShortWindow: args['allow-short-window'] === 'true',
    hedge: args.hedge,
    drawdownStepPct: number(args['dd-step-pct']),
    drawdownCutPct: number(args['dd-cut-pct']),
    maxSidePositions: number(args['max-side-positions']),
    metricsDir: args.metrics,
    windowDays: number(args['window-days']),
    neighbors: list(args.neighbors),
    showHoldout: args['show-holdout'] === 'true',
    jobs: number(args.jobs),
  };
}

function parseArgs(values) {
  return Object.fromEntries(values.filter((value) => value.startsWith('--')).map((value) => {
    const [key, ...rest] = value.slice(2).split('=');
    return [key, rest.length ? rest.join('=') : 'true'];
  }));
}

function slugify(value) {
  return String(value).normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/ı/g, 'i').replace(/İ/g, 'I')
    .replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80) || 'deney';
}

function stamp(time) {
  return new Date(time).toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 13);
}

function day(time) {
  return new Date(time).toISOString().slice(0, 10);
}
