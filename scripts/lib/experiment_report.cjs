// Standart deney raporu (F1-4). Protokol: docs/03-ARASTIRMA-PROTOKOLU.md.
//
// Yöntem:
// - Strateji, paper ile aynı çekirdekte (tek sembol: worker `backtest`, execution_core.py; çok sembol:
//   worker `portfolio_backtest`, portfolio_core.py) seçilen aralıkta bir kez baştan sona çalışır.
//   Strateji her adımda sadece o ana kadarki mumları görür; giriş sonraki mumun açılışında.
// - Sonuç zaman sırasına göre üç parçaya bölünür: geliştirme, doğrulama, holdout. İşlem, çıkış
//   zamanının düştüğü parçaya yazılır; böylece bir parçanın metrikleri sonraki parçaların fiyatlarını
//   hiç kullanmaz. Düşüş ve getiri o parçanın sermaye eğrisinden.
// - Örtüşmeyen pencereler (varsayılan 45 gün) her parçanın içinde kesilir; pencere parça sınırını
//   geçmez. Yarıdan kısa son pencere pozitif pencere oranına girmez.
// - Maliyet senaryoları: komisyon ve kayma ×1, ×0, ×1,5, ×2 (fonlama değişmez).
// - Holdout varsayılan olarak gizli: rapor (JSON dahil) holdout'tan türeyen hiçbir sayı içermez.
//   `showHoldout` ile gösterilir; protokole göre holdout'a bir kez bakılır.
// - Kriterler protokolün 4. bölümünden; 20'den fazla varyant denendiyse sıkı eşikler.
// - Çalıştırma kaydı (F1-5, experiment_log.cjs): holdout'a kaç kez bakıldığı ve görüldükten sonra
//   ayarın değişip değişmediği kayıttan hesaplanır; varyant sayısı beyan ile kayıttaki farklı ayar
//   sayısının büyüğüdür. Kayıt kapalıysa (history = null) "holdout görülmemiş" kriteri ölçülmez.
'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const portfolio = require('./paper_portfolio.cjs');
const experimentLog = require('./experiment_log.cjs');

const ROOT = path.resolve(__dirname, '..', '..');
const DAY = 86_400_000;
const HOUR = 3_600_000;
const REPORT_KIND = 'nexustrade.experiment_report';
const REPORT_VERSION = 1;
const SEGMENT_IDS = ['development', 'validation', 'holdout'];
const SEGMENT_LABELS = {
  development: 'Geliştirme',
  validation: 'Doğrulama',
  holdout: 'Holdout',
  inSample: 'Geliştirme + doğrulama',
  all: 'Tüm dönem',
};
const COST_SCENARIOS = [
  { id: 'base', label: 'Maliyet ×1', multiplier: 1 },
  { id: 'cost0', label: 'Komisyon ve kayma yok', multiplier: 0 },
  { id: 'cost15', label: 'Maliyet ×1,5', multiplier: 1.5 },
  { id: 'cost20', label: 'Maliyet ×2', multiplier: 2 },
];
const DEFAULT_FRACTIONS = [60, 20, 20];
const DEFAULT_WINDOW_DAYS = 45;
const DEFAULT_HISTORY_BARS = 500;
const DEFAULT_WORKER_TIMEOUT_MIN = 60;
// setTimeout 2^31 - 1 ms'den uzun süreyi hemen çalıştırır; 7 gün bunun çok altında.
const MAX_WORKER_TIMEOUT_MIN = 7 * 24 * 60;
const NEIGHBOR_STEP = 0.2;
const MARKETS = ['futures', 'spot'];
const PRICE_SOURCES = ['spot', 'futures'];
const HEDGES = ['none', 'spot'];
const FILL_MODELS = ['pessimistic_ohlc', 'close_next_open'];
const THRESHOLDS = {
  inSampleTrades: 100,
  holdoutTrades: 30,
  holdoutPf: 1.2,
  positiveWindowPct: 60,
  drawdownRatio: 1.5,
  strictVariants: 20,
  strictHoldoutPf: 1.4,
  strictTotalTrades: 200,
};

// ── Ayarlar ────────────────────────────────────────────────────

/** YYYY-AA-GG → o günün UTC 00:00'ı (ms). */
function parseDay(value, name) {
  const text = String(value ?? '').trim();
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  const time = match ? Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])) : NaN;
  if (!match || new Date(time).toISOString().slice(0, 10) !== text) {
    throw new Error(`${name} YYYY-AA-GG biçiminde geçerli bir tarih olmalı: ${value}`);
  }
  return time;
}

/** Komut satırı ayarlarından doğrulanmış deney ayarı. */
function buildExperimentConfig(input, now = Date.now()) {
  const strategyFile = input.strategyFile ? normalizeStrategyFile(input.strategyFile) : null;
  if (!strategyFile && !input.strategyCode) throw new Error('Strateji dosyası gerekli (--strategy).');

  const listed = Array.isArray(input.symbols) ? input.symbols.map((s) => String(s).trim().toUpperCase()).filter(Boolean) : [];
  const symbolCount = input.symbolCount !== undefined ? Math.floor(Number(input.symbolCount)) : 0;
  const mode = listed.length || symbolCount ? 'portfolio' : 'single';
  if (mode === 'single' && !input.symbol) throw new Error('Sembol gerekli: --symbol=ZECUSDT (çok sembol için --symbols).');
  if (input.symbolCount !== undefined && !(symbolCount > 0)) throw new Error('Sembol sayısı 0\'dan büyük olmalı.');

  const variants = Number(input.variants);
  if (input.variants === undefined || input.variants === '' || !Number.isInteger(variants) || variants < 1) {
    throw new Error('Denenen varyant sayısı gerekli: --variants=<sayı> (protokol 4. bölüm). '
      + 'Bu ayar dahil şimdiye kadar denenen ayar sayısını yaz.');
  }
  const market = String(input.market || 'futures');
  if (!MARKETS.includes(market)) throw new Error(`Bilinmeyen piyasa: ${market} (${MARKETS.join(', ')})`);
  // Mumların kaynağı (EXP-026). Varsayılan spot (eski davranış); vadeli kontratın spot karşılığı yoksa ya da
  // spot'ta çok daha eskiyse vadeli mumlar gerekir.
  const priceSource = String(input.priceSource || 'spot');
  if (!PRICE_SOURCES.includes(priceSource)) throw new Error(`Bilinmeyen fiyat kaynağı: ${priceSource} (${PRICE_SOURCES.join(', ')})`);
  if (priceSource === 'futures' && market === 'spot') throw new Error('Spot piyasada vadeli fiyat olmaz: --price-source=futures sadece --market=futures ile.');
  // Pencere kuralı (EXP-026): portföyde strateji normalde sembolün ilk `historyBars` mumunda çalışmaz. Yeni
  // listelenen sembolde ilk günlerde karar gerekiyorsa kapatılır; strateji o mumlarda elindeki kadarını görür.
  const requireFullWindow = !input.allowShortWindow;
  if (!requireFullWindow && mode === 'single') throw new Error('--allow-short-window sadece çok sembolde (tek sembolde pencere kuralı yok).');
  // Spot bacağı (EXP-027): her vadeli short'un yanında aynı adette spot long; ikisi birlikte açılıp kapanır
  // (delta-nötr fonlama). Vadeli bacak vadeli mumlarından, spot bacağı spot mumlarından.
  const hedge = String(input.hedge || 'none');
  if (!HEDGES.includes(hedge)) throw new Error(`Bilinmeyen hedge: ${hedge} (${HEDGES.join(', ')})`);
  if (hedge === 'spot' && (mode === 'single' || priceSource !== 'futures')) {
    throw new Error('--hedge=spot sadece çok sembolde ve vadeli fiyatla (--market=futures --price-source=futures).');
  }
  if (input.fillModel && !FILL_MODELS.includes(String(input.fillModel))) {
    throw new Error(`Bilinmeyen dolum modeli: ${input.fillModel} (${FILL_MODELS.join(', ')})`);
  }

  // Büyüklük ve maliyet ayarları paper portföy ile aynı doğrulamadan geçer.
  const entryIntervals = mode === 'single' ? [String(input.interval || '1h')] : (input.entryIntervals || ['1h']);
  const base = portfolio.buildConfig({
    strategyFile: strategyFile || undefined,
    strategyCode: input.strategyCode,
    params: input.params,
    entryIntervals,
    confirmIntervals: mode === 'single' ? [] : input.confirmIntervals,
    confirmBars: input.confirmBars,
    maxPositions: input.maxPositions,
    portfolioLeverage: input.leverage,
    initialCapital: input.initialCapital,
    feeBps: input.feeBps,
    slippageBps: input.slippageBps,
    scoreMode: input.scoreMode,
    maxHistoryBars: input.historyBars ?? DEFAULT_HISTORY_BARS,
    positionSizing: input.positionSizing,
    riskPerTradePct: input.riskPerTradePct,
    marginMode: input.marginMode,
    maintenanceMarginPct: input.maintenanceMarginPct,
    fundingMode: input.fundingMode,
    fundingRateBps: input.fundingRateBps,
  });
  const params = { ...base.params };
  // Tek sembolde kaldıraç çekirdeğe strateji parametresi olarak gider (portföyde istekle).
  if (mode === 'single' && input.leverage !== undefined) params.leverage = base.portfolioLeverage;

  const range = resolveRange(input, now);
  const segments = splitRange({
    startTime: range.startTime,
    endTime: range.endTime,
    fractions: input.split,
    validationFrom: input.validationFrom,
    holdoutFrom: input.holdoutFrom,
  });
  const windowDays = input.windowDays === undefined ? DEFAULT_WINDOW_DAYS : Number(input.windowDays);
  if (!(windowDays > 0)) throw new Error('Pencere uzunluğu (gün) 0\'dan büyük olmalı.');
  const neighbors = [...new Set((input.neighbors || []).map((name) => String(name).trim()).filter(Boolean))];
  const maxGapHours = input.maxGapHours === undefined || input.maxGapHours === null || input.maxGapHours === ''
    ? null : Number(input.maxGapHours);
  if (maxGapHours !== null) {
    const longest = Math.max(...base.intervals.map((interval) => portfolio.intervalMs(interval)));
    if (!(maxGapHours * HOUR > longest)) {
      throw new Error(`Veri boşluğu sınırı (--max-gap-hours) en uzun periyottan (${longest / HOUR} saat) uzun olmalı.`);
    }
  }

  // Düşüş ölçeği (EXP-040): portföyün mark zirvesinden her `drawdownStepPct` puan düşüşte işlem riski
  // `drawdownCutPct` puan azalır (turtle'ın para yönetimi kuralı). Sadece çok sembolde, risk bazlı büyüklükte.
  const given = (value) => value !== undefined && value !== null && value !== '';
  if (given(input.drawdownStepPct) !== given(input.drawdownCutPct)) throw new Error('--dd-step-pct ve --dd-cut-pct birlikte verilmeli.');
  const drawdownStepPct = given(input.drawdownStepPct) ? Number(input.drawdownStepPct) : null;
  const drawdownCutPct = given(input.drawdownCutPct) ? Number(input.drawdownCutPct) : null;
  if (drawdownStepPct !== null) {
    if (!(drawdownStepPct > 0 && drawdownStepPct < 100) || !(drawdownCutPct > 0 && drawdownCutPct <= 100)) {
      throw new Error("Düşüş ölçeği: --dd-step-pct 0-100 arası, --dd-cut-pct 0'dan büyük ve en fazla 100 olmalı.");
    }
    if (mode === 'single' || base.params.position_sizing !== 'risk') throw new Error('Düşüş ölçeği (--dd-step-pct) sadece çok sembolde ve --sizing=risk ile.');
  }

  // Yön sınırı (EXP-041): aynı yönde en fazla bu kadar açık + bekleyen giriş. Sadece çok sembolde.
  const maxSidePositions = given(input.maxSidePositions) ? Number(input.maxSidePositions) : null;
  if (maxSidePositions !== null) {
    if (mode === 'single' || !Number.isInteger(maxSidePositions) || maxSidePositions < 1 || maxSidePositions >= base.maxPositions) {
      throw new Error('Yön sınırı (--max-side-positions) sadece çok sembolde; 1 ile pozisyon sayısı arasında (hariç) tam sayı olmalı.');
    }
  }

  // Pozisyonlanma metrikleri (EXP-044): sembol başına saatlik özet dosyası (`<klasör>/<SEMBOL>.csv`); mumlara
  // gla, tta, ttp, oi, oiv, tkr eklenir. Veri vadeli piyasanın, özet saatlik.
  const metricsDir = given(input.metricsDir) ? path.resolve(String(input.metricsDir)) : null;
  if (metricsDir !== null) {
    if (market !== 'futures' || priceSource !== 'futures') {
      throw new Error('Pozisyonlanma verisi (--metrics) sadece vadeli fiyatla: --market=futures --price-source=futures.');
    }
    if (base.intervals.some((interval) => portfolio.intervalMs(interval) % HOUR !== 0)) {
      throw new Error('Pozisyonlanma verisi (--metrics) saatlik özetle çalışır: periyotlar saatin katı olmalı.');
    }
  }

  const name = String(input.name || '').trim() || defaultName(strategyFile, mode, input.symbol, listed, symbolCount);
  return {
    name,
    experimentId: experimentLog.experimentId(name, input.experimentId),
    mode,
    market,
    priceSource,
    strategyFile,
    strategyCode: input.strategyCode ? String(input.strategyCode) : null,
    symbol: mode === 'single' ? String(input.symbol).trim().toUpperCase() : null,
    symbols: listed,
    symbolCount: listed.length ? listed.length : symbolCount,
    symbolSource: mode === 'single' ? 'single' : listed.length ? 'list' : 'volume_today',
    entryIntervals: base.entryIntervals,
    confirmIntervals: base.confirmIntervals,
    intervals: base.intervals,
    confirmBars: base.confirmBars,
    maxPositions: base.maxPositions,
    scoreMode: base.scoreMode,
    leverage: base.portfolioLeverage,
    leverageGiven: input.leverage !== undefined,
    initialCapital: base.initialCapital,
    feeBps: base.feeBps,
    slippageBps: base.slippageBps,
    fillModel: input.fillModel ? String(input.fillModel) : null,
    historyBars: base.maxHistoryBars,
    requireFullWindow,
    hedge,
    maxGapHours,
    drawdownStepPct,
    drawdownCutPct,
    maxSidePositions,
    metricsDir,
    params,
    startTime: range.startTime,
    endTime: range.endTime,
    segments,
    windowDays,
    variants,
    strict: variants > THRESHOLDS.strictVariants,
    showHoldout: Boolean(input.showHoldout),
    neighbors,
    jobs: Math.max(1, Math.floor(Number(input.jobs) || (mode === 'single' ? 3 : 1))),
  };
}

function normalizeStrategyFile(value) {
  const name = String(value).trim().replace(/\\/g, '/').replace(/^python\/strategies\//, '');
  if (!/^[\w.-]+\.py$/.test(name)) throw new Error(`Strateji dosyası python/strategies altında bir .py olmalı: ${value}`);
  return name;
}

function defaultName(strategyFile, mode, symbol, listed, count) {
  const strategy = String(strategyFile || 'inline').replace(/\.py$/, '');
  const where = mode === 'single' ? String(symbol).toUpperCase() : `${listed.length || count} sembol`;
  return `${strategy} ${where}`;
}

/** Test aralığı: [başlangıç günü 00:00, bitiş günü 23:59:59.999] UTC. Bitiş varsayılan dün. */
function resolveRange(input, now) {
  const todayStart = Math.floor(now / DAY) * DAY;
  const endTime = input.end ? parseDay(input.end, 'Bitiş (--end)') + DAY - 1 : todayStart - 1;
  if (endTime >= now) throw new Error('Bitiş tarihi bugünden önce olmalı (kapanmış mumlar).');
  let startTime;
  if (input.start) startTime = parseDay(input.start, 'Başlangıç (--start)');
  else if (input.days !== undefined) {
    const days = Number(input.days);
    if (!(days >= 1) || !Number.isInteger(days)) throw new Error('Gün sayısı (--days) pozitif tam sayı olmalı.');
    startTime = endTime + 1 - days * DAY;
  } else throw new Error('Test aralığı gerekli: --start=YYYY-AA-GG ya da --days=<gün>.');
  if (startTime >= endTime) throw new Error('Başlangıç bitişten önce olmalı.');
  return { startTime, endTime };
}

/**
 * Zaman sırasına göre üç örtüşmeyen parça. `holdoutFrom` verilirse holdout o günden bitişe;
 * `validationFrom` verilmezse holdout öncesi geliştirme:doğrulama oranıyla (varsayılan 60:20) bölünür.
 */
function splitRange({ startTime, endTime, fractions, validationFrom, holdoutFrom }) {
  const parts = normalizeFractions(fractions);
  const span = endTime - startTime + 1;
  const day = (value) => Math.round(value / DAY) * DAY;
  let validationStart;
  let holdoutStart;
  if (holdoutFrom !== undefined && holdoutFrom !== null && holdoutFrom !== '') {
    holdoutStart = parseDay(holdoutFrom, 'Holdout başlangıcı (--holdout-from)');
    if (!(holdoutStart > startTime && holdoutStart <= endTime)) {
      throw new Error('Holdout başlangıcı test aralığının içinde olmalı (başlangıçtan sonra, bitişten önce).');
    }
    validationStart = validationFrom
      ? parseDay(validationFrom, 'Doğrulama başlangıcı (--validation-from)')
      : startTime + day((holdoutStart - startTime) * parts[0] / (parts[0] + parts[1]));
  } else {
    if (validationFrom) throw new Error('--validation-from sadece --holdout-from ile kullanılır.');
    validationStart = startTime + day(span * parts[0]);
    holdoutStart = startTime + day(span * (parts[0] + parts[1]));
  }
  if (!(startTime < validationStart && validationStart < holdoutStart && holdoutStart <= endTime)) {
    throw new Error('Veri bölümü geçersiz: her parça en az bir gün olmalı (geliştirme < doğrulama < holdout).');
  }
  const bounds = [
    ['development', startTime, validationStart - 1],
    ['validation', validationStart, holdoutStart - 1],
    ['holdout', holdoutStart, endTime],
  ];
  return bounds.map(([id, start, end]) => ({
    id,
    label: SEGMENT_LABELS[id],
    start,
    end,
    days: round((end - start + 1) / DAY, 2),
  }));
}

function normalizeFractions(fractions) {
  const values = (fractions === undefined || fractions === null ? DEFAULT_FRACTIONS : fractions).map(Number);
  if (values.length !== 3 || values.some((value) => !(value > 0))) {
    throw new Error('Veri bölümü üç pozitif sayı olmalı: --split=60,20,20');
  }
  const total = values.reduce((sum, value) => sum + value, 0);
  return values.map((value) => value / total);
}

/**
 * Protokol kuralları (3. bölüm). Çalıştırmadan önce, strateji varsayılanları çözüldükten sonra:
 * kaldıraç stratejinin kendi parametresinden de gelebilir.
 */
function checkProtocol(config, leverage) {
  const params = config.params || {};
  const funding = params.funding_mode || 'none';
  if (config.market === 'spot') {
    if (funding !== 'none') throw new Error('Spot piyasada fonlama yok: --funding ayarını kaldır ya da --market=futures kullan.');
    if (leverage > 1) throw new Error(`Spot piyasada kaldıraç yok (kaldıraç ${leverage}x): --leverage=1 ya da --market=futures.`);
    return;
  }
  if (funding === 'none') {
    throw new Error('Vadeli işlemde fonlama dahil edilmeli (protokol 3. bölüm): --funding=historical '
      + '(Binance geçmişi) ya da --funding=fixed. Spot hedefleniyorsa --market=spot.');
  }
  if (leverage > 1 && params.margin_mode !== 'isolated') {
    throw new Error(`Kaldıraçlı sonuç (${leverage}x) likidasyon modeli olmadan raporlanmaz (protokol 3. bölüm): --margin=isolated.`);
  }
}

/**
 * Parametre komşuluğu: ±%20. Tam sayı parametre (Python tipi `int`) yuvarlanır, değişmezse ±1.
 * Tip bilinmiyorsa değerden tahmin edilir (JSON'da 2.0 ile 2 ayırt edilemez).
 */
function neighborValues(name, value, type = null) {
  const number = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  if (type === 'bool' || !Number.isFinite(number)) throw new Error(`Komşuluk parametresi sayı değil: ${name}=${JSON.stringify(value)}`);
  if (number === 0) throw new Error(`Komşuluk parametresi 0: ${name} (±%20 değiştirmez)`);
  const integer = type ? type === 'int' : Number.isInteger(number);
  return [1 - NEIGHBOR_STEP, 1 + NEIGHBOR_STEP].map((factor) => {
    let next = number * factor;
    if (integer) {
      next = Math.round(next);
      if (next === number) next = number + (factor < 1 ? -1 : 1) * Math.sign(number);
    } else {
      next = Number(next.toPrecision(10));
    }
    return next;
  });
}

/** Çalıştırılacak senaryolar: maliyet senaryoları ve komşuluk varyantları (maliyet ×1). */
function planRuns(config, resolvedParams, paramTypes = {}) {
  const runs = COST_SCENARIOS.map((scenario) => ({
    id: scenario.id,
    kind: 'cost',
    label: scenario.label,
    multiplier: scenario.multiplier,
    feeBps: round(config.feeBps * scenario.multiplier, 6),
    slippageBps: round(config.slippageBps * scenario.multiplier, 6),
    params: config.params,
  }));
  for (const name of config.neighbors) {
    if (!(name in resolvedParams)) throw new Error(`Komşuluk parametresi stratejide yok: ${name}`);
    const values = neighborValues(name, resolvedParams[name], paramTypes[name] || null);
    values.forEach((value, index) => {
      runs.push({
        id: `neighbor_${name}_${index === 0 ? 'down' : 'up'}`,
        kind: 'neighbor',
        label: `${name}=${value}`,
        param: name,
        baseValue: resolvedParams[name],
        value,
        multiplier: 1,
        feeBps: config.feeBps,
        slippageBps: config.slippageBps,
        params: { ...config.params, [name]: value },
      });
    });
  }
  return runs;
}

// ── Metrikler ──────────────────────────────────────────────────

/**
 * Portföy motoru sermaye noktasını mumun kapanışından 1 ms sonraya (`t + periyot`, sonraki mumun açılışı)
 * damgalıyor, tek sembol motoru mumun açılış zamanına. `periodStats` noktayı zamanına göre kestiği için
 * portföyde bloğun son mumu (ve test sonu kapanışları) bloğun dışında kalıyordu (EXP-036'da bulundu:
 * 2023'ün son mumunda TRB'nin geri dönüşü blok getirisini ~20 puan yüksek gösterdi). Portföy noktaları 1 ms
 * geri alınır: nokta temsil ettiği mumun kapanış anına düşer. Son nokta test sonu kapanışlarından önceki
 * piyasa değeri; `finalEquity` (kapanışlardan sonraki sermaye) verilirse aynı zamanla sona eklenir, böylece
 * dönem sonu sermayesi = başlangıç + işlemlerin net toplamı.
 */
function portfolioEquity(curve, finalEquity = null) {
  const out = (curve || []).map((point) => ({ ...point, t: Number(point.t) - 1 }));
  const final = Number(finalEquity);
  if (out.length && finalEquity !== null && Number.isFinite(final)) out.push({ t: out[out.length - 1].t, value: round(final, 2) });
  return out;
}

/** Bir zaman aralığının metrikleri. İşlem çıkış zamanına göre; sermaye eğrisi [start, end]. */
function periodStats(trades, equity, range, initialCapital) {
  const rows = trades.filter((trade) => Number(trade.exitTime) >= range.start && Number(trade.exitTime) <= range.end);
  const pnls = rows.map((trade) => Number(trade.netPnl) || 0);
  const grossProfit = pnls.filter((pnl) => pnl > 0).reduce((sum, pnl) => sum + pnl, 0);
  const grossLoss = Math.abs(pnls.filter((pnl) => pnl < 0).reduce((sum, pnl) => sum + pnl, 0));
  const rValues = rows.map((trade) => trade.rMultiple).filter((value) => value !== null && value !== undefined && Number.isFinite(Number(value))).map(Number);

  let startEquity = Number(initialCapital);
  let endEquity = null;
  let peak = null;
  let maxDrawdown = 0;
  for (const point of equity) {
    const t = Number(point.t);
    const value = Number(point.value);
    if (t < range.start) {
      startEquity = value;
      continue;
    }
    if (t > range.end) break;
    if (peak === null) peak = startEquity;
    peak = Math.max(peak, value);
    if (peak > 0) maxDrawdown = Math.max(maxDrawdown, (peak - value) / peak * 100);
    endEquity = value;
  }
  if (endEquity === null) endEquity = startEquity;
  const days = (range.end - range.start + 1) / DAY;
  const returnPct = startEquity > 0 ? (endEquity / startEquity - 1) * 100 : 0;
  return {
    start: range.start,
    end: range.end,
    days: round(days, 2),
    trades: rows.length,
    long: rows.filter((trade) => trade.side === 'long').length,
    short: rows.filter((trade) => trade.side === 'short').length,
    wins: pnls.filter((pnl) => pnl > 0).length,
    losses: pnls.filter((pnl) => pnl < 0).length,
    winRatePct: rows.length ? round(pnls.filter((pnl) => pnl > 0).length / rows.length * 100, 2) : null,
    grossProfit: round(grossProfit, 2),
    grossLoss: round(grossLoss, 2),
    profitFactor: grossLoss > 0 ? round(grossProfit / grossLoss, 3) : null,
    noLoss: rows.length > 0 && grossLoss === 0 && grossProfit > 0,
    netPnl: round(pnls.reduce((sum, pnl) => sum + pnl, 0), 2),
    rTrades: rValues.length,
    avgR: rValues.length ? round(rValues.reduce((sum, value) => sum + value, 0) / rValues.length, 4) : null,
    totalR: rValues.length ? round(rValues.reduce((sum, value) => sum + value, 0), 3) : null,
    liquidations: rows.filter((trade) => trade.reason === 'liquidation').length,
    endOfTest: rows.filter((trade) => trade.reason === 'end_of_test').length,
    fundingFees: round(rows.reduce((sum, trade) => sum + (Number(trade.fundingFee) || 0), 0), 2),
    fees: round(rows.reduce((sum, trade) => sum + (Number(trade.feePaid ?? trade.fees) || 0), 0), 2),
    startEquity: round(startEquity, 2),
    endEquity: round(endEquity, 2),
    returnPct: round(returnPct, 3),
    dailyReturnPct: round(compoundDaily(returnPct, days), 4),
    maxDrawdownPct: round(maxDrawdown, 3),
  };
}

/** PF > eşik mi (zarar yoksa ve kâr varsa sonsuz sayılır). */
function pfAbove(stats, threshold, inclusive = false) {
  if (!stats || !stats.trades) return false;
  if (stats.profitFactor === null) return stats.noLoss;
  return inclusive ? stats.profitFactor >= threshold : stats.profitFactor > threshold;
}

/** Senaryonun gösterilen parçalardaki metrikleri. */
function scenarioStats(run, segments, config) {
  const shown = shownSegments(segments, config);
  const out = {};
  for (const segment of shown) out[segment.id] = periodStats(run.trades, run.equity, segment, config.initialCapital);
  const development = segments.find((segment) => segment.id === 'development');
  const validation = segments.find((segment) => segment.id === 'validation');
  out.inSample = periodStats(run.trades, run.equity, { start: development.start, end: validation.end }, config.initialCapital);
  if (config.showHoldout) out.all = periodStats(run.trades, run.equity, { start: config.startTime, end: config.endTime }, config.initialCapital);
  return out;
}

function shownSegments(segments, config) {
  return segments.filter((segment) => segment.id !== 'holdout' || config.showHoldout);
}

/** Örtüşmeyen pencereler; her parçanın içinde kesilir. */
function windowTable(run, segments, config) {
  const windowMs = config.windowDays * DAY;
  const rows = [];
  for (const segment of shownSegments(segments, config)) {
    for (let start = segment.start; start <= segment.end; start += windowMs) {
      const end = Math.min(start + windowMs - 1, segment.end);
      const stats = periodStats(run.trades, run.equity, { start, end }, config.initialCapital);
      const length = end - start + 1;
      rows.push({
        no: rows.length + 1,
        segment: segment.id,
        start,
        end,
        days: stats.days,
        partial: length < windowMs,
        eligible: length >= windowMs / 2,
        positive: stats.returnPct > 0,
        trades: stats.trades,
        avgR: stats.avgR,
        profitFactor: stats.profitFactor,
        noLoss: stats.noLoss,
        returnPct: stats.returnPct,
        maxDrawdownPct: stats.maxDrawdownPct,
      });
    }
  }
  const summarize = (list) => {
    const eligible = list.filter((row) => row.eligible);
    const positive = eligible.filter((row) => row.positive).length;
    return { eligible: eligible.length, positive, pct: eligible.length ? round(positive / eligible.length * 100, 1) : null };
  };
  const bySegment = {};
  for (const segment of shownSegments(segments, config)) bySegment[segment.id] = summarize(rows.filter((row) => row.segment === segment.id));
  bySegment.inSample = summarize(rows.filter((row) => row.segment !== 'holdout'));
  return { days: config.windowDays, rows, bySegment, overall: summarize(rows) };
}

// ── Kriterler ve tuzaklar ──────────────────────────────────────

const STATUS_LABELS = {
  pass: '✓ geçti',
  fail: '✗ kaldı',
  hidden: 'gizli (holdout)',
  not_measured: 'ölçülmedi',
  na: 'uygulanmaz',
};

/** Protokol 4. bölüm: "İleriye dönük teste hazır" kriterleri. */
function evaluateCriteria({ config, scenarios, windows, neighbors, history = null }) {
  const base = scenarios.base;
  const stressed = scenarios.cost15;
  const holdout = base.holdout;
  const strict = config.strict;
  const rows = [];
  const add = (id, metric, threshold, value, status, note = null) => rows.push({ id, metric, threshold, value, status, note });
  const hidden = !config.showHoldout;

  add('in_sample_trades', 'Kapanan işlem (geliştirme + doğrulama)', `≥ ${THRESHOLDS.inSampleTrades}`,
    base.inSample.trades, base.inSample.trades >= THRESHOLDS.inSampleTrades ? 'pass' : 'fail');
  if (strict) {
    const total = hidden ? null : base.all.trades;
    add('total_trades', 'Toplam kapanan işlem (20+ varyant)', `≥ ${THRESHOLDS.strictTotalTrades}`, total,
      hidden ? 'hidden' : total >= THRESHOLDS.strictTotalTrades ? 'pass' : 'fail');
  }
  add('holdout_trades', 'Kapanan işlem (holdout)', `≥ ${THRESHOLDS.holdoutTrades}`, hidden ? null : holdout.trades,
    hidden ? 'hidden' : holdout.trades >= THRESHOLDS.holdoutTrades ? 'pass' : 'fail');

  const rCheck = (stats) => {
    if (hidden) return ['hidden', null];
    if (!stats.trades) return ['fail', 'işlem yok'];
    if (stats.avgR === null) return ['not_measured', 'R yok: girişte SL\'si olmayan işlemler R ile değerlendirilemez'];
    if (stats.rTrades < stats.trades) return [stats.avgR > 0 ? 'pass' : 'fail', `${stats.trades - stats.rTrades} işlemin R'si yok`];
    return [stats.avgR > 0 ? 'pass' : 'fail', null];
  };
  let [status, note] = rCheck(holdout);
  add('holdout_avg_r', 'Holdout ort. R (maliyet sonrası)', '> 0', hidden ? null : holdout.avgR, status, note);
  [status, note] = rCheck(stressed.holdout);
  add('holdout_avg_r_cost15', 'Holdout ort. R, maliyet ×1,5', '> 0', hidden ? null : stressed.holdout.avgR, status, note);

  const pfThreshold = strict ? THRESHOLDS.strictHoldoutPf : THRESHOLDS.holdoutPf;
  add('holdout_pf', 'Holdout profit factor', `≥ ${pfThreshold}`, hidden ? null : holdout.profitFactor,
    hidden ? 'hidden' : pfAbove(holdout, pfThreshold, true) ? 'pass' : 'fail',
    hidden ? null : !holdout.trades ? 'işlem yok' : holdout.noLoss ? 'zararlı işlem yok' : null);

  const windowSummary = windows.overall;
  add('positive_windows', `Pozitif pencere oranı (${config.windowDays} gün, örtüşmeyen)`, `≥ %${THRESHOLDS.positiveWindowPct}`,
    windowSummary.pct, windowSummary.eligible === 0 ? 'not_measured' : windowSummary.pct >= THRESHOLDS.positiveWindowPct ? 'pass' : 'fail',
    hidden ? 'holdout pencereleri hariç' : null);

  if (hidden) {
    add('holdout_drawdown', 'Holdout en büyük düşüş', `≤ geliştirme × ${THRESHOLDS.drawdownRatio}`, null, 'hidden');
  } else {
    const limit = base.development.maxDrawdownPct * THRESHOLDS.drawdownRatio;
    add('holdout_drawdown', 'Holdout en büyük düşüş', `≤ geliştirme × ${THRESHOLDS.drawdownRatio} (%${round(limit, 2)})`,
      holdout.maxDrawdownPct, holdout.maxDrawdownPct <= limit ? 'pass' : 'fail');
  }

  if (!neighbors.length) {
    add('neighbors', 'Parametre komşuluğu (±%20, geliştirme + doğrulama)', 'PF > 1', null, 'not_measured', '--neighbors ile ana parametreleri ver');
  } else {
    const failing = neighbors.filter((row) => !pfAbove(row.stats, 1));
    add('neighbors', 'Parametre komşuluğu (±%20, geliştirme + doğrulama)', 'PF > 1',
      `${neighbors.length - failing.length}/${neighbors.length}`, failing.length ? 'fail' : 'pass',
      failing.length ? `PF ≤ 1: ${failing.map((row) => row.label).join(', ')}` : null);
  }

  if (config.market === 'spot') {
    const shorts = (config.showHoldout ? base.all : base.inSample).short;
    add('spot_long_only', 'Canlıda yapılabilirlik (spot: sadece long)', 'short = 0', shorts, shorts === 0 ? 'pass' : 'fail');
  } else {
    add('spot_long_only', 'Canlıda yapılabilirlik (spot: sadece long)', 'short = 0', null, 'na', 'vadeli işlem');
  }

  // Protokol 2. bölüm: holdout'a bir kez bakılır; görüldükten sonra ayar değişirse holdout değildir.
  const unseenMetric = 'Holdout görülmemiş (protokol 2. bölüm)';
  const unseenThreshold = 'görüldükten sonra ayar değişmedi';
  if (!history) {
    add('unseen_holdout', unseenMetric, unseenThreshold, null, 'not_measured', 'çalıştırma kaydı kapalı (--no-log)');
  } else {
    const view = history.holdout;
    const value = `${view.priorViews} önceki bakış`;
    if (view.contaminated) {
      add('unseen_holdout', unseenMetric, unseenThreshold, value, 'fail',
        `${isoDay(view.firstChangedAt)} tarihinde bakıldı, sonra ayar değişti; tek görülmemiş veri ileriye dönük paper test`);
    } else {
      add('unseen_holdout', unseenMetric, unseenThreshold, value, 'pass', view.priorViews ? priorViewsNote(view) : null);
    }
  }

  const failed = rows.filter((row) => row.status === 'fail');
  const open = rows.filter((row) => row.status === 'hidden' || row.status === 'not_measured');
  const verdict = failed.length ? 'fail' : open.length ? 'incomplete' : 'pass';
  const verdictLabel = {
    fail: hidden
      ? 'Kriterleri geçmedi (holdout\'a bakmadan): ' + failed.map((row) => row.metric).join('; ')
      : 'Kriterleri geçmedi: ' + failed.map((row) => row.metric).join('; '),
    incomplete: 'Eksik: ' + open.map((row) => `${row.metric} (${STATUS_LABELS[row.status]})`).join('; '),
    pass: 'İleriye dönük teste hazır (protokol 4. bölüm)',
  }[verdict];
  return { strict, rows, verdict, verdictLabel };
}

/** Protokol 6. bölüm: tuzak kontrol listesi. ok = otomatik doğrulandı; warn = dikkat; manual = elle. */
function trapChecklist({ config, scenarios, leverage, skippedSymbols, dataGaps = [], history = null, hedgeMissing = 0 }) {
  const base = scenarios.base;
  const items = [];
  const add = (id, item, status, note) => items.push({ id, item, status, note });
  add('lookahead', 'Geleceği görme', 'ok', 'NexusTrade çekirdeği: strateji her adımda sadece o ana kadarki mumları görüyor, giriş sonraki mumun açılışında.');
  add('repaint', 'Repaint', 'ok', config.requireFullWindow === false
    ? `Backtest adım adım yürütüldü; strateji her mumda son ${config.historyBars} mumu görüyor, sembolün ilk ${config.historyBars} mumunda elindeki kadarını (--allow-short-window; paper bu mumlarda bekler).`
    : `Backtest adım adım yürütüldü; strateji her mumda son ${config.historyBars} mumu görüyor (paper ile aynı).`);
  if (config.mode === 'single') {
    add('survivorship', 'Hayatta kalan yanlılığı', 'manual', `Tek sembol (${config.symbol}): bugün listede olan bir sembol seçildi; sonuç sembole özgü hipotezdir (protokol 2. bölüm).`);
  } else if (config.symbolSource === 'volume_today') {
    add('survivorship', 'Hayatta kalan yanlılığı', 'warn', `Sembol listesi bugünün hacmine göre seçildi (${config.symbolCount}); geçmişte listeden çıkmış coinler eksik, sonuç iyimser olabilir.`);
  } else {
    add('survivorship', 'Hayatta kalan yanlılığı', 'manual', 'Sembol listesi elle verildi; listenin nasıl seçildiğini kayda yaz.');
  }
  if (skippedSymbols.length) {
    add('skipped_symbols', 'Atlanan semboller', 'warn', `${skippedSymbols.length} sembol rapora girmedi: ${skippedSymbols.slice(0, 12).map((row) => `${row.symbol} (${row.reason})`).join(', ')}${skippedSymbols.length > 12 ? ', ...' : ''}`);
  }
  if (config.hedge === 'spot') {
    add('hedge', 'Spot bacağı', hedgeMissing ? 'warn' : 'manual', 'Her vadeli short aynı adette spot long ile açıldı ve kapandı; maliyet iki bacakta. '
      + 'Açılışta kapanan çiftte spot açılışı, veri sonunda spot kapanışı kullanıldı; mum içi çıkışta (stop, likidasyon) spot fiyatı vadeli çıkış × (spot açılış / vadeli açılış) varsayıldı. '
      + (hedgeMissing ? `${hedgeMissing} kez o anda spot mumu yoktu (girişte giriş yapılmadı, çıkışta son spot kapanışı kullanıldı).` : 'Her giriş ve çıkışta spot mumu vardı.'));
  }
  if (dataGaps.length) {
    const rows = dataGaps.map((gap) => `${gap.symbol}${gap.leg ? ` (${gap.leg})` : ''} ${isoDay(gap.from)} → ${isoDay(gap.to)} (${gap.side === 'after' ? 'sonrası' : 'öncesi'} atıldı)`);
    add('data_gaps', 'Veri boşluğu', 'warn', `${dataGaps.length} yerde ${config.maxGapHours} saatten uzun boşluk; sembol o anda listeden çıkmış sayıldı, açık pozisyon boşluktan önceki son kapanıştan kapandı: ${rows.slice(0, 12).join(', ')}${rows.length > 12 ? ', ...' : ''}`);
  }
  add('reuse', 'Aynı veride tekrar tekrar ayar', ...reuseTrap(config, history));
  if (leverage > 1) {
    add('leverage', 'Kaldıraçla hedefe ulaşmak', 'ok', `Kaldıraç ${leverage}x, izole marjin ve likidasyon modellendi (bakım %${config.params.maintenance_margin_pct}). Likidasyon: ${base.inSample.liquidations}${config.showHoldout ? ` (holdout ${base.holdout.liquidations})` : ''}.`);
  } else {
    add('leverage', 'Kaldıraçla hedefe ulaşmak', 'ok', 'Kaldıraç yok (1x).');
  }
  const lowTrades = base.inSample.trades < THRESHOLDS.inSampleTrades || (config.showHoldout && base.holdout.trades < THRESHOLDS.holdoutTrades);
  add('few_trades', 'Az işlem', lowTrades ? 'warn' : 'ok', `Geliştirme + doğrulama ${base.inSample.trades} işlem${config.showHoldout ? `, holdout ${base.holdout.trades}` : ''} (eşik ${THRESHOLDS.inSampleTrades} / ${THRESHOLDS.holdoutTrades}).`);
  const free = scenarios.cost0.inSample.avgR;
  const paid = base.inSample.avgR;
  const stressed = scenarios.cost15.inSample.avgR;
  const costNote = free === null || paid === null
    ? 'R yok; maliyet etkisi R ile ölçülemedi.'
    : `Geliştirme + doğrulama ort. R: maliyetsiz ${fmtR(free)}, maliyetli ${fmtR(paid)}, ×1,5 ${fmtR(stressed)}.`;
  add('costs', 'Maliyet', stressed !== null && stressed > 0 ? 'ok' : 'warn', costNote);
  return items;
}

function reuseTrap(config, history) {
  if (!history) {
    return ['manual', `Çalıştırma kaydı kapalı (--no-log): holdout'a kaç kez bakıldığı ölçülmedi. Beyan edilen varyant: ${config.variants}${config.strict ? ' (20\'den fazla: sıkı eşikler)' : ''}.`];
  }
  const view = history.holdout;
  const variants = history.variants;
  const parts = [];
  if (view.contaminated) {
    parts.push(`Holdout KİRLİ: bu holdout'a ${isoDay(view.firstChangedAt)} tarihinde bakıldı, sonra ayar değişti (${view.changedViews} farklı ayarla bakış). Holdout artık görülmemiş veri değil; tek görülmemiş veri ileriye dönük paper test.`);
  } else if (config.showHoldout) {
    parts.push(view.priorViews ? `Holdout ${view.viewNumber}. kez gösterildi; ${priorViewsNote(view)}.` : 'Holdout ilk kez gösterildi; bundan sonra ayar değişirse holdout kirlenir.');
  } else {
    parts.push(!view.priorViews ? 'Holdout gizli; daha önce bakılmadı.'
      : view.otherSettingsViews ? `Holdout gizli; daha önce ${view.priorViews} kez bakıldı (${otherViewsNote(view)}).`
        : `Holdout gizli; daha önce aynı ayarla ${view.priorViews} kez bakıldı.`);
  }
  parts.push(`Bu deneyin kayıttaki çalıştırması: ${history.priorRuns + 1}, farklı ayar: ${variants.observed}; beyan edilen varyant: ${variants.declared}${variants.observed > variants.declared ? ` (kayıtta daha fazla ayar var; eşiklerde ${variants.effective} kullanıldı)` : ''}${config.strict ? ', 20\'den fazla: sıkı eşikler' : ''}.`);
  const status = view.contaminated || variants.observed > variants.declared ? 'warn' : 'ok';
  return [status, parts.join(' ')];
}

// ── Rapor ─────────────────────────────────────────────────────

/** Çalıştırma sonuçlarından rapor (saf fonksiyon; holdout gizliyse holdout'tan türeyen sayı yok). */
function buildReport({ config: inputConfig, runs, resolvedParams, leverage, symbols, skippedSymbols = [], dataGaps = [], metrics = null, provenance = {}, generatedAt = Date.now(), run = null, history = null }) {
  // Varyant: beyan ile kayıttaki farklı ayar sayısının büyüğü (F1-5).
  const variantsEffective = history ? Math.max(inputConfig.variants, history.variants.effective) : inputConfig.variants;
  const config = {
    ...inputConfig,
    variantsObserved: history ? history.variants.observed : null,
    variantsEffective,
    strict: variantsEffective > THRESHOLDS.strictVariants,
  };
  const scenarios = {};
  const scenarioMeta = {};
  for (const scenario of COST_SCENARIOS) {
    const run = runs[scenario.id];
    if (!run) throw new Error(`Eksik çalıştırma: ${scenario.id}`);
    scenarios[scenario.id] = scenarioStats(run, config.segments, config);
    scenarioMeta[scenario.id] = { label: scenario.label, multiplier: scenario.multiplier, feeBps: run.feeBps, slippageBps: run.slippageBps };
  }
  const windows = windowTable(runs.base, config.segments, config);
  const neighbors = Object.values(runs)
    .filter((run) => run.kind === 'neighbor')
    .map((run) => ({
      param: run.param,
      baseValue: run.baseValue,
      value: run.value,
      label: run.label,
      stats: scenarioStats(run, config.segments, { ...config, showHoldout: false }).inSample,
    }));
  const criteria = evaluateCriteria({ config, scenarios, windows, neighbors, history });
  const hedgeMissing = Number(runs.base.counters?.hedge_missing) || 0;
  const traps = trapChecklist({ config, scenarios, leverage, skippedSymbols, dataGaps, history, hedgeMissing });
  const visibleEnd = config.showHoldout ? config.endTime : config.segments.find((segment) => segment.id === 'validation').end;
  const trades = runs.base.trades
    .filter((trade) => Number(trade.exitTime) <= visibleEnd)
    .map((trade) => compactTrade(trade, config.segments));
  const { strategyCode: _code, segments, ...settings } = config;

  return {
    kind: REPORT_KIND,
    version: REPORT_VERSION,
    name: config.name,
    generatedAt,
    generatedAtIso: new Date(generatedAt).toISOString(),
    holdoutShown: config.showHoldout,
    run,
    history,
    strategy: {
      file: config.strategyFile,
      inline: Boolean(config.strategyCode),
      ...provenance,
    },
    settings,
    symbols,
    skippedSymbols,
    dataGaps,
    ...(metrics ? { metrics } : {}),
    leverage,
    resolvedParams,
    segments: segments.map((segment) => ({
      ...segment,
      startIso: isoDay(segment.start),
      endIso: isoDay(segment.end),
      shown: segment.id !== 'holdout' || config.showHoldout,
    })),
    scenarios: Object.fromEntries(COST_SCENARIOS.map((scenario) => [scenario.id, { ...scenarioMeta[scenario.id], stats: scenarios[scenario.id] }])),
    windows,
    neighbors,
    criteria,
    traps,
    execution: runs.base.execution || null,
    trades,
    notes: reportNotes(config),
  };
}

function compactTrade(trade, segments) {
  const exit = Number(trade.exitTime);
  const segment = segments.find((item) => exit >= item.start && exit <= item.end);
  return {
    segment: segment ? segment.id : null,
    symbol: trade.symbol ?? null,
    interval: trade.interval ?? null,
    side: trade.side,
    entryTime: trade.entryTime,
    exitTime: trade.exitTime,
    entryPrice: trade.entryPrice,
    exitPrice: trade.exitPrice,
    netPnl: trade.netPnl,
    rMultiple: trade.rMultiple ?? null,
    fundingFee: trade.fundingFee ?? 0,
    reason: trade.reason,
    ...(trade.hedge ? { hedge: { entryPrice: trade.hedge.entryPrice, exitPrice: trade.hedge.exitPrice, netPnl: trade.hedge.netPnl } } : {}),
  };
}

function reportNotes(config) {
  const notes = [
    'Strateji tüm aralıkta bir kez çalıştı; işlem çıkış zamanının düştüğü parçaya yazıldı. Bir parçanın metrikleri sonraki parçaların fiyatlarını kullanmaz.',
    `Pencereler her parçanın içinde ${config.windowDays} günlük, örtüşmeyen; yarıdan kısa son pencere orana girmez. Pozitif pencere = pencerenin sermaye getirisi > 0 (açık pozisyon piyasa fiyatıyla).`,
    'Maliyet senaryoları komisyon ve kaymayı çarpar; fonlama her senaryoda aynı.',
    'R = net kâr / girişteki risk (|giriş - ilk SL| × adet). Getiri ve düşüş pozisyon büyüklüğüne bağlıdır; karşılaştırma için risk bazlı büyüklük önerilir.',
  ];
  if (config.hedge === 'spot') notes.push('Spot bacağı: her işlem vadeli short + aynı adette spot long çiftidir; net kâr, R ve PF çiftin toplamıyla. Pozisyon büyüklüğü sermaye / pozisyon × kaldıraç / (1 + kaldıraç): çiftin sermayesi vadeli marjin + spot tutarı.');
  if (!config.showHoldout) notes.push('Holdout gizli: rapor holdout\'tan türeyen sayı içermez. Göstermek için --show-holdout (protokol: bir kez bak, kayda yaz).');
  if (config.mode === 'single') notes.push('Tek sembolde çıkan avantaj "sembole özgü hipotez"dir; genel strateji sayılmaz (protokol 2. bölüm).');
  return notes;
}

// ── Markdown ───────────────────────────────────────────────────

function renderMarkdown(report) {
  const s = report.settings;
  const base = report.scenarios.base.stats;
  const stressed = report.scenarios.cost15.stats;
  const shown = report.holdoutShown;
  const params = s.params || {};
  const lines = [];
  lines.push(`# Deney raporu: ${report.name}`, '');
  lines.push(`- **Kriter sonucu:** ${report.criteria.verdictLabel}`);
  lines.push(`- **Rapor tarihi:** ${report.generatedAtIso.replace('T', ' ').slice(0, 16)} UTC`);
  lines.push(`- **Strateji dosyası ve commit:** ${strategyLine(report.strategy)}`);
  lines.push(`- **Semboller / periyot:** ${symbolsLine(report)}`);
  if (report.metrics) {
    lines.push(`- **Pozisyonlanma verisi:** \`${report.metrics.dir}\`, ${report.metrics.files} sembol dosyası, sha256 ${report.metrics.sha256.slice(0, 12)} (mumlarda gla, tta, ttp, oi, oiv, tkr)`);
  }
  lines.push(`- **Veri bölümü:** ${report.segments.map((item) => `${item.label.toLowerCase()} ${item.startIso} → ${item.endIso} (${item.days} gün)`).join(', ')}${shown ? '' : '. **Holdout gizli.**'}`);
  lines.push(`- **Parametreler:** \`${JSON.stringify(report.resolvedParams)}\``);
  lines.push(`- **Denenen varyant sayısı:** ${variantLine(s, report.history)}`);
  lines.push(`- **Maliyet varsayımı:** ${costLine(s, params, report.leverage)}`);
  lines.push(`- **Geçti/kaldı kriteri:** protokol 4. bölüm${s.strict ? ', sıkı eşikler (holdout PF ≥ 1,4, toplam işlem ≥ 200)' : ''}`);
  lines.push(`- **Çalıştırma kaydı:** ${historyLine(report)}`);
  lines.push('- **Sonuç:**', '');
  lines.push('  | Dönem | İşlem | Ort. R | PF | Pozitif pencere | En büyük düşüş |');
  lines.push('  |---|---|---|---|---|---|');
  for (const id of SEGMENT_IDS) {
    const stats = base[id];
    if (!stats) {
      lines.push(`  | ${SEGMENT_LABELS[id]} | gizli | gizli | gizli | gizli | gizli |`);
      continue;
    }
    const windows = report.windows.bySegment[id];
    lines.push(`  | ${SEGMENT_LABELS[id]} | ${stats.trades} | ${fmtR(stats.avgR)} | ${fmtPf(stats)} | ${fmtWindows(windows)} | ${fmtPct(stats.maxDrawdownPct)} |`);
  }
  const stressedRow = shown ? stressed.holdout : stressed.inSample;
  lines.push(`  | Maliyet ×1,5 (${shown ? 'holdout' : 'geliştirme + doğrulama'}) | ${stressedRow.trades} | ${fmtR(stressedRow.avgR)} | ${fmtPf(stressedRow)} | – | ${fmtPct(stressedRow.maxDrawdownPct)} |`);
  lines.push('');
  lines.push(`- **Tuzak kontrol listesi:** ${report.traps.filter((item) => item.status === 'ok').length}/${report.traps.length} otomatik doğrulandı; ayrıntı aşağıda.`);
  lines.push('');

  lines.push('## Dönemler', '');
  lines.push('| Dönem | Tarih | İşlem (L/S) | Kazanma | Ort. R | Toplam R | PF | Getiri | Günlük | Düşüş | Fonlama | Likidasyon |');
  lines.push('|---|---|---|---|---|---|---|---|---|---|---|---|');
  for (const id of [...SEGMENT_IDS, 'inSample', 'all']) {
    const stats = base[id];
    if (!stats) continue;
    lines.push(`| ${SEGMENT_LABELS[id]} | ${isoDay(stats.start)} → ${isoDay(stats.end)} | ${stats.trades} (${stats.long}/${stats.short}) | ${fmtPct(stats.winRatePct, 1)} | ${fmtR(stats.avgR)} | ${fmtNum(stats.totalR, 2)} | ${fmtPf(stats)} | ${fmtPct(stats.returnPct)} | ${fmtPct(stats.dailyReturnPct, 3)} | ${fmtPct(stats.maxDrawdownPct)} | ${fmtNum(stats.fundingFees, 2)} | ${stats.liquidations} |`);
  }
  if (!shown) lines.push('', 'Holdout satırı gizli.');
  lines.push('', 'Fonlama: net ödenen USDT (eksi = alındı).', '');

  lines.push('## Maliyet senaryoları', '');
  const scenarioColumns = shown ? ['development', 'validation', 'holdout'] : ['development', 'validation', 'inSample'];
  lines.push(`| Senaryo | Komisyon / kayma (bps) | ${scenarioColumns.map((id) => `${SEGMENT_LABELS[id]} ort. R`).join(' | ')} | ${scenarioColumns.map((id) => `${SEGMENT_LABELS[id]} PF`).join(' | ')} |`);
  lines.push(`|---|---|${scenarioColumns.map(() => '---').join('|')}|${scenarioColumns.map(() => '---').join('|')}|`);
  for (const scenario of COST_SCENARIOS) {
    const row = report.scenarios[scenario.id];
    lines.push(`| ${row.label} | ${fmtNum(row.feeBps, 2)} / ${fmtNum(row.slippageBps, 2)} | ${scenarioColumns.map((id) => fmtR(row.stats[id].avgR)).join(' | ')} | ${scenarioColumns.map((id) => fmtPf(row.stats[id])).join(' | ')} |`);
  }
  lines.push('');

  lines.push('## Kriterler (protokol 4. bölüm)', '');
  lines.push('| Metrik | Eşik | Değer | Sonuç |');
  lines.push('|---|---|---|---|');
  for (const row of report.criteria.rows) {
    lines.push(`| ${row.metric} | ${row.threshold} | ${fmtCriterionValue(row)} | ${STATUS_LABELS[row.status]}${row.note ? ` (${row.note})` : ''} |`);
  }
  lines.push('', `**Sonuç:** ${report.criteria.verdictLabel}`, '');

  lines.push(`## Pencereler (${report.windows.days} gün, örtüşmeyen)`, '');
  lines.push('| # | Dönem | Tarih | İşlem | Ort. R | PF | Getiri | Düşüş |');
  lines.push('|---|---|---|---|---|---|---|---|');
  for (const row of report.windows.rows) {
    const flag = row.partial ? (row.eligible ? ' (kısmi)' : ' (kısa, orana girmez)') : '';
    lines.push(`| ${row.no} | ${SEGMENT_LABELS[row.segment]} | ${isoDay(row.start)} → ${isoDay(row.end)}${flag} | ${row.trades} | ${fmtR(row.avgR)} | ${fmtPf(row)} | ${fmtPct(row.returnPct)} | ${fmtPct(row.maxDrawdownPct)} |`);
  }
  const overall = report.windows.overall;
  lines.push('', `Pozitif pencere: ${fmtWindows(overall)}${shown ? '' : ' (holdout hariç)'}.`, '');

  lines.push('## Parametre komşuluğu (±%20, geliştirme + doğrulama, maliyet ×1)', '');
  if (!report.neighbors.length) {
    lines.push('Ölçülmedi. Ana parametreleri `--neighbors=ad1,ad2` ile ver.', '');
  } else {
    lines.push('| Parametre | Değer (ana) | İşlem | Ort. R | PF |');
    lines.push('|---|---|---|---|---|');
    lines.push(`| ana ayar | – | ${base.inSample.trades} | ${fmtR(base.inSample.avgR)} | ${fmtPf(base.inSample)} |`);
    for (const row of report.neighbors) {
      lines.push(`| ${row.param} | ${row.value} (${row.baseValue}) | ${row.stats.trades} | ${fmtR(row.stats.avgR)} | ${fmtPf(row.stats)} |`);
    }
    lines.push('');
  }

  lines.push('## Tuzak kontrol listesi (protokol 6. bölüm)', '');
  for (const item of report.traps) {
    const box = item.status === 'ok' ? '[x]' : '[ ]';
    const prefix = item.status === 'warn' ? 'dikkat: ' : item.status === 'manual' ? 'elle kontrol: ' : '';
    lines.push(`- ${box} **${item.item}:** ${prefix}${item.note}`);
  }
  lines.push('');

  lines.push('## Yöntem notları', '');
  for (const note of report.notes) lines.push(`- ${note}`);
  lines.push('', 'Bu rapor bir araştırma ölçümüdür; yatırım tavsiyesi değildir.', '');
  return lines.join('\n');
}

function variantLine(s, history) {
  const strict = s.strict ? ' (20\'den fazla: sıkı eşikler)' : '';
  if (!history) return `${s.variants}${strict}`;
  const observed = history.variants.observed;
  const note = observed > s.variants
    ? `; kayıtta bu deney için ${observed} farklı ayar var, eşiklerde ${s.variantsEffective} kullanıldı`
    : `; kayıtta ${observed} farklı ayar`;
  return `${s.variants}${note}${strict}`;
}

/** Kirletmeyen önceki bakışların açıklaması (F1-5): aynı ayarla ya da başka deneyde, bu ayar kayda girdikten sonra. */
function otherViewsNote(view) {
  return `${view.otherSettingsViews} tanesi başka deneyde, bu ayar kayda girdikten sonra`;
}

function priorViewsNote(view) {
  return view.otherSettingsViews ? `önceki bakışlardan ${otherViewsNote(view)}` : 'önceki bakışlar aynı ayarla';
}

function historyLine(report) {
  const history = report.history;
  if (!history) return 'kapalı (--no-log); holdout\'a bakma sayısı ölçülmedi.';
  const view = history.holdout;
  const id = history.experimentId || `deney numarası yok, ${history.experimentKey.replace(/^strategy:/, 'strateji ')} ile eşleşti`;
  const holdout = view.contaminated
    ? `holdout **kirli** (${isoDay(view.firstChangedAt)} tarihinde bakıldı, sonra ayar değişti)`
    : report.holdoutShown
      ? `holdout'a ${view.viewNumber}. bakış${!view.priorViews ? '' : view.otherSettingsViews ? ` (${otherViewsNote(view)})` : ' (öncekiler aynı ayarla)'}`
      : !view.priorViews ? 'holdout\'a daha önce bakılmadı'
        : view.otherSettingsViews ? `holdout gizli, daha önce ${view.priorViews} kez bakıldı (${otherViewsNote(view)})`
          : `holdout gizli, daha önce aynı ayarla ${view.priorViews} kez bakıldı`;
  return `${id}; bu deneyin ${history.priorRuns + 1}. çalıştırması; ${holdout}. Ayar izi \`${history.fingerprint}\`.`;
}

function strategyLine(strategy) {
  const name = strategy.file ? `\`python/strategies/${strategy.file}\`` : 'satır içi kod';
  const commit = strategy.commit ? ` @ ${strategy.commit.slice(0, 7)}` : '';
  const dirty = strategy.dirty ? ' (**çalışma kopyasında commit edilmemiş değişiklik var**)' : '';
  const hash = strategy.sha256 ? `, sha256 ${strategy.sha256.slice(0, 12)}` : '';
  return `${name}${commit}${dirty}${hash}`;
}

function symbolsLine(report) {
  const s = report.settings;
  const intervals = s.confirmIntervals.length
    ? `${s.entryIntervals.join(', ')} (onay ${s.confirmIntervals.join(', ')}, ${s.confirmBars} mum)`
    : s.entryIntervals.join(', ');
  if (s.mode === 'single') return `${s.symbol} / ${intervals} (${s.market === 'spot' ? 'spot' : 'vadeli'})`;
  const list = report.symbols.length <= 12 ? report.symbols.join(', ') : `${report.symbols.slice(0, 12).join(', ')}, ... (${report.symbols.length})`;
  const source = s.symbolSource === 'volume_today' ? 'bugünün hacmine göre ilk ' + s.symbolCount : 'liste';
  const market = s.market === 'spot' ? 'spot'
    : s.hedge === 'spot' ? 'vadeli short + aynı adette spot long, fiyat vadeli ve spot mumlarından'
      : s.priceSource === 'futures' ? 'vadeli, fiyat vadeli mumlarından' : 'vadeli';
  const side = s.maxSidePositions ? ` (aynı yönde en fazla ${s.maxSidePositions})` : '';
  return `${list} (${source}) / ${intervals}; en fazla ${s.maxPositions} pozisyon${side}, puan ${s.scoreMode} (${market})`;
}

function costLine(s, params, leverage) {
  const funding = params.funding_mode === 'historical'
    ? 'geçmiş (Binance)'
    : params.funding_mode === 'fixed' ? `sabit ${params.funding_rate_bps} bps / 8 saat` : 'yok';
  const margin = params.margin_mode === 'isolated' ? `izole, bakım %${params.maintenance_margin_pct}` : 'yok';
  const scale = s.drawdownStepPct ? `; zirveden her %${s.drawdownStepPct} düşüşte risk ${s.drawdownCutPct} puan azalır` : '';
  const sizing = params.position_sizing === 'risk' ? `risk %${params.risk_per_trade_pct} / işlem${scale}` : 'notional';
  const legs = s.hedge === 'spot' ? ' (iki bacakta da)' : '';
  return `komisyon ${s.feeBps} bps, kayma ${s.slippageBps} bps${legs}, fonlama ${funding}, marjin ${margin}, kaldıraç ${leverage}x, büyüklük ${sizing}, sermaye ${s.initialCapital} USDT`;
}

function fmtCriterionValue(row) {
  if (row.value === null || row.value === undefined) return '–';
  if (row.id.includes('avg_r')) return fmtR(row.value);
  if (row.id === 'positive_windows' || row.id === 'holdout_drawdown') return fmtPct(row.value, 1);
  return String(row.value);
}

function fmtR(value) {
  if (value === null || value === undefined) return '–';
  return `${value >= 0 ? '+' : ''}${Number(value).toFixed(3)}R`;
}

function fmtPf(stats) {
  if (!stats || !stats.trades) return '–';
  if (stats.profitFactor === null) return stats.noLoss ? '∞' : '–';
  return Number(stats.profitFactor).toFixed(2);
}

function fmtPct(value, digits = 2) {
  if (value === null || value === undefined) return '–';
  const number = Number(value);
  return `${number < 0 ? '-' : ''}%${Math.abs(number).toFixed(digits)}`;
}

function fmtNum(value, digits = 2) {
  if (value === null || value === undefined) return '–';
  return Number(value).toFixed(digits);
}

function fmtWindows(summary) {
  if (!summary || !summary.eligible) return '–';
  return `${summary.positive}/${summary.eligible} (%${summary.pct})`;
}

// ── Çalıştırma ─────────────────────────────────────────────────

/**
 * Deneyi çalıştırır ve raporu döndürür. deps (testler için): startWorker, fetchCandles(sembol,
 * periyot, {startTime, limit}), fetchFunding(sembol, başlangıç, bitiş), selectSymbols(n, ayar),
 * provenance, now, log. logEntries: çalıştırma kaydının satırları (F1-5); verilmezse kayıt kapalı
 * sayılır ve "holdout görülmemiş" kriteri ölçülmez.
 */
async function runExperiment(config, deps = {}) {
  const log = deps.log || (() => undefined);
  const startWorker = deps.startWorker || ((options) => portfolio.startWorker(options));
  const timeoutMs = deps.timeoutMs ?? workerTimeoutMs(undefined);

  let symbols = config.mode === 'single' ? [config.symbol] : config.symbols;
  if (config.mode === 'portfolio' && !symbols.length) {
    const select = deps.selectSymbols || ((count, cfg) => portfolio.selectSymbols(count, cfg));
    log(`Semboller seçiliyor (bugünün hacmine göre ilk ${config.symbolCount})...`);
    symbols = await select(config.symbolCount, { intervals: config.intervals, maxHistoryBars: config.historyBars });
  }

  const skippedSymbols = [];
  const dataGaps = [];
  const funding = await loadFunding(config, symbols, deps, skippedSymbols, log);
  if (funding) symbols = symbols.filter((symbol) => symbol in funding);
  const datasets = await loadCandles(config, symbols, deps, skippedSymbols, log, dataGaps);
  symbols = symbols.filter((symbol) => config.intervals.every((interval) => datasets[`${symbol}|${interval}`]?.length));
  let hedgeDatasets = null;
  if (config.hedge === 'spot') {
    hedgeDatasets = await loadCandles({ ...config, priceSource: 'spot' }, symbols, deps, skippedSymbols, log, dataGaps, 'spot');
    symbols = symbols.filter((symbol) => config.intervals.every((interval) => hedgeDatasets[`${symbol}|${interval}`]?.length));
  }
  let metrics = null;
  if (config.metricsDir) {
    metrics = loadMetrics(config, symbols, skippedSymbols, log);
    symbols = symbols.filter((symbol) => symbol in metrics.tables);
  }
  if (!symbols.length) throw new Error('Test aralığında verisi olan sembol yok.');
  if (funding) attachFunding(datasets, funding);
  if (metrics) attachMetrics(datasets, metrics.tables);

  const workers = [];
  try {
    const first = startWorker({ timeoutMs });
    workers.push(first);
    const { params: resolvedParams, types: paramTypes } = await resolveParams(first, config, timeoutMs);
    const leverage = config.mode === 'single' ? Math.max(1, Number(resolvedParams.leverage ?? 1) || 1) : config.leverage;
    checkProtocol(config, leverage);
    const plan = planRuns(config, resolvedParams, paramTypes);
    while (workers.length < Math.min(config.jobs, plan.length)) workers.push(startWorker({ timeoutMs }));

    // İlerleme satırı holdout işlemlerini hiç saymaz: holdout ancak rapor kayda yazıldıktan sonra görünür.
    const visibleEnd = config.segments.find((segment) => segment.id === 'validation').end;
    const runs = {};
    let next = 0;
    let done = 0;
    await Promise.all(workers.map(async (worker) => {
      while (next < plan.length) {
        const run = plan[next++];
        const result = await executeRun(worker, config, run, { datasets, hedgeDatasets, symbols, funding, timeoutMs });
        runs[run.id] = { ...run, ...result };
        done += 1;
        const visible = result.trades.filter((trade) => Number(trade.exitTime) <= visibleEnd).length;
        log(`Çalıştırma ${done}/${plan.length}: ${run.label} (${visible} işlem, holdout hariç)`);
      }
    }));

    const provenance = deps.provenance ?? strategyProvenance(config);
    const run = experimentLog.runDescriptor({ config, resolvedParams, leverage, symbols, provenance });
    const history = Array.isArray(deps.logEntries) ? experimentLog.computeHistory(deps.logEntries, run) : null;
    return buildReport({
      config,
      runs,
      resolvedParams,
      leverage,
      symbols,
      skippedSymbols,
      dataGaps: dataGaps.sort((a, b) => a.symbol.localeCompare(b.symbol) || a.from - b.from),
      metrics: metrics ? metrics.info : null,
      provenance,
      generatedAt: deps.now ?? Date.now(),
      run,
      history,
    });
  } finally {
    for (const worker of workers) worker.close();
  }
}

async function resolveParams(worker, config, timeoutMs) {
  const instance = `experiment_params_${process.pid}`;
  const loaded = await loadStrategy(worker, config, instance, config.params, timeoutMs);
  await worker.request('drop', { instance }, timeoutMs).catch(() => undefined);
  return { params: loaded.config || {}, types: loaded.param_types || {} };
}

function loadStrategy(worker, config, instance, params, timeoutMs) {
  return config.strategyCode
    ? worker.request('load_code', { instance, strategy_file: 'inline_strategy.py', source_code: config.strategyCode, params }, timeoutMs)
    : worker.request('load', { instance, strategy_file: config.strategyFile, params }, timeoutMs);
}

let runSequence = 0;

async function executeRun(worker, config, run, context) {
  const common = {
    initial_capital: config.initialCapital,
    fee_bps: run.feeBps,
    slippage_bps: run.slippageBps,
    params: run.params,
    start_time: config.startTime,
    max_history_bars: config.historyBars,
    ...(config.fillModel ? { fill_model: config.fillModel } : {}),
  };
  if (config.mode === 'single') {
    const instance = `experiment_${run.id}_${process.pid}_${++runSequence}`;
    await loadStrategy(worker, config, instance, run.params, context.timeoutMs);
    try {
      const result = await worker.request('backtest', {
        instance,
        candles: context.datasets[`${config.symbol}|${config.entryIntervals[0]}`],
        ...common,
        ...(context.funding ? { funding_rates: context.funding[config.symbol] } : {}),
      }, context.timeoutMs);
      if (result && typeof result.error === 'string') throw new Error(result.error);
      return { trades: result.trades || [], equity: result.equity || [], execution: result.execution || null };
    } finally {
      await worker.request('drop', { instance }, context.timeoutMs).catch(() => undefined);
    }
  }
  const datasets = {};
  for (const symbol of context.symbols) {
    for (const interval of config.intervals) datasets[`${symbol}|${interval}`] = context.datasets[`${symbol}|${interval}`];
  }
  const result = await worker.request('portfolio_backtest', {
    ...common,
    ...(config.strategyCode ? { strategy_code: config.strategyCode } : { strategy_file: config.strategyFile }),
    datasets,
    max_positions: config.maxPositions,
    leverage: config.leverage,
    score_mode: config.scoreMode,
    entry_intervals: config.entryIntervals,
    confirm_intervals: config.confirmIntervals,
    confirm_bars: config.confirmBars,
    require_full_window: config.requireFullWindow !== false,
    ...(context.funding ? { funding_rates: Object.fromEntries(context.symbols.map((symbol) => [symbol, context.funding[symbol]])) } : {}),
    ...(config.hedge === 'spot' ? { hedge: 'spot', hedge_datasets: Object.fromEntries(Object.keys(datasets).map((key) => [key, context.hedgeDatasets[key]])) } : {}),
    ...(config.drawdownStepPct ? { drawdown_step_pct: config.drawdownStepPct, drawdown_cut_pct: config.drawdownCutPct } : {}),
    ...(config.maxSidePositions ? { max_side_positions: config.maxSidePositions } : {}),
  }, context.timeoutMs);
  return { trades: result.closed || [], equity: portfolioEquity(result.equity_curve, result.equity), execution: result.execution || null, counters: result.counters || null };
}

// Binance'in borsada olmayan sembol cevabı (delist olmuş ya da hiç açılmamış kontrat): HTTP 400, kod -1121.
const INVALID_SYMBOL = /^HTTP 400:.*"code":\s*-1121\b/;

/** Isınma dahil mumlar: başlangıçtan `historyBars` mum önce → bitişten önceki son kapanmış mum. */
async function loadCandles(config, symbols, deps, skippedSymbols, log, dataGaps = [], leg = null) {
  const fetchPage = deps.fetchCandles
    || ((symbol, interval, options) => portfolio.fetchBinanceCandles(symbol, interval, options, portfolio.fetchJson));
  const keys = symbols.flatMap((symbol) => config.intervals.map((interval) => [symbol, interval]));
  const datasets = {};
  let loaded = 0;
  await mapLimit(keys, deps.concurrency ?? 6, async ([symbol, interval]) => {
    const step = portfolio.intervalMs(interval);
    const startTime = Math.floor(config.startTime / step) * step - config.historyBars * step;
    const endTime = Math.floor((config.endTime + 1) / step) * step - step;
    const rows = [];
    let cursor = startTime;
    while (cursor <= endTime) {
      let page;
      try {
        page = await fetchPage(symbol, interval, { startTime: cursor, limit: 1000, market: config.priceSource || 'spot' });
      } catch (error) {
        // EXP-027: çok sembolde borsada olmayan sembol boş sayfa gibi atlanır; başka her hata raporu durdurur.
        if (config.mode === 'single' || !INVALID_SYMBOL.test(String(error?.message ?? ''))) throw error;
        skippedSymbols.push({ symbol, reason: `${interval}${leg ? ` ${leg}` : ''} borsada yok (Invalid symbol)` });
        return;
      }
      if (!page.length) break;
      for (const candle of page) {
        if (candle.t >= cursor && candle.t <= endTime) rows.push({ t: candle.t, o: candle.o, h: candle.h, l: candle.l, c: candle.c, v: candle.v });
      }
      const last = page.at(-1).t;
      if (last >= endTime || page.length < 1000) break;
      cursor = last + step;
    }
    if (config.maxGapHours) {
      const trimmed = trimAtGaps(rows, config.startTime, config.maxGapHours * HOUR);
      rows.splice(0, rows.length, ...trimmed.rows);
      for (const gap of trimmed.gaps) {
        dataGaps.push({ symbol, interval, ...(leg ? { leg } : {}), ...gap, hours: round((gap.to - gap.from) / HOUR, 1) });
        log(`Veri boşluğu: ${symbol}${leg ? ` (${leg})` : ''} ${interval} ${new Date(gap.from).toISOString().slice(0, 16)} → ${new Date(gap.to).toISOString().slice(0, 16)}; ${gap.side === 'after' ? 'sonrası' : 'öncesi'} atıldı (${gap.dropped} mum)`);
      }
    }
    const inRange = rows.filter((candle) => candle.t >= config.startTime).length;
    if (!inRange) {
      if (config.mode === 'single') throw new Error(`${symbol} ${interval}: test aralığında mum yok.`);
      skippedSymbols.push({ symbol, reason: `${interval}${leg ? ` ${leg}` : ''} mum yok` });
      return;
    }
    datasets[`${symbol}|${interval}`] = rows;
    loaded += 1;
    if (config.mode === 'single' || loaded % 25 === 0) log(`Mumlar: ${loaded}/${keys.length} (${symbol} ${interval}: ${rows.length})`);
  });
  return datasets;
}

/**
 * Veri boşluğu (EXP-025): ardışık iki mum arasında `maxGapMs`'den uzun boşluk varsa sembol o anda listeden
 * çıkmış sayılır (delist, yeniden adlandırma ya da aynı sembolün başka bir coine verilmesi; ör. LUNA
 * 2022-05). Teste uzanan ilk parça tutulur: ondan önceki parçalar ve ilk boşluktan sonrası atılır. Açık
 * pozisyon çekirdeğin veri sonu kuralıyla boşluktan önceki son mumun kapanışından kapanır; boşluğun
 * iki yanı arasında değişim hesaplanmaz.
 */
function trimAtGaps(rows, startTime, maxGapMs) {
  const pieces = [];
  let from = 0;
  for (let i = 1; i <= rows.length; i += 1) {
    if (i === rows.length || rows[i].t - rows[i - 1].t > maxGapMs) {
      pieces.push([from, i]);
      from = i;
    }
  }
  if (pieces.length <= 1) return { rows, gaps: [] };
  let keep = pieces.findIndex(([, end]) => rows[end - 1].t >= startTime);
  if (keep < 0) keep = pieces.length - 1;
  const [a, b] = pieces[keep];
  const gaps = [];
  if (a > 0) gaps.push({ side: 'before', from: rows[a - 1].t, to: rows[a].t, dropped: a });
  if (b < rows.length) gaps.push({ side: 'after', from: rows[b - 1].t, to: rows[b].t, dropped: rows.length - b });
  return { rows: rows.slice(a, b), gaps };
}

/**
 * Fonlama mumlara (EXP-027): her mumun `fr` alanı, mumun (açılış, kapanış] aralığındaki fonlama oranlarının
 * toplamı; kapanışta bilinir. Sembolün ilk fonlama anından önce kapanan ve son fonlama anından sonra açılan
 * mumlarda `fr` yok (null): orada fonlama bilinmiyor, sıfır değil.
 */
function attachFunding(datasets, funding) {
  for (const [key, rows] of Object.entries(datasets)) {
    const [symbol, interval] = key.split('|');
    const rates = (funding[symbol] || []).slice().sort((a, b) => a[0] - b[0]);
    const step = portfolio.intervalMs(interval);
    const first = rates.length ? rates[0][0] : Infinity;
    const last = rates.length ? rates.at(-1)[0] : -Infinity;
    let lo = 0;
    for (const candle of rows) {
      const close = candle.t + step;
      if (close < first || candle.t > last) {
        candle.fr = null;
        continue;
      }
      while (lo < rates.length && rates[lo][0] <= candle.t) lo += 1;
      let sum = 0;
      for (let i = lo; i < rates.length && rates[i][0] <= close; i += 1) sum += rates[i][1];
      candle.fr = sum;
    }
  }
}

const METRIC_COLUMNS = ['H', 'oi', 'oiv', 'tta', 'ttp', 'gla', 'tkr', 'n'];
const METRIC_PRICE_TOLERANCE = 0.10;

/**
 * Saatlik pozisyonlanma özeti (EXP-044; `_seri/EXP-044/indir.py` yazar): başlık `H,oi,oiv,tta,ttp,gla,tkr,n`. H saat
 * kapanışı (ms, UTC); anlık değerler H − 10 dakikadan, tkr saatin satırlarındaki ln(taker al/sat) ortalaması, n o
 * satırların sayısı. Boş alan null. Sonuç: H → satır.
 */
function parseMetrics(text, source = 'pozisyonlanma dosyası') {
  const lines = String(text).split(/\r?\n/).filter((line) => line.trim() !== '');
  const header = (lines.shift() || '').split(',').map((name) => name.trim());
  const at = Object.fromEntries(METRIC_COLUMNS.map((name) => [name, header.indexOf(name)]));
  const missing = METRIC_COLUMNS.filter((name) => at[name] < 0);
  if (missing.length) throw new Error(`${source}: eksik sütun ${missing.join(', ')}`);
  const table = new Map();
  for (const line of lines) {
    const cells = line.split(',');
    const value = (name) => {
      const cell = (cells[at[name]] ?? '').trim();
      if (cell === '') return null;
      const number = Number(cell);
      if (!Number.isFinite(number)) throw new Error(`${source}: sayı değil (${name}): ${line}`);
      return number;
    };
    const hour = value('H');
    if (hour === null || hour % HOUR !== 0) throw new Error(`${source}: saat kapanışı değil: ${line}`);
    table.set(hour, { oi: value('oi'), oiv: value('oiv'), tta: value('tta'), ttp: value('ttp'), gla: value('gla'), tkr: value('tkr'), n: value('n') || 0 });
  }
  return table;
}

/**
 * Pozisyonlanma metrikleri mumlara (EXP-044). Mumun kapanışı C (açılış + periyot): gla, tta, ttp, oi, oiv H = C
 * satırından (değer C − 10 dakikadan, kapanışta bilinir); tkr, H ∈ (açılış, C] saatlerinin n ağırlıklı ortalaması.
 * oiv / oi (o anki mark fiyatı) mum kapanışından %10'dan fazla ayrılırsa (sembol başka coine verilmiş ya da yeniden
 * adlandırılmış) ya da satır yoksa mumun bütün alanları null.
 */
function attachMetrics(datasets, tables) {
  for (const [key, rows] of Object.entries(datasets)) {
    const [symbol, interval] = key.split('|');
    const table = tables[symbol] || new Map();
    const step = portfolio.intervalMs(interval);
    for (const candle of rows) {
      const close = Number(candle.t) + step;
      const row = table.get(close);
      const fields = { gla: null, tta: null, ttp: null, oi: null, oiv: null, tkr: null };
      const mark = row && row.oi > 0 && row.oiv > 0 ? row.oiv / row.oi : null;
      if (mark !== null && Math.abs(mark / Number(candle.c) - 1) <= METRIC_PRICE_TOLERANCE) {
        Object.assign(fields, { gla: row.gla, tta: row.tta, ttp: row.ttp, oi: row.oi, oiv: row.oiv });
        let sum = 0;
        let count = 0;
        for (let hour = Number(candle.t) + HOUR; hour <= close; hour += HOUR) {
          const part = table.get(hour);
          if (part && part.tkr !== null && part.n > 0) {
            sum += part.tkr * part.n;
            count += part.n;
          }
        }
        fields.tkr = count ? sum / count : null;
      }
      Object.assign(candle, fields);
    }
  }
}

/** Pozisyonlanma dosyaları; dosyası olmayan sembol tek sembolde hata, portföyde atlanır. */
function loadMetrics(config, symbols, skippedSymbols, log) {
  const dir = config.metricsDir;
  if (!fs.existsSync(dir) || !fs.statSync(dir).isDirectory()) throw new Error(`Pozisyonlanma klasörü yok: ${dir}`);
  const tables = {};
  const hashes = [];
  for (const symbol of symbols) {
    const file = path.join(dir, `${symbol}.csv`);
    if (!fs.existsSync(file)) {
      if (config.mode === 'single') throw new Error(`${symbol} için pozisyonlanma verisi yok: ${file}`);
      skippedSymbols.push({ symbol, reason: 'pozisyonlanma verisi yok' });
      continue;
    }
    const text = fs.readFileSync(file, 'utf8');
    tables[symbol] = parseMetrics(text, file);
    hashes.push(`${symbol} ${crypto.createHash('sha256').update(text).digest('hex')}`);
  }
  log(`Pozisyonlanma verisi: ${Object.keys(tables).length}/${symbols.length} sembol`);
  return { tables, info: { dir, files: hashes.length, sha256: crypto.createHash('sha256').update(hashes.join('\n')).digest('hex') } };
}

/** Geçmiş fonlama; vadeli kontratı olmayan sembol tek sembolde hata, portföyde atlanır. */
async function loadFunding(config, symbols, deps, skippedSymbols, log) {
  if (config.params.funding_mode !== 'historical') return null;
  const fetchFunding = deps.fetchFunding || ((symbol, start, end) => portfolio.fetchBinanceFunding(symbol, start, end));
  const step = Math.max(...config.intervals.map((interval) => portfolio.intervalMs(interval)));
  const start = Math.floor(config.startTime / step) * step - config.historyBars * step;
  const rates = {};
  await mapLimit(symbols, deps.concurrency ?? 6, async (symbol) => {
    try {
      rates[symbol] = await fetchFunding(symbol, start, config.endTime);
    } catch (error) {
      const message = String(error && error.message || error);
      const noContract = /HTTP 400|Invalid symbol|-1121/i.test(message);
      if (config.mode === 'single') {
        throw new Error(noContract
          ? `${symbol} için Binance vadeli fonlama verisi yok (vadeli kontrat yok). Spot hedefleniyorsa --market=spot.`
          : `${symbol} fonlama geçmişi alınamadı: ${message}`);
      }
      if (!noContract) throw new Error(`${symbol} fonlama geçmişi alınamadı: ${message}`);
      skippedSymbols.push({ symbol, reason: 'vadeli kontrat yok' });
    }
  });
  log(`Fonlama geçmişi: ${Object.keys(rates).length}/${symbols.length} sembol`);
  return rates;
}

/** Strateji dosyasının commit'i, çalışma kopyası değişikliği ve içerik özeti. */
function strategyProvenance(config, root = ROOT) {
  const out = { commit: null, dirty: null, sha256: null };
  try {
    const code = config.strategyCode ?? fs.readFileSync(path.join(root, 'python', 'strategies', config.strategyFile), 'utf8');
    out.sha256 = crypto.createHash('sha256').update(code).digest('hex');
  } catch {
    // Dosya okunamazsa özet boş kalır; çalıştırma zaten hata verir.
  }
  try {
    out.commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
    if (config.strategyFile) {
      const status = execFileSync('git', ['status', '--porcelain', '--', `python/strategies/${config.strategyFile}`], {
        cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
      out.dirty = status.length > 0;
    }
  } catch {
    // git yoksa commit bilgisi boş kalır.
  }
  return out;
}

async function mapLimit(items, limit, fn) {
  let index = 0;
  const runners = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (index < items.length) {
      const current = items[index++];
      await fn(current);
    }
  });
  await Promise.all(runners);
}

function isoDay(time) {
  return new Date(time).toISOString().slice(0, 10);
}

function round(value, digits = 4) {
  if (value === null || value === undefined || !Number.isFinite(Number(value))) return null;
  const scale = 10 ** digits;
  return Math.round(Number(value) * scale) / scale;
}

function compoundDaily(totalReturnPct, days) {
  if (totalReturnPct <= -100) return -100;
  return (Math.pow(1 + totalReturnPct / 100, 1 / Math.max(days, 1 / 1440)) - 1) * 100;
}

/**
 * Bir worker isteğinin (tek çalıştırma) süre sınırı, `--timeout-min` dakikasından. Büyük portföy
 * çalıştırmaları (yüzlerce sembol, aylarca 1h) saatler sürebilir; varsayılan 60 dakika.
 */
function workerTimeoutMs(minutes) {
  if (minutes === undefined) return DEFAULT_WORKER_TIMEOUT_MIN * 60_000;
  const value = Number(minutes);
  if (!(value > 0) || value > MAX_WORKER_TIMEOUT_MIN) {
    throw new Error(`--timeout-min 0'dan büyük, en fazla ${MAX_WORKER_TIMEOUT_MIN} dakika olmalı: ${minutes}`);
  }
  return Math.round(value * 60_000);
}

module.exports = {
  REPORT_KIND,
  REPORT_VERSION,
  COST_SCENARIOS,
  THRESHOLDS,
  parseDay,
  buildExperimentConfig,
  splitRange,
  checkProtocol,
  neighborValues,
  planRuns,
  periodStats,
  portfolioEquity,
  windowTable,
  evaluateCriteria,
  trapChecklist,
  buildReport,
  renderMarkdown,
  runExperiment,
  trimAtGaps,
  attachFunding,
  parseMetrics,
  attachMetrics,
  strategyProvenance,
  workerTimeoutMs,
};
