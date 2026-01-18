import { createContext, useContext, useReducer, useCallback, type ReactNode } from 'react';
import type {
  DashboardState,
  StockData,
  LunarData,
  DateRange,
  AppError,
  DisplayOptions,
  AnimationState,
} from '@/types';
import { createDateRangeFromPreset } from '@/utils/dateUtils';

// Action types
type DashboardAction =
  | { type: 'SET_TICKER'; payload: string }
  | { type: 'SET_DATE_RANGE'; payload: DateRange }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_STOCK_DATA'; payload: StockData }
  | { type: 'SET_LUNAR_DATA'; payload: LunarData }
  | { type: 'SET_ERROR'; payload: AppError | null }
  | { type: 'SET_DISPLAY_OPTIONS'; payload: Partial<DisplayOptions> }
  | { type: 'SET_ANIMATION_STATE'; payload: Partial<AnimationState> }
  | { type: 'RESET_ERROR' };

// Initial state
const initialAnimationState: AnimationState = {
  isPlaying: false,
  currentIndex: 0,
  speed: 100,
  loop: true,
};

const initialDisplayOptions: DisplayOptions = {
  chartType: 'line',
  showQuarterMoons: false,
  showRotatingMoon: true,
  enableZoom: true,
};

const initialState: DashboardState = {
  ticker: 'AAPL',
  dateRange: createDateRangeFromPreset('3M'),
  stockData: null,
  lunarData: null,
  isLoading: false,
  error: null,
  animationState: initialAnimationState,
  displayOptions: initialDisplayOptions,
};

// Reducer
function dashboardReducer(state: DashboardState, action: DashboardAction): DashboardState {
  switch (action.type) {
    case 'SET_TICKER':
      // Preserve date range when changing ticker (Property 10)
      return {
        ...state,
        ticker: action.payload,
        error: null,
      };

    case 'SET_DATE_RANGE':
      return {
        ...state,
        dateRange: action.payload,
        error: null,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    case 'SET_STOCK_DATA':
      return {
        ...state,
        stockData: action.payload,
        isLoading: false,
      };

    case 'SET_LUNAR_DATA':
      return {
        ...state,
        lunarData: action.payload,
      };

    case 'SET_ERROR':
      // Preserve previous data on error (Property 9)
      return {
        ...state,
        error: action.payload,
        isLoading: false,
      };

    case 'RESET_ERROR':
      return {
        ...state,
        error: null,
      };

    case 'SET_DISPLAY_OPTIONS':
      return {
        ...state,
        displayOptions: {
          ...state.displayOptions,
          ...action.payload,
        },
      };

    case 'SET_ANIMATION_STATE':
      return {
        ...state,
        animationState: {
          ...state.animationState,
          ...action.payload,
        },
      };

    default:
      return state;
  }
}

// Context
interface DashboardContextValue {
  state: DashboardState;
  setTicker: (ticker: string) => void;
  setDateRange: (range: DateRange) => void;
  setLoading: (loading: boolean) => void;
  setStockData: (data: StockData) => void;
  setLunarData: (data: LunarData) => void;
  setError: (error: AppError | null) => void;
  resetError: () => void;
  setDisplayOptions: (options: Partial<DisplayOptions>) => void;
  setAnimationState: (state: Partial<AnimationState>) => void;
}

const DashboardContext = createContext<DashboardContextValue | null>(null);

// Provider component
interface DashboardProviderProps {
  children: ReactNode;
  initialState?: Partial<DashboardState>;
}

export function DashboardProvider({ children, initialState: customInitial }: DashboardProviderProps) {
  const [state, dispatch] = useReducer(
    dashboardReducer,
    customInitial ? { ...initialState, ...customInitial } : initialState
  );

  const setTicker = useCallback((ticker: string) => {
    dispatch({ type: 'SET_TICKER', payload: ticker });
  }, []);

  const setDateRange = useCallback((range: DateRange) => {
    dispatch({ type: 'SET_DATE_RANGE', payload: range });
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    dispatch({ type: 'SET_LOADING', payload: loading });
  }, []);

  const setStockData = useCallback((data: StockData) => {
    dispatch({ type: 'SET_STOCK_DATA', payload: data });
  }, []);

  const setLunarData = useCallback((data: LunarData) => {
    dispatch({ type: 'SET_LUNAR_DATA', payload: data });
  }, []);

  const setError = useCallback((error: AppError | null) => {
    dispatch({ type: 'SET_ERROR', payload: error });
  }, []);

  const resetError = useCallback(() => {
    dispatch({ type: 'RESET_ERROR' });
  }, []);

  const setDisplayOptions = useCallback((options: Partial<DisplayOptions>) => {
    dispatch({ type: 'SET_DISPLAY_OPTIONS', payload: options });
  }, []);

  const setAnimationState = useCallback((animState: Partial<AnimationState>) => {
    dispatch({ type: 'SET_ANIMATION_STATE', payload: animState });
  }, []);

  const value: DashboardContextValue = {
    state,
    setTicker,
    setDateRange,
    setLoading,
    setStockData,
    setLunarData,
    setError,
    resetError,
    setDisplayOptions,
    setAnimationState,
  };

  return (
    <DashboardContext.Provider value={value}>
      {children}
    </DashboardContext.Provider>
  );
}

// Hook to use dashboard context
export function useDashboard(): DashboardContextValue {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}

// Export reducer for testing
export { dashboardReducer, initialState };
export type { DashboardAction };
