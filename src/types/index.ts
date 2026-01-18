// Stock Data Types
export interface StockDataPoint {
  date: string;           // ISO date string YYYY-MM-DD
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface StockData {
  ticker: string;
  data: StockDataPoint[];
  fetchedAt: number;      // Unix timestamp for cache validation
}

// Moon Phase Types
export type MoonPhaseName = 'New Moon' | 'First Quarter' | 'Full Moon' | 'Last Quarter';

export interface MoonPhaseData {
  date: string;           // ISO date string YYYY-MM-DD
  phase: MoonPhaseName;
  illumination: number;   // 0-1 percentage
}

export interface LunarData {
  startDate: string;
  endDate: string;
  phases: MoonPhaseData[];
  fetchedAt: number;
}

// Combined Chart Data
export interface ChartDataPoint {
  date: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  moonPhase: MoonPhaseName | null;
  isFullMoon: boolean;
  isNewMoon: boolean;
}

// Date Range
export interface DateRange {
  startDate: string;
  endDate: string;
}

// Animation State
export interface AnimationState {
  isPlaying: boolean;
  currentIndex: number;
  speed: number;          // milliseconds per frame
  loop: boolean;
}

// Display Options
export interface DisplayOptions {
  chartType: 'line' | 'candlestick';
  showQuarterMoons: boolean;
  showRotatingMoon: boolean;
  enableZoom: boolean;
}

// Application State
export interface DashboardState {
  ticker: string;
  dateRange: DateRange;
  stockData: StockData | null;
  lunarData: LunarData | null;
  isLoading: boolean;
  error: AppError | null;
  animationState: AnimationState;
  displayOptions: DisplayOptions;
}

// Error Types
export enum ErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  INVALID_TICKER = 'INVALID_TICKER',
  NO_DATA = 'NO_DATA',
  PARSE_ERROR = 'PARSE_ERROR',
  CACHE_ERROR = 'CACHE_ERROR',
}

export interface AppError {
  type: ErrorType;
  message: string;
  retryable: boolean;
  timestamp: number;
}

// API Response Types
export interface StockAPIResponse {
  ticker: string;
  data: StockDataPoint[];
}

export interface MoonAPIResponse {
  phases: MoonPhaseData[];
}

// Cache Types
export interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}
