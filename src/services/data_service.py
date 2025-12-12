"""Data service for orchestrating weather and order data."""

from datetime import date
from typing import Dict

from src.clients.order_client import OrderClient, OrderAPIError
from src.clients.weather_client import WeatherClient, WeatherAPIError
from src.models.dashboard import DashboardData, DashboardRecord
from src.models.orders import OrderData
from src.models.weather import WeatherData


class DataServiceError(Exception):
    """Exception raised when data service operations fail."""

    def __init__(self, message: str, weather_error: bool = False, order_error: bool = False):
        self.message = message
        self.weather_error = weather_error
        self.order_error = order_error
        super().__init__(self.message)


class DataService:
    """Service for fetching and merging weather and order data."""

    def __init__(self, weather_client: WeatherClient, order_client: OrderClient):
        """Initialize with API clients."""
        self.weather_client = weather_client
        self.order_client = order_client

    def get_dashboard_data(
        self, city: str, start_date: date, end_date: date
    ) -> DashboardData:
        """
        Fetch and merge weather and order data for dashboard display.
        
        Args:
            city: Name of the city
            start_date: Start date for data range
            end_date: End date for data range
            
        Returns:
            Merged DashboardData
            
        Raises:
            DataServiceError: If fetching data fails
        """
        weather_data = None
        order_data = None
        errors = []

        try:
            weather_data = self.weather_client.fetch_daily_weather(
                city, start_date, end_date
            )
        except WeatherAPIError as e:
            errors.append(f"Weather: {e.message}")

        try:
            order_data = self.order_client.fetch_daily_orders(
                city, start_date, end_date
            )
        except OrderAPIError as e:
            errors.append(f"Orders: {e.message}")

        if not weather_data and not order_data:
            raise DataServiceError(
                f"Failed to fetch data: {'; '.join(errors)}",
                weather_error=True,
                order_error=True,
            )

        return self.merge_data(weather_data, order_data, city)

    def merge_data(
        self,
        weather: WeatherData | None,
        orders: OrderData | None,
        city: str,
    ) -> DashboardData:
        """
        Merge weather and order data by date.
        
        Args:
            weather: Weather data (may be None)
            orders: Order data (may be None)
            city: City name for the result
            
        Returns:
            Merged DashboardData
        """
        # Build lookup dictionaries
        weather_by_date: Dict[date, tuple] = {}
        if weather:
            for record in weather.records:
                weather_by_date[record.date] = (
                    record.temperature,
                    record.precipitation,
                )

        orders_by_date: Dict[date, int] = {}
        if orders:
            for record in orders.records:
                orders_by_date[record.date] = record.order_count

        # Get all unique dates
        all_dates = set(weather_by_date.keys()) | set(orders_by_date.keys())

        # Create merged records
        records = []
        for record_date in sorted(all_dates):
            temp, precip = weather_by_date.get(record_date, (0.0, 0.0))
            order_count = orders_by_date.get(record_date, 0)

            records.append(
                DashboardRecord(
                    date=record_date,
                    temperature=temp,
                    precipitation=precip,
                    order_count=order_count,
                )
            )

        return DashboardData(city=city, records=records)
