"""Dashboard data models."""

from dataclasses import dataclass
from datetime import date
from typing import List

import pandas as pd


@dataclass
class DashboardRecord:
    """A single day's combined weather and order data."""

    date: date
    temperature: float
    precipitation: float
    order_count: int


@dataclass
class DashboardData:
    """Collection of dashboard records for a city."""

    city: str
    records: List[DashboardRecord]

    def __len__(self) -> int:
        return len(self.records)

    def filter_by_date_range(
        self, start_date: date, end_date: date
    ) -> "DashboardData":
        """Return new DashboardData filtered to the specified date range."""
        filtered_records = [
            record
            for record in self.records
            if start_date <= record.date <= end_date
        ]
        return DashboardData(city=self.city, records=filtered_records)

    def to_dataframe(self) -> pd.DataFrame:
        """Convert to pandas DataFrame for charting."""
        if not self.records:
            return pd.DataFrame(
                columns=["date", "temperature", "precipitation", "order_count"]
            )
        return pd.DataFrame(
            [
                {
                    "date": r.date,
                    "temperature": r.temperature,
                    "precipitation": r.precipitation,
                    "order_count": r.order_count,
                }
                for r in self.records
            ]
        )
