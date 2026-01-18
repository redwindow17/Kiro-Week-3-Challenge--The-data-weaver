# Design Document: Lunar Stock-Moon Patterns Dashboard

## Overview

The Lunar Stock-Moon Patterns Dashboard is a React-based web application that visualizes correlations between stock price movements and lunar phases. The application fetches historical stock data from Yahoo Finance (via a proxy API) and lunar phase data from an astronomy API, then renders an interactive time series chart with moon phase overlays, animations, and user controls.

### Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Charting Library**: Recharts (built on D3.js, supports custom overlays and animations)
- **State Management**: React Context + useReducer for global state
- **Styling**: Tailwind CSS for responsive design
- **Data Fetching**: Fetch API with async/await
- **Animation**: Framer Motion for smooth transitions and effects
- **Build Tool**: Vite for fast development and optimized builds
- **Testing**: Vitest + fast-check for property-based testing

### Key Design Decisions

1. **React + TypeScript**: Provides type safety, component reusability, and excellent tooling
2. **Recharts over D3.js directly**: Easier React integration while still allowing custom components
3. **Framer Motion**: Declarative animations that integrate well with React's component model
4. **Client-side caching**: LocalStorage for caching API responses to reduce API calls

## Architecture

```mermaid
graph TB
    subgraph "Frontend (React)"
        UI[UI Components]
        State[State Management]
        Cache[Cache Layer]
    end
    
    subgraph "Data Services"
        StockAPI[Stock Data Service]
        MoonAPI[Moon Phase Service]
    end
    
    subgraph "External APIs"
        Yahoo[Yahoo Finance API]
        Astronomy[Astronomy API]
    end
    
    UI --> State
    State --> Cache
    Cache --> StockAPI
    Cache --> MoonAPI
    StockAPI --> Yahoo
    MoonAPI --> Astronomy
```

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant State
    participant Cache
    participant API
    
    User->>UI: Select ticker/date range
    UI->>State: Dispatch action
    State->>Cache: Check cache
    alt Cache hit
        Cache-->>State: Return cached data
    else Cache miss
        Cache->>API: Fetch data
        API-->>Cache: Return data
        Cache->>Cache: Store in cache
        Cache-->>State: Return data
    end
    State-->>UI: Update with new data
    UI-->>User: Render chart
```

## Components and Interfaces

### Component Hierarchy

```mermaid
graph TD
    App[App]
    App --> Header[Header]
    App --> Dashboard[Dashboard]
    App --> Footer[Footer]
    
    Dashboard --> Controls[ControlPanel]
    Dashboard --> Chart[StockChart]
    Dashboard --> Animation[AnimationControls]
    
    Controls --> TickerSelect[TickerSelector]
    Controls --> DateRange[DateRangePicker]
    Controls --> Options[DisplayOptions]
    
    Chart --> CandleChart[CandlestickChart]
    Chart --> MoonOverlay[MoonPhaseOverlay]
    Chart --> Tooltip[ChartTooltip]
    
    Animation --> PlayButton[PlayPauseButton]
    Animation --> Slider[ProgressSlider]
    Animation --> MoonIcon[RotatingMoonIcon]
```

### Core Interfaces

```typescript
// Stock Data Types
interface StockDataPoint {
  date: string;           // ISO date string YYYY-MM-DD
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

interface StockData {
  ticker: string;
  data: StockDataPoint[];
  fetchedAt: number;      // Unix timestamp for cache validation
}

// Moon Phase Types
type MoonPhaseName = 'New Moon' | 'First Quarter' | 'Full Moon' | 'Last Quarter';

interface MoonPhaseData {
  date: string;           // ISO date string YYYY-MM-DD
  phase: MoonPhaseName;
  illumination: number;   // 0-1 percentage
}

interface LunarData {
  startDate: string;
  endDate: string;
  phases: MoonPhaseData[];
  fetchedAt: number;
}

// Combined Chart Data
interface ChartDataPoint {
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

// Application State
interface DashboardState {
  ticker: string;
  dateRange: DateRange;
  stockData: StockData | null;
  lunarData: LunarData | null;
  isLoading: boolean;
  error: string | null;
  animationState: AnimationState;
  displayOptions: DisplayOptions;
}

interface DateRange {
  startDate: string;
  endDate: string;
}

interface AnimationState {
  isPlaying: boolean;
  currentIndex: number;
  speed: number;          // milliseconds per frame
  loop: boolean;
}

interface DisplayOptions {
  chartType: 'line' | 'candlestick';
  showQuarterMoons: boolean;
  showRotatingMoon: boolean;
  enableZoom: boolean;
}

// API Response Types
interface StockAPIResponse {
  ticker: string;
  data: StockDataPoint[];
}

interface MoonAPIResponse {
  phases: MoonPhaseData[];
}

// Cache Types
interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}
```

### Service Interfaces

```typescript
// Stock Data Service
interface IStockDataService {
  fetchStockData(ticker: string, startDate: string, endDate: string): Promise<StockData>;
  validateTicker(ticker: string): Promise<boolean>;
}

// Moon Phase Service
interface IMoonPhaseService {
  fetchMoonPhases(startDate: string, endDate: string): Promise<LunarData>;
  getMoonPhaseForDate(date: string): MoonPhaseName;
}

// Cache Service
interface ICacheService {
  get<T>(key: string): CacheEntry<T> | null;
  set<T>(key: string, data: T, ttlMs: number): void;
  remove(key: string): void;
  clear(): void;
  isExpired(entry: CacheEntry<unknown>): boolean;
}

// Data Serialization
interface ISerializer<T> {
  serialize(data: T): string;
  deserialize(json: string): T;
}
```

## Data Models

### Stock Data Model

```typescript
class StockDataModel {
  private data: StockDataPoint[];
  
  constructor(data: StockDataPoint[]) {
    this.data = this.sortByDate(data);
  }
  
  getDataInRange(start: string, end: string): StockDataPoint[];
  getHighestPrice(): { date: string; price: number };
  getLowestPrice(): { date: string; price: number };
  getAverageVolume(): number;
}
```

### Lunar Data Model

```typescript
class LunarDataModel {
  private phases: MoonPhaseData[];
  
  constructor(phases: MoonPhaseData[]) {
    this.phases = phases;
  }
  
  getPhaseForDate(date: string): MoonPhaseName | null;
  getFullMoonDates(): string[];
  getNewMoonDates(): string[];
  getAllKeyDates(): MoonPhaseData[];
}
```

### Combined Chart Data Model

```typescript
class ChartDataModel {
  private stockData: StockDataModel;
  private lunarData: LunarDataModel;
  
  mergeData(): ChartDataPoint[];
  getDataForAnimation(frameIndex: number): ChartDataPoint[];
}
```

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Data Serialization Round Trip
*For any* valid StockData or LunarData object, serializing to JSON and then deserializing should produce an object equivalent to the original.
**Validates: Requirements 12.3**

### Property 2: Cache Expiration Consistency
*For any* cache entry with a timestamp and TTL, the entry should be considered expired if and only if the current time exceeds timestamp + TTL.
**Validates: Requirements 12.4**

### Property 3: Date Range Filtering Preserves Order
*For any* stock data array and valid date range, filtering the data should return a subset that maintains chronological order and contains only dates within the specified range.
**Validates: Requirements 3.3, 5.2**

### Property 4: Moon Phase Assignment Completeness
*For any* date within a lunar cycle, the moon phase service should return exactly one of the four defined phases (New Moon, First Quarter, Full Moon, Last Quarter) or null for dates between key phases.
**Validates: Requirements 2.2**

### Property 5: Chart Data Merge Preserves Stock Data
*For any* stock data array and lunar data array, merging them should produce a result where every stock data point is present with its original values unchanged.
**Validates: Requirements 4.1, 3.1**

### Property 6: Tooltip Data Accuracy
*For any* chart data point, the tooltip should display the exact date, close price, and moon phase from that data point without modification.
**Validates: Requirements 7.1, 7.2**

### Property 7: Animation Index Bounds
*For any* animation state with a data array of length N, the currentIndex should always be in the range [0, N-1] when playing, and incrementing at the last index should either loop to 0 or stop.
**Validates: Requirements 8.1, 8.4**

### Property 8: Zoom Maintains Data Alignment
*For any* zoom level and pan position, moon phase markers should remain aligned with their corresponding stock data dates on the x-axis.
**Validates: Requirements 11.4**

### Property 9: Error State Preserves Previous Data
*For any* dashboard state with loaded data, if a subsequent API call fails, the previously loaded stock and lunar data should remain unchanged in state.
**Validates: Requirements 13.3**

### Property 10: Ticker Change Preserves Date Range
*For any* dashboard state with a selected date range, changing the ticker symbol should not modify the startDate or endDate values.
**Validates: Requirements 6.3**

## Error Handling

### Error Types

```typescript
enum ErrorType {
  NETWORK_ERROR = 'NETWORK_ERROR',
  INVALID_TICKER = 'INVALID_TICKER',
  NO_DATA = 'NO_DATA',
  PARSE_ERROR = 'PARSE_ERROR',
  CACHE_ERROR = 'CACHE_ERROR',
}

interface AppError {
  type: ErrorType;
  message: string;
  retryable: boolean;
  timestamp: number;
}
```

### Error Handling Strategy

1. **Network Errors**: Display retry button, preserve existing data
2. **Invalid Ticker**: Show validation message, suggest valid format
3. **No Data**: Inform user, suggest different date range
4. **Parse Errors**: Log to console, show generic error message
5. **Cache Errors**: Silently fall back to API fetch

### Error Boundaries

React Error Boundaries wrap major components to prevent full app crashes:
- `ChartErrorBoundary`: Catches chart rendering errors
- `DataErrorBoundary`: Catches data fetching/processing errors

## Testing Strategy

### Unit Testing (Vitest)

Unit tests verify specific functionality:

- **Data Services**: Test API response parsing, error handling
- **Cache Service**: Test storage, retrieval, expiration logic
- **Data Models**: Test filtering, sorting, merging operations
- **Utility Functions**: Test date formatting, price formatting
- **Components**: Test rendering, user interactions

### Property-Based Testing (fast-check)

Property-based tests verify universal properties using the fast-check library:

- Each property test runs minimum 100 iterations with random inputs
- Tests are tagged with format: `**Feature: lunar-stock-dashboard, Property {number}: {property_text}**`
- Generators create valid random instances of data types

**Property Test Coverage:**

| Property | Description | Generator Strategy |
|----------|-------------|-------------------|
| 1 | Serialization round trip | Generate random StockData/LunarData objects |
| 2 | Cache expiration | Generate timestamps and TTL values |
| 3 | Date range filtering | Generate date arrays and range bounds |
| 4 | Moon phase assignment | Generate dates within lunar cycles |
| 5 | Chart data merge | Generate stock and lunar arrays |
| 6 | Tooltip accuracy | Generate chart data points |
| 7 | Animation bounds | Generate array lengths and indices |
| 8 | Zoom alignment | Generate zoom levels and data arrays |
| 9 | Error state preservation | Generate state objects and errors |
| 10 | Ticker change | Generate state with date ranges |

### Integration Testing

- Test full data flow from API to rendered chart
- Test user interaction sequences
- Test responsive layout at different viewport sizes

### Test File Organization

```
src/
├── services/
│   ├── stockService.ts
│   ├── stockService.test.ts
│   ├── moonService.ts
│   ├── moonService.test.ts
│   ├── cacheService.ts
│   └── cacheService.test.ts
├── models/
│   ├── stockData.ts
│   ├── stockData.test.ts
│   ├── lunarData.ts
│   └── lunarData.test.ts
├── utils/
│   ├── serialization.ts
│   ├── serialization.test.ts
│   ├── dateUtils.ts
│   └── dateUtils.test.ts
└── components/
    ├── Chart/
    │   ├── StockChart.tsx
    │   └── StockChart.test.tsx
    └── ...
```
