/**
 * Backend domain tipleri — mirror.
 *
 * src/types/domain.ts'in eşi. İdealde OpenAPI/codegen ile otomatik tutarız;
 * şimdilik elle senkron — değişirse iki yerde de güncellenir.
 */

export type Interval =
  | '1m' | '3m' | '5m' | '15m' | '30m'
  | '1h' | '2h' | '4h' | '6h' | '8h' | '12h'
  | '1d' | '3d' | '1w' | '1M';

export type OrderSide = 'BUY' | 'SELL';
export type OrderType = 'MARKET' | 'LIMIT' | 'STOP_LOSS' | 'TAKE_PROFIT' | 'STOP_LOSS_LIMIT' | 'TAKE_PROFIT_LIMIT';
export type BotStatus = 'idle' | 'running' | 'paused' | 'error' | 'stopped';
export type BotMode = 'paper' | 'live';
export type Signal = 'buy' | 'sell' | 'hold';
export type StopLossMode = 'percent' | 'target_ratio' | 'strategy';

export interface Candle {
  openTime: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  closeTime: number;
}

export interface BotRiskConfig {
  maxLossPct: number;
  takeProfitPct: number;
  maxPositionUsd: number;
  dailyMaxLossUsd: number;
  stopLossMode?: StopLossMode;
  stopLossTargetRatio?: number;
  leverage?: number;
  /** notional: sabit tutar (maxPositionUsd); risk: islem basina sermayenin riskPerTradePct'i. */
  positionSizing?: 'notional' | 'risk';
  riskPerTradePct?: number;
  /** Vadeli islem maliyetleri (F1-3): izole marjin (likidasyon) ve fonlama. */
  marginMode?: 'none' | 'isolated';
  maintenanceMarginPct?: number;
  fundingMode?: 'none' | 'fixed' | 'historical';
  fundingRateBps?: number;
}

export interface BotConfig {
  id: string;
  name: string;
  symbol: string;
  interval: Interval;
  mode: BotMode;
  status: BotStatus;
  strategyId: string;
  strategyParams: Record<string, unknown>;
  risk: BotRiskConfig;
  capitalUsd: number;
  createdAt: number;
  updatedAt: number;
  lastError?: string;
}

export interface Position {
  botId: string;
  symbol: string;
  side: OrderSide;
  quantity: number;
  entryPrice: number;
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
  exchangeOrderId?: string;
  clientOrderId: string;
  createdAt: number;
}

export interface BotSnapshot {
  config: BotConfig;
  state: {
    position: Position | null;
    realizedPnlUsd: number;
    todayPnlUsd: number;
    candleCount: number;
    lastTickAt: number | null;
    lastSignal: Signal | null;
    drawings: StrategyDrawing[];
  };
}

export interface PaperPortfolioPosition {
  id: string;
  symbol: string;
  side: 'long' | 'short';
  rawEntry?: number;
  entry: number;
  sl: number;
  tp: number;
  targetPct: number;
  qty?: number;
  signalTime?: number;
  entryTime?: number;
  allocation?: number;
  entryFee?: number;
  lastCheckedT?: number;
  signalKey?: string;
  openedAtIso: string;
  meta?: Record<string, unknown>;
}

export interface PaperPortfolioTrade {
  id: string;
  symbol: string;
  side: 'long' | 'short';
  entryTime: number;
  entryTimeIso?: string;
  entryPrice: number;
  slPrice?: number;
  tpPrice?: number;
  exitTime: number;
  exitTimeIso?: string;
  exitPrice: number;
  allocation?: number;
  netPnl: number;
  pnlPct?: number;
  accountReturnPct?: number;
  fees?: number;
  rMultiple?: number | null;
  fundingFee?: number;
  liqPrice?: number | null;
  reason?: string;
  meta?: Record<string, unknown>;
}

export interface PaperPortfolioReport {
  sourceFile: string;
  generatedAt: number;
  generatedAtIso: string;
  startedAtIso: string;
  stopAtIso: string;
  stoppedAtIso?: string | null;
  /** running: islem aciyor · closing: sure doldu, acik pozisyonlar kapaniyor · completed · stopped: elle durduruldu */
  status: 'running' | 'closing' | 'completed' | 'stopped' | string;
  runtimeStatus?: 'running' | 'closing' | 'stale' | 'completed' | 'stopped' | string;
  runtimeAlive?: boolean;
  runtimePid?: number | null;
  runtimeStale?: boolean;
  /** Supervisor yonetiyor mu; durdur/uzat sadece bunlarda var. */
  controllable?: boolean;
  pendingAction?: 'stop' | 'extend' | null;
  actionError?: string | null;
  elapsedDays: number;
  remainingDays: number;
  config: {
    botName?: string;
    strategyFile?: string;
    interval?: string;
    symbolCount?: number;
    maxPositions?: number;
    portfolioLeverage?: number;
  };
  symbols: string[];
  metrics: {
    realizedEquity: number;
    markEquity: number;
    totalReturnPct: number;
    markReturnPct: number;
    compoundDailyReturnPct: number;
    markCompoundDailyReturnPct: number;
    closedTrades: number;
    openPositions: number;
    winRatePct: number | null;
    markMaxDrawdownPct: number;
    /** F1-2 sonrasi portfoylerde: islem basina ortalama R ve R'si olan islem sayisi. */
    avgR?: number | null;
    rTrades?: number;
    /** F1-3 sonrasi portfoylerde: net odenen fonlama (+) ve likidasyonla kapanan islem sayisi. */
    fundingFees?: number;
    liquidations?: number;
  };
  openPositions: PaperPortfolioPosition[];
  recentTrades?: PaperPortfolioTrade[];
}

export interface Ticker24h {
  symbol: string;
  lastPrice: string;
  priceChange: string;
  priceChangePercent: string;
  highPrice: string;
  lowPrice: string;
  volume: string;
  quoteVolume: string;
}

export interface OrderBook {
  lastUpdateId: number;
  bids: [string, string][];
  asks: [string, string][];
}

export interface RecentTrade {
  id: number;
  price: string;
  qty: string;
  time: number;
  isBuyerMaker: boolean;
}

/* ─── API zarfı ────────────────────────────────────────── */

export type ApiResponse<T> =
  | { ok: true; data: T }
  | { ok: false; error: { code: string; message: string; details?: unknown } };
