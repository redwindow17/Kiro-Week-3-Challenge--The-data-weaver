import type { StockData, StockDataPoint, AppError } from '@/types';
import { ErrorType } from '@/types';
import { CacheService, cacheService } from './cacheService';

// Using a CORS proxy for Yahoo Finance API
const YAHOO_FINANCE_PROXY = 'https://query1.finance.yahoo.com/v8/finance/chart';

interface YahooChartResult {
  meta: {
    symbol: string;
    regularMarketPrice: number;
  };
  timestamp: number[];
  indicators: {
    quote: Array<{
      open: number[];
      high: number[];
      low: number[];
      close: number[];
      volume: number[];
    }>;
  };
}

interface YahooChartResponse {
  chart: {
    result: YahooChartResult[] | null;
    error: { code: string; description: string } | null;
  };
}

/**
 * Validates a stock ticker symbol format
 */
export function isValidTicker(ticker: string): boolean {
  // Basic validation: 1-5 uppercase letters, optionally with dots or hyphens
  const tickerRegex = /^[A-Z]{1,5}([.-][A-Z]{1,2})?$/;
  return tickerRegex.test(ticker.toUpperCase());
}

/**
 * Fetches stock data from Yahoo Finance API
 */
export async function fetchStockData(
  ticker: string,
  startDate: string,
  endDate: string
): Promise<StockData> {
  const normalizedTicker = ticker.toUpperCase();
  
  if (!isValidTicker(normalizedTicker)) {
    throw createError('INVALID_TICKER', `Invalid ticker symbol: ${ticker}`);
  }

  // Check cache first
  const cacheKey = CacheService.stockKey(normalizedTicker, startDate, endDate);
  const cached = cacheService.get<StockData>(cacheKey);
  if (cached) {
    return cached;
  }

  // Convert dates to Unix timestamps
  const period1 = Math.floor(new Date(startDate).getTime() / 1000);
  const period2 = Math.floor(new Date(endDate).getTime() / 1000);

  const url = `${YAHOO_FINANCE_PROXY}/${normalizedTicker}?period1=${period1}&period2=${period2}&interval=1d`;

  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      if (response.status === 404) {
        throw createError('INVALID_TICKER', `Ticker not found: ${normalizedTicker}`);
      }
      throw createError('NETWORK_ERROR', `HTTP error: ${response.status}`);
    }

    const json: YahooChartResponse = await response.json();

    if (json.chart.error) {
      throw createError('INVALID_TICKER', json.chart.error.description);
    }

    if (!json.chart.result || json.chart.result.length === 0) {
      throw createError('NO_DATA', `No data available for ${normalizedTicker}`);
    }

    const result = json.chart.result[0];
    if (!result) {
      throw createError('NO_DATA', `No data available for ${normalizedTicker}`);
    }
    const stockData = parseYahooResponse(normalizedTicker, result);

    if (stockData.data.length === 0) {
      throw createError('NO_DATA', `No trading data for the selected period`);
    }

    // Cache the result
    cacheService.set(cacheKey, stockData);

    return stockData;
  } catch (error) {
    if (isAppError(error)) {
      throw error;
    }
    throw createError('NETWORK_ERROR', `Failed to fetch stock data: ${(error as Error).message}`);
  }
}

/**
 * Parses Yahoo Finance API response to StockData format
 */
function parseYahooResponse(ticker: string, result: YahooChartResult): StockData {
  const { timestamp, indicators } = result;
  const quote = indicators.quote[0];
  
  if (!quote) {
    return { ticker, data: [], fetchedAt: Date.now() };
  }

  const data: StockDataPoint[] = [];

  for (let i = 0; i < timestamp.length; i++) {
    const ts = timestamp[i];
    const open = quote.open[i];
    const high = quote.high[i];
    const low = quote.low[i];
    const close = quote.close[i];
    const volume = quote.volume[i];

    // Skip entries with null values (non-trading days)
    if (ts != null && open != null && high != null && low != null && close != null && volume != null) {
      const date = new Date(ts * 1000);
      data.push({
        date: date.toISOString().split('T')[0] ?? '',
        open,
        high,
        low,
        close,
        volume,
      });
    }
  }

  return {
    ticker,
    data,
    fetchedAt: Date.now(),
  };
}

/**
 * Creates an AppError object
 */
function createError(type: keyof typeof ErrorType, message: string): AppError {
  return {
    type: ErrorType[type],
    message,
    retryable: type === 'NETWORK_ERROR',
    timestamp: Date.now(),
  };
}

/**
 * Type guard for AppError
 */
function isAppError(error: unknown): error is AppError {
  return (
    typeof error === 'object' &&
    error !== null &&
    'type' in error &&
    'message' in error &&
    'retryable' in error
  );
}
