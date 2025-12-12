"""Unit tests for DataService data merging.

Tests merging weather and order data with matching dates
and handling of missing dates in either dataset.

**Validates: Requirements 1.4, 2.3**
"""

from datetime import date

import pytest

from src.models.orders import OrderData, OrderRecord
from src.models.weather import WeatherData, WeatherRecord
from src.services.data_service import DataService


class MockWeatherClient:
    """Mock weather client for testing."""
    
    def __init__(self, data: WeatherData = None):
        self.data = data
    
    def fetch_daily_weather(self, city, start_date, end_date):
        return self.data


class MockOrderClient:
    """Mock order client for testing."""
    
    def __init__(self, data: OrderData = None):
        self.data = data
    
    def fetch_daily_orders(self, city, start_date, end_date):
        return self.data


def test_merge_data_with_matching_dates():
    """Test merging when weather and order data have the same dates."""
    weather = WeatherData(
        city="TestCity",
        records=[
            WeatherRecord(date=date(2024, 1, 1), temperature=20.0, precipitation=5.0),
            WeatherRecord(date=date(2024, 1, 2), temperature=22.0, precipitation=0.0),
        ],
    )
    orders = OrderData(
        city="TestCity",
        records=[
            OrderRecord(date=date(2024, 1, 1), order_count=100),
            OrderRecord(date=date(2024, 1, 2), order_count=150),
        ],
    )

    service = DataService(MockWeatherClient(), MockOrderClient())
    result = service.merge_data(weather, orders, "TestCity")

    assert len(result.records) == 2
    assert result.city == "TestCity"
    
    # Check first record
    assert result.records[0].date == date(2024, 1, 1)
    assert result.records[0].temperature == 20.0
    assert result.records[0].precipitation == 5.0
    assert result.records[0].order_count == 100
    
    # Check second record
    assert result.records[1].date == date(2024, 1, 2)
    assert result.records[1].temperature == 22.0
    assert result.records[1].precipitation == 0.0
    assert result.records[1].order_count == 150


def test_merge_data_with_missing_weather_dates():
    """Test merging when order data has dates not in weather data."""
    weather = WeatherData(
        city="TestCity",
        records=[
            WeatherRecord(date=date(2024, 1, 1), temperature=20.0, precipitation=5.0),
        ],
    )
    orders = OrderData(
        city="TestCity",
        records=[
            OrderRecord(date=date(2024, 1, 1), order_count=100),
            OrderRecord(date=date(2024, 1, 2), order_count=150),  # No weather for this date
        ],
    )

    service = DataService(MockWeatherClient(), MockOrderClient())
    result = service.merge_data(weather, orders, "TestCity")

    assert len(result.records) == 2
    
    # Date with both data
    assert result.records[0].date == date(2024, 1, 1)
    assert result.records[0].temperature == 20.0
    assert result.records[0].order_count == 100
    
    # Date with only order data (weather defaults to 0)
    assert result.records[1].date == date(2024, 1, 2)
    assert result.records[1].temperature == 0.0
    assert result.records[1].precipitation == 0.0
    assert result.records[1].order_count == 150


def test_merge_data_with_missing_order_dates():
    """Test merging when weather data has dates not in order data."""
    weather = WeatherData(
        city="TestCity",
        records=[
            WeatherRecord(date=date(2024, 1, 1), temperature=20.0, precipitation=5.0),
            WeatherRecord(date=date(2024, 1, 2), temperature=22.0, precipitation=0.0),
        ],
    )
    orders = OrderData(
        city="TestCity",
        records=[
            OrderRecord(date=date(2024, 1, 1), order_count=100),
            # No order data for Jan 2
        ],
    )

    service = DataService(MockWeatherClient(), MockOrderClient())
    result = service.merge_data(weather, orders, "TestCity")

    assert len(result.records) == 2
    
    # Date with both data
    assert result.records[0].date == date(2024, 1, 1)
    assert result.records[0].order_count == 100
    
    # Date with only weather data (order count defaults to 0)
    assert result.records[1].date == date(2024, 1, 2)
    assert result.records[1].temperature == 22.0
    assert result.records[1].order_count == 0


def test_merge_data_with_no_overlapping_dates():
    """Test merging when weather and order data have completely different dates."""
    weather = WeatherData(
        city="TestCity",
        records=[
            WeatherRecord(date=date(2024, 1, 1), temperature=20.0, precipitation=5.0),
        ],
    )
    orders = OrderData(
        city="TestCity",
        records=[
            OrderRecord(date=date(2024, 1, 3), order_count=200),
        ],
    )

    service = DataService(MockWeatherClient(), MockOrderClient())
    result = service.merge_data(weather, orders, "TestCity")

    assert len(result.records) == 2
    
    # Weather-only date
    assert result.records[0].date == date(2024, 1, 1)
    assert result.records[0].temperature == 20.0
    assert result.records[0].order_count == 0
    
    # Order-only date
    assert result.records[1].date == date(2024, 1, 3)
    assert result.records[1].temperature == 0.0
    assert result.records[1].order_count == 200


def test_merge_data_with_none_weather():
    """Test merging when weather data is None."""
    orders = OrderData(
        city="TestCity",
        records=[
            OrderRecord(date=date(2024, 1, 1), order_count=100),
        ],
    )

    service = DataService(MockWeatherClient(), MockOrderClient())
    result = service.merge_data(None, orders, "TestCity")

    assert len(result.records) == 1
    assert result.records[0].temperature == 0.0
    assert result.records[0].precipitation == 0.0
    assert result.records[0].order_count == 100


def test_merge_data_with_none_orders():
    """Test merging when order data is None."""
    weather = WeatherData(
        city="TestCity",
        records=[
            WeatherRecord(date=date(2024, 1, 1), temperature=20.0, precipitation=5.0),
        ],
    )

    service = DataService(MockWeatherClient(), MockOrderClient())
    result = service.merge_data(weather, None, "TestCity")

    assert len(result.records) == 1
    assert result.records[0].temperature == 20.0
    assert result.records[0].precipitation == 5.0
    assert result.records[0].order_count == 0


def test_merge_data_sorted_by_date():
    """Test that merged data is sorted by date."""
    weather = WeatherData(
        city="TestCity",
        records=[
            WeatherRecord(date=date(2024, 1, 3), temperature=25.0, precipitation=0.0),
            WeatherRecord(date=date(2024, 1, 1), temperature=20.0, precipitation=5.0),
        ],
    )
    orders = OrderData(
        city="TestCity",
        records=[
            OrderRecord(date=date(2024, 1, 2), order_count=150),
        ],
    )

    service = DataService(MockWeatherClient(), MockOrderClient())
    result = service.merge_data(weather, orders, "TestCity")

    dates = [r.date for r in result.records]
    assert dates == sorted(dates)
