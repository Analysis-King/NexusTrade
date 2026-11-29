/**
 * NexusTrade domain tipleri.
 *
 * Bu dosya iş mantığı modellerinin tek kaynak doğrusudur (single source of truth).
 * API contract'ı, storage, frontend tipleri buradan türetilir.
 */

/* ─── Binance / Market ─────────────────────────────────────── */

export type Interval =
  | '1m' | '3m' | '5m' | '15m' | '30m'
  | '1h' | '2h' | '4h' | '6h' | '8h' | '12h'
  | '1d' | '3d' | '1w' | '1M';

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT' | 'STOP_LOSS' | 'TAKE_PROFIT' | 'STOP_LOSS_LIMIT' | 'TAKE_PROFIT_LIMIT';
export type OrderStatus = 'NEW' | 'PARTIALLY_FILLED' | 'FILLED' | 'CANCELED' | 'REJECTED' | 'EXPIRED';

export interface Candle {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  closeTime: number;
}

export interface SymbolFilters {
  /** Fiyat tickSize, lotSize stepSize gibi Binance kuralları. */
  tickSize: number;
  stepSize: number;
  minNotional: number;
  minQty: number;
}

/* ─── Bot ──────────────────────────────────────────────────── */

export type BotStatus = 'idle' | 'running' | 'paused' | 'error' | 'stopped';
export type BotMode = 'paper' | 'live';
export type StopLossMode = 'percent' | 'target_ratio' | 'strategy';
/** notional: sabit tutar (maxPositionUsd); risk: islem basina sermayenin riskPerTradePct'i. */
export type PositionSizing = 'notional' | 'risk';
/** Vadeli islem maliyet modeli (F1-3). */
export type MarginMode = 'none' | 'isolated';
export type FundingMode = 'none' | 'fixed' | 'historical';

export interface BotRiskConfig {
  /** Yüzde olarak (örn. 2 = %2) — bot başına. */
  maxLossPct: number;
  /** Yüzde olarak — bot başına. */
  takeProfitPct: number;
  /** USDT cinsinden — bot başına maksimum açık pozisyon. */
  maxPositionUsd: number;
  /** USDT cinsinden — günlük zarar limiti, aşılırsa bot durur. */
  dailyMaxLossUsd: number;
  /** Evrensel SL modeli: yuzde, TP mesafesi orani, veya stratejinin verdigi seviye. */
  stopLossMode?: StopLossMode;
  /** stopLossMode target_ratio ise TP mesafesinin kac kati risk alinacak. */
  stopLossTargetRatio?: number;
  /** Evrensel kaldirac/notional carpani. Paper modda pozisyon buyuklugunu olceklendirir. */
  leverage?: number;
  /**
   * Pozisyon buyuklugu (F1-2). risk: adet = (sermaye x riskPerTradePct) / |giris - SL|,
   * ust sinir maxPositionUsd. Verilmezse notional (eski davranis).
   */
  positionSizing?: PositionSizing;
  /** Yuzde olarak (orn. 1 = %1): islem basina riske edilen sermaye. */
  riskPerTradePct?: number;
  /** 'isolated': pozisyon marjini = notional / kaldirac, likidasyon fiyatina dokununca marjin
   * kadar kayipla kapanir (F1-3). Varsayilan 'none'. */
  marginMode?: MarginMode;
  /** Bakim marjini yuzdesi (orn. 1 = %1); likidasyon fiyatini belirler. */
  maintenanceMarginPct?: number;
  /** Fonlama: 'fixed' her 8 saatte fundingRateBps, 'historical' Binance vadeli fonlama gecmisi. */
  fundingMode?: FundingMode;
  /** Sabit fonlama orani, baz puan (1 = %0.01) / 8 saat; pozitifse long oder. */
  fundingRateBps?: number;
}

export interface BotConfig {
  id: string;
  name: string;
  symbol: string;
  interval: Interval;
  mode: BotMode;
  status: BotStatus;
  /** Hangi strateji dosyası kullanılacak. */
  strategyId: string;
  /** Stratejiye geçilecek parametre objesi (strateji-spesifik). */
  strategyParams: Record<string, unknown>;
  risk: BotRiskConfig;
  /** Sermaye — paper modda sanal, live modda referans. */
  capitalUsd: number;
  createdAt: number;
  updatedAt: number;
  /** Son hata mesajı (status === 'error' ise). */
  lastError?: string;
  /**
   * Paper botun yurutme cekirdegi durumu (pozisyon, bekleyen sinyal, sermaye) ve en son
   * islenen mumun acilis zamani. Yeniden baslatmada buradan devam edilir.
   */
  paperCore?: PaperCoreSnapshot;
}

export interface PaperCoreSnapshot {
  state: Record<string, unknown>;
  lastCandleT: number | null;
}

/* ─── Trade & Pozisyon ─────────────────────────────────────── */

export interface Trade {
  id: string;
  botId: string;
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  price: number;
  feeUsd: number;
  pnlUsd?: number;
  stopLossPrice?: number;
  takeProfitPrice?: number;
  meta?: Record<string, unknown>;
  mode: BotMode;
  /** Binance'de ilgili order ID (live modda). */
  exchangeOrderId?: string;
  /** Idempotency için client-side ID. */
  clientOrderId: string;
  createdAt: number;
}

export interface Position {
  botId: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  entryPrice: number;
  /** Anlık fiyatla hesaplanan PnL (servis tarafında türetilir). */
  unrealizedPnlUsd?: number;
  stopLossPrice?: number;
  takeProfitPrice?: number;
  meta?: Record<string, unknown>;
  openedAt: number;
}

export interface DrawingPoint {
  time: number;
  price?: number;
  value?: number;
}

export type StrategyDrawing =
  | {
      type: 'plot';
      title?: string;
      points: DrawingPoint[];
      color?: string;
      linewidth?: number;
      style?: string;
      linestyle?: string;
      group?: string;
      role?: string;
      force_overlay?: boolean;
    }
  | {
      type: 'line';
      first: DrawingPoint;
      second: DrawingPoint;
      color?: string;
      style?: string;
      width?: number;
      group?: string;
      role?: string;
      force_overlay?: boolean;
    }
  | {
      type: 'label';
      point: DrawingPoint;
      text?: string;
      color?: string;
      textcolor?: string;
      style?: string;
      size?: string;
      group?: string;
      role?: string;
      force_overlay?: boolean;
    };

/* ─── Strateji & İndikatör ─────────────────────────────────── */

export interface StrategyMetadata {
  id: string;
  name: string;
  description: string;
  /** Beklenen parametre şeması — UI form üretimi için. */
  paramsSchema: ParamsSchema;
  /** Hangi indikatörlere ihtiyacı var (UI ön-yükleme için). */
  indicators?: string[];
}

export interface ParamsSchema {
  fields: ParamsField[];
}

export interface ParamsField {
  key: string;
  label: string;
  type: 'number' | 'string' | 'boolean' | 'select';
  default: unknown;
  min?: number;
  max?: number;
  options?: Array<{ value: string; label: string }>;
}

/* ─── API contract — generic response zarfı ────────────────── */

export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string; details?: unknown } };
