"""Property-based tests for DashboardData filtering.

**Feature: weather-vs-orders, Property 3: Date Range Filtering Correctness**
**Validates: Requirements 5.2**
"""

from datetime import date, timedelta

from hypothesis import given, settings, strategies as st

from src.models.dashboard import DashboardData, DashboardRecord


# Strategy to generate valid DashboardRecords
@st.composite
def dashboard_record_strategy(draw):
    """Generate a random DashboardRecord."""
    record_date = draw(st.dates(min_value=date(2020, 1, 1), max_value=date(2025, 12, 31)))
    temperature = draw(st.floats(min_value=-50.0, max_value=50.0, allow_nan=False))
    precipitation = draw(st.floats(min_value=0.0, max_value=500.0, allow_nan=False))
    order_count = draw(st.integers(min_value=0, max_value=100000))
    return DashboardRecord(
        date=record_date,
        temperature=temperature,
        precipitation=precipitation,
        order_count=order_count,
    )


# Strategy to generate DashboardData with multiple records
@st.composite
def dashboard_data_strategy(draw):
    """Generate a random DashboardData with multiple records."""
    city = draw(st.text(min_size=1, max_size=50, alphabet=st.characters(whitelist_categories=("L", "N", "Zs"))))
    records = draw(st.lists(dashboard_record_strategy(), min_size=0, max_size=100))
    return DashboardData(city=city, records=records)


# Strategy to generate valid date ranges (start <= end)
@st.composite
def valid_date_range_strategy(draw):
    """Generate a valid date range where start_date <= end_date."""
    start = draw(st.dates(min_value=date(2020, 1, 1), max_value=date(2025, 12, 31)))
    days_offset = draw(st.integers(min_value=0, max_value=365))
    end = start + timedelta(days=days_offset)
    # Cap end date to max value
    if end > date(2025, 12, 31):
        end = date(2025, 12, 31)
    return start, end


@given(data=dashboard_data_strategy(), date_range=valid_date_range_strategy())
@settings(max_examples=100)
def test_filter_by_date_range_all_records_within_range(data: DashboardData, date_range: tuple):
    """
    Property 3: Date Range Filtering Correctness
    
    *For any* DashboardData object and any valid date range (where start_date <= end_date),
    filtering by that date range SHALL produce a result where every record's date is
    greater than or equal to start_date AND less than or equal to end_date.
    
    **Feature: weather-vs-orders, Property 3: Date Range Filtering Correctness**
    **Validates: Requirements 5.2**
    """
    start_date, end_date = date_range
    
    # Apply the filter
    filtered_data = data.filter_by_date_range(start_date, end_date)
    
    # Verify all filtered records are within the date range
    for record in filtered_data.records:
        assert start_date <= record.date <= end_date, (
            f"Record date {record.date} is outside range [{start_date}, {end_date}]"
        )


@given(data=dashboard_data_strategy(), date_range=valid_date_range_strategy())
@settings(max_examples=100)
def test_filter_preserves_city(data: DashboardData, date_range: tuple):
    """Filtering should preserve the city name."""
    start_date, end_date = date_range
    filtered_data = data.filter_by_date_range(start_date, end_date)
    assert filtered_data.city == data.city


@given(data=dashboard_data_strategy(), date_range=valid_date_range_strategy())
@settings(max_examples=100)
def test_filter_does_not_add_records(data: DashboardData, date_range: tuple):
    """Filtering should never add records, only remove them."""
    start_date, end_date = date_range
    filtered_data = data.filter_by_date_range(start_date, end_date)
    assert len(filtered_data.records) <= len(data.records)
