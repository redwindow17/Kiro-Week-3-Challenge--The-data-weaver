# Design Document

## Overview

The Weather vs Orders dashboard is a Python-based Streamlit web application that visualizes the correlation between daily weather conditions and food delivery order volumes. The application fetches data from two external APIs (OpenWeatherMap for weather data and Zomato for order data), processes and merges the datasets, and presents interactive visualizations including a time-series line chart and a scatter plot.

The dashboard provides interactive filtering capabilities (date range and city selection), automatic data refresh, and a clean user interface with tooltips and loading indicators.

## Architecture

```mermaid
graph TB
    subgraph "Streamlit Frontend"
        UI[User Interface]
        Filters[Filter Controls]
        Charts[Chart Components]
    end
    
    subgraph "Data Layer"
        DataService[Data Service]
        WeatherClient[Weather API Client]
        OrderClient[Order API Client]
        DataMerger[Data Merger]
    end
    
    subgraph "External APIs"
        OpenWeather[OpenWeatherMap API]
        Zomato[Zomato API]
    end
    
    UI --> Filters
    UI --> Charts
    Filters --> DataService
    Charts --> DataService
    DataService --> WeatherClient
    DataService --> OrderClient
    DataService --> DataMerger
    WeatherClient --> OpenWeather
    OrderClient --> Zomato
    DataMerger --> Charts
```

## Components and Interfaces

### 1. Weather API Client (`weather_client.py`)

Responsible for fetching weather data from OpenWeatherMap API.

```python
class WeatherClient:
    def __init__(self, api_key: str):
        """Initialize with OpenWeatherMap API key."""
        
    def fetch_daily_weather(self, city: str, start_date: date, end_date: date) -> WeatherData:
        """
        Fetch daily temperature and precipitation for a city within date range.
        Returns WeatherData or raises WeatherAPIError on failure.
        """
```

### 2. Order API Client (`order_client.py`)

Responsible for fetching order data from Zomato API.

```python
class OrderClient:
    def __init__(self, api_key: str):
        """Initialize with Zomato API key."""
        
    def fetch_daily_orders(self, city: str, start_date: date, end_date: date) -> OrderData:
        """
        Fetch daily order counts for a city within date range.
        Returns OrderData or raises OrderAPIError on failure.
        """
```

### 3. Data Service (`data_service.py`)

Orchestrates data fetching and merging from both APIs.

```python
class DataService:
    def __init__(self, weather_client: WeatherClient, order_client: OrderClient):
        """Initialize with API clients."""
        
    def get_dashboard_data(self, city: str, start_date: date, end_date: date) -> DashboardData:
        """
        Fetch and merge weather and order data for dashboard display.
        Returns merged DashboardData or raises appropriate errors.
        """
        
    def merge_data(self, weather: WeatherData, orders: OrderData) -> DashboardData:
        """Merge weather and order data by date."""
```

### 4. Chart Components (`charts.py`)

Responsible for rendering visualizations using Plotly.

```python
def create_time_series_chart(data: DashboardData) -> Figure:
    """
    Create a dual-axis time-series line chart with temperature and order count.
    Returns Plotly Figure with tooltips configured.
    """

def create_scatter_plot(data: DashboardData) -> Figure:
    """
    Create a scatter plot of temperature vs order count.
    Returns Plotly Figure with tooltips configured.
    """
```

### 5. Filter Components (`filters.py`)

Responsible for rendering and managing filter controls.

```python
def render_city_selector(available_cities: List[str]) -> str:
    """Render city selection dropdown and return selected city."""

def render_date_range_filter(min_date: date, max_date: date) -> Tuple[date, date]:
    """Render date range picker and return selected start/end dates."""

def validate_date_range(start_date: date, end_date: date) -> ValidationResult:
    """Validate that start_date is not after end_date."""
```

### 6. Main Application (`app.py`)

The Streamlit entry point that orchestrates all components.

```python
def main():
    """Main Streamlit application entry point."""
    
def setup_auto_refresh(interval_seconds: int):
    """Configure automatic data refresh at specified interval."""
```

## Data Models

### WeatherData

```python
@dataclass
class WeatherRecord:
    date: date
    temperature: float  # in Celsius
    precipitation: float  # in mm

@dataclass
class WeatherData:
    city: str
    records: List[WeatherRecord]
```

### OrderData

```python
@dataclass
class OrderRecord:
    date: date
    order_count: int

@dataclass
class OrderData:
    city: str
    records: List[OrderRecord]
```

### DashboardData

```python
@dataclass
class DashboardRecord:
    date: date
    temperature: float
    precipitation: float
    order_count: int

@dataclass
class DashboardData:
    city: str
    records: List[DashboardRecord]
    
    def filter_by_date_range(self, start_date: date, end_date: date) -> 'DashboardData':
        """Return new DashboardData filtered to the specified date range."""
    
    def to_dataframe(self) -> pd.DataFrame:
        """Convert to pandas DataFrame for charting."""
```

### ValidationResult

```python
@dataclass
class ValidationResult:
    is_valid: bool
    error_message: Optional[str] = None
```

### Configuration

```python
@dataclass
class AppConfig:
    openweathermap_api_key: str
    zomato_api_key: str
    available_cities: List[str]
    auto_refresh_interval_seconds: int = 300  # 5 minutes default
```



## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

Based on the acceptance criteria analysis, the following correctness properties have been identified:

### Property 1: Weather Data Parsing Integrity

*For any* valid OpenWeatherMap API response containing weather records, parsing the response SHALL produce a WeatherData object where every record contains a date, temperature value, and precipitation value, and the number of parsed records equals the number of records in the response.

**Validates: Requirements 1.4**

### Property 2: Order Data Parsing Integrity

*For any* valid Zomato API response containing order records, parsing the response SHALL produce an OrderData object where every record contains a date and order count value, and the number of parsed records equals the number of records in the response.

**Validates: Requirements 2.3**

### Property 3: Date Range Filtering Correctness

*For any* DashboardData object and any valid date range (where start_date <= end_date), filtering by that date range SHALL produce a result where every record's date is greater than or equal to start_date AND less than or equal to end_date.

**Validates: Requirements 5.2**

### Property 4: Date Range Validation

*For any* pair of dates where start_date is after end_date, the validation function SHALL return an invalid result with an error message.

**Validates: Requirements 5.3**

## Error Handling

### API Errors

| Error Type | Handling Strategy |
|------------|-------------------|
| Network timeout | Display "Unable to connect to [service]. Please check your internet connection." |
| API rate limit | Display "API rate limit exceeded. Data will refresh automatically in [time]." |
| Invalid API key | Display "Invalid API configuration. Please contact administrator." |
| City not found | Display "City '[name]' not found. Please select a different city." |
| Server error (5xx) | Display "Service temporarily unavailable. Showing cached data." |

### Data Errors

| Error Type | Handling Strategy |
|------------|-------------------|
| Missing data for date | Skip the date in visualizations, show warning indicator |
| Invalid data format | Log error, skip malformed records, continue with valid data |
| Empty response | Display "No data available for the selected criteria." |

### Validation Errors

| Error Type | Handling Strategy |
|------------|-------------------|
| Invalid date range | Display inline error "Start date must be before or equal to end date" |
| No city selected | Disable fetch button, show "Please select a city" |

## Testing Strategy

### Testing Framework

- **Unit Testing**: pytest
- **Property-Based Testing**: Hypothesis (Python PBT library)
- **Mocking**: pytest-mock for API mocking

### Unit Tests

Unit tests will cover:
- API client initialization and configuration
- Error message formatting
- Chart configuration (axis labels, legends, tooltips)
- Filter component rendering
- Data model serialization/deserialization

### Property-Based Tests

Property-based tests will be implemented using Hypothesis to verify the correctness properties:

1. **Weather Data Parsing Property Test**
   - Generate random valid API response structures
   - Verify all records are parsed with complete data
   - Tag: `**Feature: weather-vs-orders, Property 1: Weather Data Parsing Integrity**`

2. **Order Data Parsing Property Test**
   - Generate random valid order response structures
   - Verify all records are parsed with complete data
   - Tag: `**Feature: weather-vs-orders, Property 2: Order Data Parsing Integrity**`

3. **Date Range Filtering Property Test**
   - Generate random DashboardData with various date ranges
   - Generate random valid filter ranges
   - Verify all filtered records fall within the range
   - Tag: `**Feature: weather-vs-orders, Property 3: Date Range Filtering Correctness**`

4. **Date Range Validation Property Test**
   - Generate random date pairs where start > end
   - Verify validation always returns invalid
   - Tag: `**Feature: weather-vs-orders, Property 4: Date Range Validation**`

### Test Configuration

- Property-based tests will run a minimum of 100 iterations each
- Tests will use deterministic seeds for reproducibility when debugging
- API clients will be tested with mocked responses to avoid external dependencies
