"""Weather API client for OpenWeatherMap."""

from datetime import date, datetime
from typing import Any, Dict, List

import requests

from src.models.weather import WeatherData, WeatherRecord


class WeatherAPIError(Exception):
    """Exception raised when weather API calls fail."""

    def __init__(self, message: str, status_code: int = None):
        self.message = message
        self.status_code = status_code
        super().__init__(self.message)


class WeatherClient:
    """Client for fetching weather data from OpenWeatherMap API."""

    BASE_URL = "https://api.openweathermap.org/data/2.5"

    def __init__(self, api_key: str):
        """Initialize with OpenWeatherMap API key."""
        self.api_key = api_key

    def fetch_daily_weather(
        self, city: str, start_date: date, end_date: date
    ) -> WeatherData:
        """
        Fetch daily temperature and precipitation for a city within date range.
        
        Args:
            city: Name of the city
            start_date: Start date for data range
            end_date: End date for data range
            
        Returns:
            WeatherData containing weather records
            
        Raises:
            WeatherAPIError: If API call fails
        """
        try:
            # First get coordinates for the city
            geo_url = f"http://api.openweathermap.org/geo/1.0/direct"
            geo_params = {"q": city, "limit": 1, "appid": self.api_key}
            geo_response = requests.get(geo_url, params=geo_params, timeout=10)
            geo_response.raise_for_status()
            geo_data = geo_response.json()

            if not geo_data:
                raise WeatherAPIError(f"City '{city}' not found.", status_code=404)

            lat, lon = geo_data[0]["lat"], geo_data[0]["lon"]

            # Fetch historical weather data using One Call API
            start_ts = int(datetime.combine(start_date, datetime.min.time()).timestamp())
            end_ts = int(datetime.combine(end_date, datetime.max.time()).timestamp())

            # Use forecast/daily endpoint for simplicity (historical requires paid plan)
            forecast_url = f"{self.BASE_URL}/forecast"
            params = {
                "lat": lat,
                "lon": lon,
                "appid": self.api_key,
                "units": "metric",
            }
            response = requests.get(forecast_url, params=params, timeout=10)
            response.raise_for_status()
            data = response.json()

            records = self._parse_weather_response(data, start_date, end_date)
            return WeatherData(city=city, records=records)

        except requests.exceptions.Timeout:
            raise WeatherAPIError(
                "Unable to connect to weather service. Please check your internet connection."
            )
        except requests.exceptions.HTTPError as e:
            status_code = e.response.status_code if e.response else None
            if status_code == 401:
                raise WeatherAPIError(
                    "Invalid API configuration. Please contact administrator.",
                    status_code=401,
                )
            elif status_code == 429:
                raise WeatherAPIError(
                    "API rate limit exceeded. Data will refresh automatically.",
                    status_code=429,
                )
            elif status_code and status_code >= 500:
                raise WeatherAPIError(
                    "Service temporarily unavailable. Showing cached data.",
                    status_code=status_code,
                )
            raise WeatherAPIError(f"Weather API error: {str(e)}", status_code=status_code)
        except requests.exceptions.RequestException as e:
            raise WeatherAPIError(f"Network error: {str(e)}")

    def _parse_weather_response(
        self, data: Dict[str, Any], start_date: date, end_date: date
    ) -> List[WeatherRecord]:
        """Parse API response into WeatherRecord list."""
        return parse_weather_response(data, start_date, end_date)


def parse_weather_response(
    data: Dict[str, Any], start_date: date, end_date: date
) -> List[WeatherRecord]:
    """
    Parse OpenWeatherMap API response into WeatherRecord list.
    
    This function is exposed for testing purposes.
    """
    records = []
    seen_dates = set()

    forecast_list = data.get("list", [])
    for item in forecast_list:
        dt = datetime.fromtimestamp(item["dt"])
        record_date = dt.date()

        # Skip if outside date range or already seen
        if record_date < start_date or record_date > end_date:
            continue
        if record_date in seen_dates:
            continue

        seen_dates.add(record_date)

        temperature = item.get("main", {}).get("temp", 0.0)
        # Precipitation: rain or snow in last 3h, default to 0
        rain = item.get("rain", {}).get("3h", 0.0)
        snow = item.get("snow", {}).get("3h", 0.0)
        precipitation = rain + snow

        records.append(
            WeatherRecord(
                date=record_date,
                temperature=float(temperature),
                precipitation=float(precipitation),
            )
        )

    # Sort by date
    records.sort(key=lambda r: r.date)
    return records
