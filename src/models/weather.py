"""Weather data models."""

from dataclasses import dataclass
from datetime import date
from typing import List


@dataclass
class WeatherRecord:
    """A single day's weather data."""

    date: date
    temperature: float  # in Celsius
    precipitation: float  # in mm


@dataclass
class WeatherData:
    """Collection of weather records for a city."""

    city: str
    records: List[WeatherRecord]

    def __len__(self) -> int:
        return len(self.records)
