"""Property-based tests for date range validation.

**Feature: weather-vs-orders, Property 4: Date Range Validation**
**Validates: Requirements 5.3**
"""

from datetime import date, timedelta

from hypothesis import given, settings, strategies as st

from src.utils.validation import validate_date_range


# Strategy to generate invalid date ranges (start > end)
@st.composite
def invalid_date_range_strategy(draw):
    """Generate an invalid date range where start_date > end_date."""
    end = draw(st.dates(min_value=date(2020, 1, 1), max_value=date(2025, 12, 30)))
    days_offset = draw(st.integers(min_value=1, max_value=365))
    start = end + timedelta(days=days_offset)
    return start, end


# Strategy to generate valid date ranges (start <= end)
@st.composite
def valid_date_range_strategy(draw):
    """Generate a valid date range where start_date <= end_date."""
    start = draw(st.dates(min_value=date(2020, 1, 1), max_value=date(2025, 12, 31)))
    days_offset = draw(st.integers(min_value=0, max_value=365))
    end = start + timedelta(days=days_offset)
    if end > date(2025, 12, 31):
        end = date(2025, 12, 31)
    return start, end


@given(date_range=invalid_date_range_strategy())
@settings(max_examples=100)
def test_invalid_date_range_returns_invalid_result(date_range: tuple):
    """
    Property 4: Date Range Validation
    
    *For any* pair of dates where start_date is after end_date,
    the validation function SHALL return an invalid result with an error message.
    
    **Feature: weather-vs-orders, Property 4: Date Range Validation**
    **Validates: Requirements 5.3**
    """
    start_date, end_date = date_range
    
    result = validate_date_range(start_date, end_date)
    
    assert not result.is_valid, (
        f"Expected invalid result for start={start_date}, end={end_date}"
    )
    assert result.error_message is not None, (
        "Expected error message for invalid date range"
    )
    assert len(result.error_message) > 0, (
        "Error message should not be empty"
    )


@given(date_range=valid_date_range_strategy())
@settings(max_examples=100)
def test_valid_date_range_returns_valid_result(date_range: tuple):
    """Valid date ranges should return valid result."""
    start_date, end_date = date_range
    
    result = validate_date_range(start_date, end_date)
    
    assert result.is_valid, (
        f"Expected valid result for start={start_date}, end={end_date}"
    )


@given(same_date=st.dates(min_value=date(2020, 1, 1), max_value=date(2025, 12, 31)))
@settings(max_examples=100)
def test_same_date_is_valid(same_date: date):
    """When start and end are the same date, it should be valid."""
    result = validate_date_range(same_date, same_date)
    assert result.is_valid
