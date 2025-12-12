"""Filter components for the Weather vs Orders dashboard."""

from datetime import date, timedelta
from typing import List, Tuple

import streamlit as st

from src.models.validation import ValidationResult
from src.utils.validation import validate_date_range


def render_city_selector(available_cities: List[str]) -> str:
    """
    Render city selection dropdown and return selected city.
    
    Args:
        available_cities: List of available city names
        
    Returns:
        Selected city name
    """
    return st.selectbox(
        "Select City",
        options=available_cities,
        index=0,
        help="Choose a city to view weather and order data",
    )


def render_date_range_filter(
    min_date: date, max_date: date
) -> Tuple[date, date, ValidationResult]:
    """
    Render date range picker and return selected start/end dates.
    
    Args:
        min_date: Minimum selectable date
        max_date: Maximum selectable date
        
    Returns:
        Tuple of (start_date, end_date, validation_result)
    """
    col1, col2 = st.columns(2)
    
    # Default to last 30 days
    default_start = max_date - timedelta(days=30)
    if default_start < min_date:
        default_start = min_date
    
    with col1:
        start_date = st.date_input(
            "Start Date",
            value=default_start,
            min_value=min_date,
            max_value=max_date,
            help="Select the start date for the data range",
        )
    
    with col2:
        end_date = st.date_input(
            "End Date",
            value=max_date,
            min_value=min_date,
            max_value=max_date,
            help="Select the end date for the data range",
        )
    
    # Validate the date range
    validation = validate_date_range(start_date, end_date)
    
    if not validation.is_valid:
        st.error(validation.error_message)
    
    return start_date, end_date, validation
