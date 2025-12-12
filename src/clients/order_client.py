"""Order API client for Zomato."""

from datetime import date, datetime
from typing import Any, Dict, List

import requests

from src.models.orders import OrderData, OrderRecord


class OrderAPIError(Exception):
    """Exception raised when order API calls fail."""

    def __init__(self, message: str, status_code: int = None):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


class OrderClient:
    """Client for fetching order data from Zomato API."""

    BASE_URL = "https://developers.zomato.com/api/v2.1"

    def __init__(self, api_key: str):
        """Initialize with Zomato API key."""
        self.api_key = api_key

    def fetch_daily_orders(
        self, city: str, start_date: date, end_date: date
    ) -> OrderData:
        """
        Fetch daily order counts for a city within date range.
        
        Args:
            city: Name of the city
            start_date: Start date for data range
            end_date: End date for data range
            
        Returns:
            OrderData containing order records
            
        Raises:
            OrderAPIError: If API call fails
        """
        try:
            # Note: Zomato's public API doesn't provide order data
            # This is a simulated implementation for demonstration
            headers = {"user-key": self.api_key}
            
            # Search for city to get city_id
            search_url = f"{self.BASE_URL}/cities"
            params = {"q": city}
            response = requests.get(
                search_url, headers=headers, params=params, timeout=10
            )
            response.raise_for_status()
            data = response.json()

            # Parse response (simulated - actual Zomato API structure may differ)
            records = self._parse_order_response(data, start_date, end_date)
            return OrderData(city=city, records=records)

        except requests.exceptions.Timeout:
            raise OrderAPIError(
                "Unable to connect to order service. Please check your internet connection."
            )
        except requests.exceptions.HTTPError as e:
            status_code = e.response.status_code if e.response else None
            if status_code == 401:
                raise OrderAPIError(
                    "Invalid API configuration. Please contact administrator.",
                    status_code=401,
                )
            elif status_code == 429:
                raise OrderAPIError(
                    "API rate limit exceeded. Data will refresh automatically.",
                    status_code=429,
                )
            elif status_code and status_code >= 500:
                raise OrderAPIError(
                    "Service temporarily unavailable. Showing cached data.",
                    status_code=status_code,
                )
            raise OrderAPIError(f"Order API error: {str(e)}", status_code=status_code)
        except requests.exceptions.RequestException as e:
            raise OrderAPIError(f"Network error: {str(e)}")

    def _parse_order_response(
        self, data: Dict[str, Any], start_date: date, end_date: date
    ) -> List[OrderRecord]:
        """Parse API response into OrderRecord list."""
        return parse_order_response(data, start_date, end_date)


def parse_order_response(
    data: Dict[str, Any], start_date: date, end_date: date
) -> List[OrderRecord]:
    """
    Parse Zomato API response into OrderRecord list.
    
    This function is exposed for testing purposes.
    """
    records = []
    seen_dates = set()

    order_list = data.get("orders", [])
    for item in order_list:
        # Parse date from item
        date_str = item.get("date")
        if not date_str:
            continue
            
        try:
            if isinstance(date_str, str):
                record_date = datetime.strptime(date_str, "%Y-%m-%d").date()
            else:
                record_date = date_str
        except ValueError:
            continue

        # Skip if outside date range or already seen
        if record_date < start_date or record_date > end_date:
            continue
        if record_date in seen_dates:
            continue

        seen_dates.add(record_date)

        order_count = item.get("order_count", 0)
        
        records.append(
            OrderRecord(
                date=record_date,
                order_count=int(order_count),
            )
        )

    # Sort by date
    records.sort(key=lambda r: r.date)
    return records
