/**
 * Binance USDⓈ-M vadeli işlem fonlama oranı geçmişi (F1-3).
 *
 * Herkese açık uç nokta, API anahtarı gerekmez: GET /fapi/v1/fundingRate (sayfa başına en fazla
 * 1000 satır). Sonuç [an, oran] çiftleri; yürütme çekirdeği bunu `funding_rates` olarak alır
 * (python/workers/execution_core.py, `funding_mode: historical`). Oran pozitifse long öder.
 *
 * Mumlar spot'tan geliyor; fonlama aynı sembolün vadeli kontratından. Vadeli işlemde olmayan
 * sembolde ValidationError fırlatılır.
 */
/* global fetch, Response, AbortSignal, URL -- Node 18+ globalleri; eslint ayari bunlari tanimiyor */
import { ValidationError } from '../../utils/errors.js';

export type FundingRateRow = [time: number, rate: number];

export const FUNDING_API_URL = 'https://fapi.binance.com';
const PAGE_LIMIT = 1000;
const MAX_PAGES = 200;
const REQUEST_TIMEOUT_MS = 20_000;

type FetchLike = (url: string, init?: { signal?: AbortSignal }) => Promise<Response>;

export interface FundingFetchOptions {
  fetchImpl?: FetchLike;
  baseUrl?: string;
  attempts?: number;
}

/** [startTime, endTime] aralığındaki fonlama anları ve oranları, zamana göre sıralı. */
export async function fetchFundingRates(
  symbol: string,
  startTime: number,
  endTime: number,
  options: FundingFetchOptions = {}
): Promise<FundingRateRow[]> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const baseUrl = options.baseUrl ?? FUNDING_API_URL;
  const byTime = new Map<number, number>();
  let cursor = Math.max(0, Math.floor(startTime));
  const end = Math.floor(endTime);

  for (let page = 0; page < MAX_PAGES && cursor <= end; page++) {
    const url = new URL('/fapi/v1/fundingRate', baseUrl);
    url.searchParams.set('symbol', symbol);
    url.searchParams.set('startTime', String(cursor));
    url.searchParams.set('endTime', String(end));
    url.searchParams.set('limit', String(PAGE_LIMIT));
    const rows = await requestRows(fetchImpl, url.toString(), symbol, options.attempts ?? 3);
    let last = -1;
    for (const row of rows) {
      const time = Number(row.fundingTime);
      const rate = Number(row.fundingRate);
      if (!Number.isFinite(time) || !Number.isFinite(rate)) continue;
      if (time >= startTime && time <= endTime) byTime.set(time, rate);
      last = Math.max(last, time);
    }
    if (rows.length < PAGE_LIMIT || last < cursor) break;
    cursor = last + 1;
  }

  return [...byTime.entries()].sort((a, b) => a[0] - b[0]);
}

async function requestRows(
  fetchImpl: FetchLike,
  url: string,
  symbol: string,
  attempts: number
): Promise<Array<{ fundingTime?: unknown; fundingRate?: unknown }>> {
  let lastError: unknown = null;
  for (let attempt = 1; attempt <= Math.max(1, attempts); attempt++) {
    try {
      const response = await fetchImpl(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
      if (response.ok) {
        const body = (await response.json()) as unknown;
        if (!Array.isArray(body)) throw new Error('Beklenmeyen fonlama cevabi');
        return body as Array<{ fundingTime?: unknown; fundingRate?: unknown }>;
      }
      const text = await response.text().catch(() => '');
      if (response.status === 400) {
        // Binance: {"code":-1121,"msg":"Invalid symbol."}: sembol vadeli islemde yok.
        throw new ValidationError(
          `${symbol} icin Binance vadeli islem fonlama verisi yok (${errorMessage(text) || 'HTTP 400'})`
        );
      }
      throw new Error(`Fonlama verisi alinamadi: HTTP ${response.status} ${errorMessage(text)}`.trim());
    } catch (err) {
      if (err instanceof ValidationError) throw err;
      lastError = err;
      if (attempt < attempts) await sleep(500 * attempt);
    }
  }
  throw lastError instanceof Error ? lastError : new Error(String(lastError));
}

function errorMessage(text: string): string {
  try {
    const parsed = JSON.parse(text) as { msg?: unknown };
    return typeof parsed.msg === 'string' ? parsed.msg : text.slice(0, 200);
  } catch {
    return text.slice(0, 200);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Parametrelerde geçmiş fonlama isteniyor mu (strateji/çekirdek parametresi `funding_mode`). */
export function wantsHistoricalFunding(params: Record<string, unknown> | undefined): boolean {
  return String(params?.funding_mode ?? '').trim().toLowerCase() === 'historical';
}

/** Backtest için: geçmiş fonlama isteniyorsa aralığın fonlama oranları, değilse undefined. */
export async function historicalFundingRates(
  symbol: string,
  params: Record<string, unknown> | undefined,
  range: { startTime: number; endTime: number },
  fetcher: typeof fetchFundingRates = fetchFundingRates
): Promise<FundingRateRow[] | undefined> {
  if (!wantsHistoricalFunding(params)) return undefined;
  return fetcher(symbol, range.startTime, range.endTime);
}
