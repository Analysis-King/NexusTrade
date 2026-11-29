#!/usr/bin/env node

// Standart deney raporu (F1-4). Protokol: docs/03-ARASTIRMA-PROTOKOLU.md; yöntem:
// scripts/lib/experiment_report.cjs.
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
//   --name               deney adı (dosya adı da buradan)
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
//   --params             strateji parametreleri, JSON
//   --sizing --risk-pct --margin --mmr --funding --funding-bps --leverage --capital
//   --fee-bps --slippage-bps --fill-model --history-bars (varsayılan 500, paper ile aynı)
//   --window-days        örtüşmeyen pencere uzunluğu (varsayılan 45)
//   --neighbors=a,b      parametre komşuluğu: her biri ±%20 (geliştirme + doğrulama)
//   --show-holdout       holdout sonuçlarını göster (protokol: bir kez bak, kayda yaz)
//   --jobs               paralel çalıştırma (varsayılan tek sembolde 3, çok sembolde 1)
//   --out                çıktı yolu, uzantısız (varsayılan data/experiments/<ad>_<zaman>)

const fs = require('node:fs');
const path = require('node:path');
const experiment = require('./lib/experiment_report.cjs');

const ROOT = path.resolve(__dirname, '..');

main().catch((error) => {
  console.error(`Deney raporu durdu: ${error.message}`);
  process.exitCode = 1;
});

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const config = experiment.buildExperimentConfig(inputFromArgs(args));
  if (config.strategyFile && !fs.existsSync(path.join(ROOT, 'python', 'strategies', config.strategyFile))) {
    throw new Error(`Strateji dosyası yok: python/strategies/${config.strategyFile}`);
  }
  const started = Date.now();
  console.log(`Deney: ${config.name}`);
  console.log(`Aralık: ${day(config.startTime)} → ${day(config.endTime)}; ${config.segments.map((s) => `${s.label} ${day(s.start)} → ${day(s.end)}`).join(', ')}`);
  console.log(config.showHoldout ? 'Holdout GÖSTERİLECEK.' : 'Holdout gizli (göstermek için --show-holdout).');

  const report = await experiment.runExperiment(config, { log: (line) => console.log(line) });
  const outBase = path.resolve(ROOT, args.out || path.join('data', 'experiments', `${slugify(config.name)}_${stamp(report.generatedAt)}`));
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
