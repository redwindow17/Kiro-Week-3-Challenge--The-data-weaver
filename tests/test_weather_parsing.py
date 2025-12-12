"""Property-based tests for weather data parsing.

**Feature: weather-vs-orders, Property 1: Weather Data Parsing Integrity**
**Validates: Requirements 1.4**
"""

from datetime import date, datetime, timedelta

from hypothesis import given, settings, strategies as st

from src.clients.weather_client import parse_weather_response


# Strategy to generate valid weather API response items
@st.composite
def weather_item_strategy(draw, min_date: date, max_date: date):
    """Generate a single weather forecast item."""
    # Generate a date within range
    days_range = (max_date - min_date).days
    if days_range < 0:
        days_range = 0
    day_offset = draw(st.integers(min_value=0, max_value=max(0, days_range)))
    item_date = min_date + timedelta(days=day_offset)
    dt_timestamp = int(datetime.combine(item_date, datetime.min.time()).timestamp())
    
    temperature = draw(st.floats(min_value=-50.0, max_value=50.0, allow_nan=False))
    rain_3h = draw(st.floats(min_value=0.0, max_value=100.0, allow_nan=False))
    snow_3h = draw(st.floats(min_value=0.0, max_value=100.0, allow_nan=False))
    
    item = {
        "dt": dt_timestamp,
        "main": {"temp": temperature},
    }
    
    # Optionally add rain/snow
    if draw(st.booleans()):
        item["rain"] = {"3h": rain_3h}
    if draw(st.booleans()):
        item["snow"] = {"3h": snow_3h}
    
    return item, item_date, temperature


# Strategy to generate valid API responses
@st.composite
def weather_response_strategy(draw):
    """Generate a valid OpenWeatherMap API response structure."""
    # Generate date range
    start = draw(st.dates(min_value=date(2020, 1, 1), max_value=date(2025, 6, 30)))
    days_offset = draw(st.integers(min_value=1, max_value=30))
    end = start + timedelta(days=days_offset)
    
    # Generate forecast items
    num_items = draw(st.integers(min_value=0, max_value=20))
    items = []
    expected_records = []
    seen_dates = set()
    
    for _ in range(num_items):
        item, item_date, temp = draw(weather_item_strategy(start, end))
        items.append(item)
        
        # Track expected records (first occurrence of each date within range)
        if start <= item_date <= end and item_date not in seen_dates:
            seen_dates.add(item_date)
            expected_records.append({
                "date": item_date,
                "temperature": temp,
            })
    
    response = {"list": items}
    return response, start, end, len(seen_dates)


@given(response_data=weather_response_strategy())
@settings(max_examples=100)
def test_weather_parsing_produces_complete_records(response_data: tuple):
    """
    Property 1: Weather Data Parsing Integrity
    
    *For any* valid OpenWeatherMap API response containing weather records,
    parsing the response SHALL produce a WeatherData object where every record
    contains a date, temperature value, and precipitation value, and the number
    of parsed records equals the number of unique dates in the response.
    
    **Feature: weather-vs-orders, Property 1: Weather Data Parsing Integrity**
    **Validates: Requirements 1.4**
    """
    response, start_date, end_date, expected_count = response_data
    
    records = parse_weather_response(response, start_date, end_date)
    
    # Verify each record has all required fields
    for record in records:
        assert record.date is not None, "Record must have a date"
        assert isinstance(record.temperature, float), "Temperature must be a float"
        assert isinstance(record.precipitation, float), "Precipitation must be a float"
        assert record.precipitation >= 0, "Precipitation cannot be negative"
    
    # Verify count matches unique dates
    assert len(records) == expected_count, (
        f"Expected {expected_count} records, got {len(records)}"
    )


@given(response_data=weather_response_strategy())
@settings(max_examples=100)
def test_weather_parsing_dates_within_range(response_data: tuple):
    """All parsed records should have dates within the requested range."""
    response, start_date, end_date, _ = response_data
    
    records = parse_weather_response(response, start_date, end_date)
    
    for record in records:
        assert start_date <= record.date <= end_date, (
            f"Record date {record.date} outside range [{start_date}, {end_date}]"
        )


@given(response_data=weather_response_strategy())
@settings(max_examples=100)
def test_weather_parsing_no_duplicate_dates(response_data: tuple):
    """Parsed records should have unique dates."""
    response, start_date, end_date, _ = response_data
    
    records = parse_weather_response(response, start_date, end_date)
    
    dates = [r.date for r in records]
    assert len(dates) == len(set(dates)), "Records should have unique dates"


@given(response_data=weather_response_strategy())
@settings(max_examples=100)
def test_weather_parsing_sorted_by_date(response_data: tuple):
    """Parsed records should be sorted by date."""
    response, start_date, end_date, _ = response_data
    
    records = parse_weather_response(response, start_date, end_date)
    
    dates = [r.date for r in records]
    assert dates == sorted(dates), "Records should be sorted by date"
