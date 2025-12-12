"""Order data models."""

from dataclasses import dataclass
from datetime import date
from typing import List


@dataclass
class OrderRecord:
    """A single day's order data."""

    date: date
    order_count: int


@dataclass
class OrderData:
    """Collection of order records for a city."""

    city: str
    records: List[OrderRecord]

    def __len__(self) -> int:
        return len(self.records)
