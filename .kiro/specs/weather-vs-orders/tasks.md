# Implementation Plan

- [x] 1. Set up project structure and dependencies


  - Create directory structure: `src/`, `src/clients/`, `src/models/`, `src/components/`, `tests/`
  - Create `requirements.txt` with dependencies: streamlit, plotly, pandas, requests, hypothesis, pytest
  - Create `config.py` for application configuration and API keys
  - _Requirements: 1.1, 2.1, 7.1_





- [ ] 2. Implement data models
  - [ ] 2.1 Create core data model classes
    - Implement `WeatherRecord` and `WeatherData` dataclasses in `src/models/weather.py`
    - Implement `OrderRecord` and `OrderData` dataclasses in `src/models/orders.py`

    - Implement `DashboardRecord` and `DashboardData` dataclasses in `src/models/dashboard.py`
    - Implement `ValidationResult` dataclass in `src/models/validation.py`
    - _Requirements: 1.4, 2.3_



  - [x] 2.2 Implement DashboardData filtering method




    - Add `filter_by_date_range(start_date, end_date)` method to DashboardData
    - Add `to_dataframe()` method for chart compatibility
    - _Requirements: 5.2_







  - [ ] 2.3 Write property test for date range filtering
    - **Property 3: Date Range Filtering Correctness**
    - **Validates: Requirements 5.2**

- [x] 3. Implement validation utilities


  - [x] 3.1 Create date range validation function



    - Implement `validate_date_range(start_date, end_date)` in `src/utils/validation.py`
    - Return `ValidationResult` with appropriate error messages
    - _Requirements: 5.3_

  - [ ] 3.2 Write property test for date range validation
    - **Property 4: Date Range Validation**


    - **Validates: Requirements 5.3**





- [ ] 4. Implement Weather API client
  - [ ] 4.1 Create WeatherClient class
    - Implement `WeatherClient` in `src/clients/weather_client.py`


    - Add `fetch_daily_weather(city, start_date, end_date)` method
    - Implement response parsing to `WeatherData`


    - Add error handling for API failures




    - _Requirements: 1.1, 1.2, 1.3, 1.4_

  - [ ] 4.2 Write property test for weather data parsing
    - **Property 1: Weather Data Parsing Integrity**
    - **Validates: Requirements 1.4**


- [ ] 5. Implement Order API client
  - [ ] 5.1 Create OrderClient class
    - Implement `OrderClient` in `src/clients/order_client.py`
    - Add `fetch_daily_orders(city, start_date, end_date)` method




    - Implement response parsing to `OrderData`
    - Add error handling for API failures
    - _Requirements: 2.1, 2.2, 2.3_


  - [ ] 5.2 Write property test for order data parsing
    - **Property 2: Order Data Parsing Integrity**
    - **Validates: Requirements 2.3**





- [ ] 6. Implement Data Service
  - [ ] 6.1 Create DataService class
    - Implement `DataService` in `src/services/data_service.py`
    - Add `get_dashboard_data(city, start_date, end_date)` method
    - Implement `merge_data(weather, orders)` to combine datasets by date
    - _Requirements: 1.4, 2.3, 3.1_


  - [ ] 6.2 Write unit tests for data merging
    - Test merging weather and order data with matching dates
    - Test handling of missing dates in either dataset



    - _Requirements: 1.4, 2.3_

- [ ] 7. Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

- [ ] 8. Implement chart components
  - [ ] 8.1 Create time-series line chart function
    - Implement `create_time_series_chart(data)` in `src/components/charts.py`
    - Configure dual y-axis for temperature and order count
    - Add date on x-axis, configure tooltips with date, temperature, and order count
    - Add axis labels and legend
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 8.2_

  - [ ] 8.2 Create scatter plot function
    - Implement `create_scatter_plot(data)` in `src/components/charts.py`
    - Configure temperature vs order count axes
    - Add distinct markers and tooltips with temperature, order count, and date
    - Add axis labels and legend
    - _Requirements: 4.1, 4.2, 4.3, 8.2_

- [ ] 9. Implement filter components
  - [ ] 9.1 Create city selector component
    - Implement `render_city_selector(available_cities)` in `src/components/filters.py`
    - Return selected city string
    - _Requirements: 6.1_

  - [ ] 9.2 Create date range filter component
    - Implement `render_date_range_filter(min_date, max_date)` in `src/components/filters.py`
    - Include validation error display for invalid ranges
    - Return tuple of (start_date, end_date)
    - _Requirements: 5.1, 5.3_

- [ ] 10. Implement main Streamlit application
  - [ ] 10.1 Create main application entry point
    - Implement `app.py` with Streamlit layout
    - Add title and organized layout structure
    - Integrate city selector and date range filters
    - Wire up data fetching on filter changes
    - Display time-series chart and scatter plot
    - Add loading indicators during data fetch
    - _Requirements: 6.2, 6.3, 5.4, 8.1, 8.3_

  - [ ] 10.2 Implement auto-refresh functionality
    - Add configurable auto-refresh interval
    - Implement data refresh with error handling
    - Show notification on update failure while preserving existing data
    - _Requirements: 7.1, 7.2, 7.3_

- [ ] 11. Final Checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.
