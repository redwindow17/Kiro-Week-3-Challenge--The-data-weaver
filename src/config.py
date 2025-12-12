"""Application configuration for Weather vs Orders Dashboard."""

import os
from dataclasses import dataclass, field
from typing import List

from dotenv import load_dotenv

load_dotenv()


@dataclass
class AppConfig:
    """Configuration settings for the dashboard application."""

    openweathermap_api_key: str = field(
        default_factory=lambda: os.getenv("OPENWEATHERMAP_API_KEY", "")
    )
    zomato_api_key: str = field(
        default_factory=lambda: os.getenv("ZOMATO_API_KEY", "")
    )
    available_cities: List[str] = field(
        default_factory=lambda: [
            "New York",
            "Los Angeles",
            "Chicago",
            "Houston",
            "Phoenix",
            "London",
            "Mumbai",
            "Tokyo",
            "Sydney",
            "Berlin",
        ]
    )
    auto_refresh_interval_seconds: int = 300  # 5 minutes default


def get_config() -> AppConfig:
    """Get the application configuration."""
    return AppConfig()
