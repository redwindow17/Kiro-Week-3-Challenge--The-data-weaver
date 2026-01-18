# Implementation Plan

- [x] 1. Project Setup and Configuration

  - [x] 1.1 Initialize React project with Vite and TypeScript


    - Run `npm create vite@latest` with React + TypeScript template
    - Configure tsconfig.json with strict mode
    - _Requirements: 10.1, 10.2_
  - [x] 1.2 Install and configure dependencies


    - Install: recharts, framer-motion, tailwindcss, date-fns
    - Install dev: vitest, @testing-library/react, fast-check, jsdom
    - Configure Tailwind CSS with custom theme
    - _Requirements: 9.1, 10.1_

  - [x] 1.3 Set up project structure

    - Create directories: src/components, src/services, src/models, src/utils, src/hooks, src/types
    - Create index files for each directory
    - _Requirements: 10.1_

- [x] 2. Core Types and Interfaces

  - [x] 2.1 Create TypeScript type definitions


    - Define StockDataPoint, StockData, MoonPhaseData, LunarData interfaces in src/types
    - Define ChartDataPoint, DashboardState, DateRange, AnimationState, DisplayOptions
    - Define ErrorType enum and AppError interface
    - _Requirements: 1.4, 2.4, 13.1_

- [x] 3. Utility Functions

  - [x] 3.1 Implement serialization utilities


    - Create serialize/deserialize functions for StockData and LunarData
    - Handle JSON parsing with error handling
    - _Requirements: 12.1, 12.3_
  - [ ]* 3.2 Write property test for serialization round trip
    - **Property 1: Data Serialization Round Trip**
    - **Validates: Requirements 12.3**

  - [x] 3.3 Implement date utilities

    - Create date formatting function (YYYY-MM-DD)
    - Create date range validation and comparison functions
    - Create function to check if date is within range
    - _Requirements: 7.2, 5.2_
  - [ ]* 3.4 Write property test for date range filtering
    - **Property 3: Date Range Filtering Preserves Order**
    - **Validates: Requirements 3.3, 5.2**

  - [x] 3.5 Implement price formatting utility

    - Format price with currency symbol and 2 decimal places
    - _Requirements: 7.2_

- [x] 4. Cache Service

  - [x] 4.1 Implement cache service


    - Create CacheService class with get, set, remove, clear methods
    - Use localStorage for persistence
    - Implement TTL-based expiration (24 hours default)
    - _Requirements: 12.2, 12.4_
  - [ ]* 4.2 Write property test for cache expiration
    - **Property 2: Cache Expiration Consistency**
    - **Validates: Requirements 12.4**

- [x] 5. Checkpoint - Ensure all tests pass

  - Ensure all tests pass, ask the user if questions arise.

- [x] 6. Data Services


  - [x] 6.1 Implement stock data service

    - Create fetchStockData function using Yahoo Finance API proxy
    - Implement ticker validation
    - Parse API response to StockData format
    - Integrate with cache service
    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [x] 6.2 Implement moon phase service

    - Create fetchMoonPhases function using astronomy API
    - Implement getMoonPhaseForDate helper
    - Parse API response to LunarData format
    - Integrate with cache service
    - _Requirements: 2.1, 2.2, 2.3, 2.4_
  - [ ]* 6.3 Write property test for moon phase assignment
    - **Property 4: Moon Phase Assignment Completeness**
    - **Validates: Requirements 2.2**

- [x] 7. Data Models

  - [x] 7.1 Implement StockDataModel class


    - Create constructor that sorts data by date
    - Implement getDataInRange method
    - Implement getHighestPrice, getLowestPrice, getAverageVolume methods
    - _Requirements: 3.3, 5.2_
  - [x] 7.2 Implement LunarDataModel class


    - Create constructor with phases array
    - Implement getPhaseForDate method
    - Implement getFullMoonDates, getNewMoonDates methods
    - _Requirements: 4.1, 2.2_
  - [x] 7.3 Implement ChartDataModel class


    - Create mergeData method combining stock and lunar data
    - Set isFullMoon and isNewMoon flags on merged data
    - _Requirements: 4.1, 3.1_
  - [ ]* 7.4 Write property test for chart data merge
    - **Property 5: Chart Data Merge Preserves Stock Data**
    - **Validates: Requirements 4.1, 3.1**


- [ ] 8. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [x] 9. State Management

  - [x] 9.1 Create Dashboard context and reducer


    - Define action types for ticker change, date range change, data loading, errors
    - Implement reducer with state preservation on errors
    - Create DashboardProvider component
    - _Requirements: 6.3, 13.3_
  - [ ]* 9.2 Write property test for error state preservation
    - **Property 9: Error State Preserves Previous Data**
    - **Validates: Requirements 13.3**
  - [ ]* 9.3 Write property test for ticker change preserving date range
    - **Property 10: Ticker Change Preserves Date Range**
    - **Validates: Requirements 6.3**

- [x] 10. Animation State Management

  - [x] 10.1 Implement animation state logic


    - Create useAnimation hook with play, pause, reset functions
    - Implement index bounds checking
    - Handle loop vs stop at end behavior
    - _Requirements: 8.1, 8.3, 8.4_
  - [ ]* 10.2 Write property test for animation index bounds
    - **Property 7: Animation Index Bounds**
    - **Validates: Requirements 8.1, 8.4**


- [ ] 11. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 12. UI Components - Controls
  - [x] 12.1 Implement TickerSelector component


    - Create dropdown/input for ticker symbol entry
    - Add validation feedback for invalid tickers
    - Show loading state during data fetch
    - _Requirements: 6.1, 6.2, 6.4_

  - [x] 12.2 Implement DateRangePicker component

    - Create preset buttons (1M, 3M, 6M, 1Y)
    - Add custom date range inputs
    - Trigger data refresh on selection
    - _Requirements: 5.1, 5.2, 5.3_

  - [-] 12.3 Implement DisplayOptions component

    - Create toggles for chart type (line/candlestick)
    - Add toggle for quarter moon display
    - Add toggle for rotating moon graphic
    - _Requirements: 4.3, 9.3_

- [ ] 13. UI Components - Chart
  - [x] 13.1 Implement StockChart component


    - Create Recharts ComposedChart with line and candlestick support
    - Configure x-axis with dates, y-axis with prices
    - Add responsive container wrapper
    - _Requirements: 3.1, 3.2, 3.4_

  - [ ] 13.2 Implement MoonPhaseOverlay component
    - Create custom Recharts ReferenceLine for moon phases
    - Add Full Moon (glowing circle) and New Moon (dark circle) icons
    - Conditionally render Quarter Moon markers

    - _Requirements: 4.1, 4.2, 4.3, 4.4_
  - [ ] 13.3 Implement ChartTooltip component
    - Display date, close price, and moon phase on hover
    - Format values according to requirements
    - _Requirements: 7.1, 7.2, 7.3_
  - [ ]* 13.4 Write property test for tooltip data accuracy
    - **Property 6: Tooltip Data Accuracy**
    - **Validates: Requirements 7.1, 7.2**


- [ ] 14. UI Components - Animation
  - [x] 14.1 Implement AnimationControls component

    - Create play/pause button with Framer Motion
    - Add progress slider for manual scrubbing
    - Add loop toggle
    - _Requirements: 8.2, 8.3_

  - [ ] 14.2 Implement RotatingMoonIcon component
    - Create moon graphic that cycles through phases
    - Sync with animation timeline
    - Use Framer Motion for smooth rotation

    - _Requirements: 9.3_
  - [ ] 14.3 Implement pulsing animation for moon markers
    - Add CSS/Framer Motion pulse effect for Full/New Moon
    - Trigger on hover and during animation playback
    - _Requirements: 9.2_


- [ ] 15. Zoom and Pan Features
  - [ ] 15.1 Implement zoom functionality
    - Add Recharts brush component for zoom
    - Handle scroll/pinch gestures

    - Add reset zoom button
    - _Requirements: 11.1, 11.3_
  - [ ] 15.2 Implement pan functionality
    - Enable drag to pan on zoomed chart
    - Maintain moon marker alignment during pan
    - _Requirements: 11.2, 11.4_
  - [ ]* 15.3 Write property test for zoom alignment
    - **Property 8: Zoom Maintains Data Alignment**
    - **Validates: Requirements 11.4**

- [x] 16. Checkpoint - Ensure all tests pass

  - Ensure all tests pass, ask the user if questions arise.

- [ ] 17. Dashboard Assembly
  - [x] 17.1 Implement Dashboard layout component


    - Compose ControlPanel, StockChart, AnimationControls
    - Apply responsive grid layout with Tailwind
    - _Requirements: 10.1, 10.2, 10.3_

  - [ ] 17.2 Implement error display component
    - Create ErrorMessage component with retry button
    - Apply consistent styling

    - _Requirements: 13.1, 13.4_
  - [ ] 17.3 Implement loading states
    - Add skeleton loaders for chart area
    - Show spinner during data fetch
    - _Requirements: 6.4_


- [ ] 18. Animation Integration
  - [ ] 18.1 Implement chart transition animations
    - Add Framer Motion AnimatePresence for data changes

    - Configure smooth easing (300-500ms)
    - _Requirements: 5.4, 9.1_
  - [ ] 18.2 Implement lunar cycle animation
    - Highlight moon markers sequentially during playback
    - Sync progress slider with animation frame
    - _Requirements: 8.1, 8.2_

- [-] 19. Error Boundaries

  - [x] 19.1 Implement error boundary components

    - Create ChartErrorBoundary for chart rendering errors
    - Create DataErrorBoundary for data fetching errors
    - Display fallback UI with error message
    - _Requirements: 13.2, 13.3_

- [ ] 20. Final Integration and Polish
  - [x] 20.1 Wire up App component


    - Integrate DashboardProvider
    - Add Header and Footer components
    - Apply global styles and theme
    - _Requirements: 10.1, 10.4_
  - [x] 20.2 Implement responsive breakpoints

    - Test and adjust layout for desktop (>=1024px)
    - Test and adjust layout for tablet (768-1023px)
    - _Requirements: 10.1, 10.2, 10.3_

- [ ] 21. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
