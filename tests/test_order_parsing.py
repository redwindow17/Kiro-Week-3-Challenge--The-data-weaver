"""Property-based tests for order data parsing.

**Feature: weather-vs-orders, Property 2: Order Data Parsing Integrity**
**Validates: Requirements 2.3**
"""

from datetime import date, timedelta

from hypothesis import given, settings, strategies as st

from src.clients.order_client import parse_order_response


# Strategy to generate valid order API response items
@st.composite
def order_item_strategy(draw, min_date: date, max_date: date):
    """Generate a single order item."""
    days_range = (max_date - min_date).days
    if days_range < 0:
        days_range = 0
    day_offset = draw(st.integers(min_value=0, max_value=max(0, days_range)))
    item_date = min_date + timedelta(days=day_offset)
    
    order_count = draw(st.integers(min_value=0, max_value=100000))
    
    item = {
        "date": item_date.strftime("%Y-%m-%d"),
        "order_count": order_count,
    }
    
    return item, item_date, order_count


# Strategy to generate valid API responses
@st.composite
def order_response_strategy(draw):
    """Generate a valid Zomato API response structure."""
    # Generate date range
    start = draw(st.dates(min_value=date(2020, 1, 1), max_value=date(2025, 6, 30)))
    days_offset = draw(st.integers(min_value=1, max_value=30))
    end = start + timedelta(days=days_offset)
    
    # Generate order items
    num_items = draw(st.integers(min_value=0, max_value=20))
    items = []
    seen_dates = set()
    
    for _ in range(num_items):
        item, item_date, order_count = draw(order_item_strategy(start, end))
        items.append(item)
        
        # Track expected records (first occurrence of each date within range)
        if start <= item_date <= end and item_date not in seen_dates:
            seen_dates.add(item_date)
    
    response = {"orders": items}
    return response, start, end, len(seen_dates)


@given(response_data=order_response_strategy())
@settings(max_examples=100)
def test_order_parsing_produces_complete_records(response_data: tuple):
    """
    Property 2: Order Data Parsing Integrity
    
    *For any* valid Zomato API response containing order records,
    parsing the response SHALL produce an OrderData object where every record
    contains a date and order count value, and the number of parsed records
    equals the number of unique dates in the response.
    
    **Feature: weather-vs-orders, Property 2: Order Data Parsing Integrity**
    **Validates: Requirements 2.3**
    """
    response, start_date, end_date, expected_count = response_data
    
    records = parse_order_response(response, start_date, end_date)
    
    # Verify each record has all required fields
    for record in records:
        assert record.date is not None, "Record must have a date"
        assert isinstance(record.order_count, int), "Order count must be an integer"
        assert record.order_count >= 0, "Order count cannot be negative"
    
    # Verify count matches unique dates
    assert len(records) == expected_count, (
        f"Expected {expected_count} records, got {len(records)}"
    )


@given(response_data=order_response_strategy())
@settings(max_examples=100)
def test_order_parsing_dates_within_range(response_data: tuple):
    """All parsed records should have dates within the requested range."""
    response, start_date, end_date, _ = response_data
    
    records = parse_order_response(response, start_date, end_date)
    
    for record in records:
        assert start_date <= record.date <= end_date, (
            f"Record date {record.date} outside range [{start_date}, {end_date}]"
        )


@given(response_data=order_response_strategy())
@settings(max_examples=100)
def test_order_parsing_no_duplicate_dates(response_data: tuple):
    """Parsed records should have unique dates."""
    response, start_date, end_date, _ = response_data
    
    records = parse_order_response(response, start_date, end_date)
    
    dates = [r.date for r in records]
    assert len(dates) == len(set(dates)), "Records should have unique dates"


@given(response_data=order_response_strategy())
@settings(max_examples=100)
def test_order_parsing_sorted_by_date(response_data: tuple):
    """Parsed records should be sorted by date."""
    response, start_date, end_date, _ = response_data
    
    records = parse_order_response(response, start_date, end_date)
    
    dates = [r.date for r in records]
    assert dates == sorted(dates), "Records should be sorted by date"
