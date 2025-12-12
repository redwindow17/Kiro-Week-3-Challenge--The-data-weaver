"""Weather vs Orders Dashboard - Main Streamlit Application."""

import time
from datetime import date, timedelta

import streamlit as st

from src.clients.order_client import OrderClient, OrderAPIError
from src.clients.weather_client import WeatherClient, WeatherAPIError
from src.components.charts import create_scatter_plot, create_time_series_chart
from src.components.filters import render_city_selector, render_date_range_filter
from src.config import get_config
from src.models.dashboard import DashboardData, DashboardRecord
from src.services.data_service import DataService, DataServiceError


def generate_demo_data(city: str, start_date: date, end_date: date) -> DashboardData:
    """Generate demo data when APIs are not configured."""
    import random
    
    records = []
    current_date = start_date
    base_temp = 20.0
    base_orders = 500
    
    while current_date <= end_date:
        # Simulate seasonal temperature variation
        day_of_year = current_date.timetuple().tm_yday
        seasonal_temp = base_temp + 10 * (1 - abs(day_of_year - 182) / 182)
        temp = seasonal_temp + random.uniform(-5, 5)
        
        # Simulate precipitation
        precip = random.uniform(0, 20) if random.random() < 0.3 else 0
        
        # Orders correlate inversely with precipitation, positively with moderate temps
        temp_factor = 1 - abs(temp - 22) / 30  # Optimal around 22°C
        precip_factor = 1 - (precip / 30)
        orders = int(base_orders * (0.7 + 0.3 * temp_factor) * (0.8 + 0.2 * precip_factor))
        orders += random.randint(-50, 50)
        orders = max(100, orders)
        
        records.append(
            DashboardRecord(
                date=current_date,
                temperature=round(temp, 1),
                precipitation=round(precip, 1),
                order_count=orders,
            )
        )
        current_date += timedelta(days=1)
    
    return DashboardData(city=city, records=records)


def fetch_data(
    config, city: str, start_date: date, end_date: date
) -> tuple[DashboardData | None, str | None]:
    """Fetch data from APIs or generate demo data."""
    # Check if API keys are configured
    if not config.openweathermap_api_key or not config.zomato_api_key:
        # Use demo data
        return generate_demo_data(city, start_date, end_date), None
    
    try:
        weather_client = WeatherClient(config.openweathermap_api_key)
        order_client = OrderClient(config.zomato_api_key)
        service = DataService(weather_client, order_client)
        
        data = service.get_dashboard_data(city, start_date, end_date)
        return data, None
    except DataServiceError as e:
        return None, e.message
    except (WeatherAPIError, OrderAPIError) as e:
        return None, e.message


def main():
    """Main Streamlit application entry point."""
    st.set_page_config(
        page_title="Weather vs Orders Dashboard",
        page_icon="🌤️",
        layout="wide",
    )
    
    # Title and description
    st.title("🌤️ Weather vs Orders Dashboard")
    st.markdown(
        "Analyze the correlation between daily weather conditions and food delivery orders."
    )
    
    # Load configuration
    config = get_config()
    
    # Sidebar filters
    with st.sidebar:
        st.header("📊 Filters")
        
        # City selector
        city = render_city_selector(config.available_cities)
        
        st.divider()
        
        # Date range filter
        min_date = date.today() - timedelta(days=365)
        max_date = date.today()
        start_date, end_date, validation = render_date_range_filter(min_date, max_date)
        
        st.divider()
        
        # Auto-refresh toggle
        auto_refresh = st.checkbox(
            "Auto-refresh",
            value=False,
            help=f"Automatically refresh data every {config.auto_refresh_interval_seconds // 60} minutes",
        )
        
        if auto_refresh:
            st.info(f"Data will refresh every {config.auto_refresh_interval_seconds // 60} minutes")
        
        # Demo mode indicator
        if not config.openweathermap_api_key or not config.zomato_api_key:
            st.warning("⚠️ Demo Mode: Using simulated data. Configure API keys for real data.")
    
    # Main content
    if not validation.is_valid:
        st.error("Please fix the date range error in the sidebar to view data.")
        return
    
    # Fetch data with loading indicator
    with st.spinner("Loading data..."):
        data, error = fetch_data(config, city, start_date, end_date)
    
    if error:
        st.error(f"Failed to load data: {error}")
        
        # Check for cached data in session state
        if "cached_data" in st.session_state and st.session_state.cached_data:
            st.warning("Showing previously loaded data.")
            data = st.session_state.cached_data
        else:
            return
    else:
        # Cache the data
        st.session_state.cached_data = data
    
    if not data or not data.records:
        st.info("No data available for the selected criteria.")
        return
    
    # Display metrics
    col1, col2, col3, col4 = st.columns(4)
    
    df = data.to_dataframe()
    with col1:
        st.metric("Average Temperature", f"{df['temperature'].mean():.1f}°C")
    with col2:
        st.metric("Total Orders", f"{df['order_count'].sum():,}")
    with col3:
        st.metric("Avg Daily Orders", f"{df['order_count'].mean():,.0f}")
    with col4:
        st.metric("Days with Rain", f"{(df['precipitation'] > 0).sum()}")
    
    st.divider()
    
    # Charts
    col_chart1, col_chart2 = st.columns(2)
    
    with col_chart1:
        st.subheader("📈 Trends Over Time")
        time_series_fig = create_time_series_chart(data)
        st.plotly_chart(time_series_fig, use_container_width=True)
    
    with col_chart2:
        st.subheader("🔍 Temperature vs Orders Correlation")
        scatter_fig = create_scatter_plot(data)
        st.plotly_chart(scatter_fig, use_container_width=True)
    
    # Data table (expandable)
    with st.expander("📋 View Raw Data"):
        st.dataframe(df, use_container_width=True)
    
    # Auto-refresh logic
    if auto_refresh:
        setup_auto_refresh(config.auto_refresh_interval_seconds)


def setup_auto_refresh(interval_seconds: int):
    """Configure automatic data refresh at specified interval."""
    # Initialize last refresh time
    if "last_refresh" not in st.session_state:
        st.session_state.last_refresh = time.time()
    
    # Check if refresh is needed
    elapsed = time.time() - st.session_state.last_refresh
    if elapsed >= interval_seconds:
        st.session_state.last_refresh = time.time()
        st.rerun()
    else:
        # Show countdown
        remaining = int(interval_seconds - elapsed)
        st.sidebar.caption(f"Next refresh in {remaining // 60}m {remaining % 60}s")
        
        # Schedule rerun
        time.sleep(1)
        st.rerun()


if __name__ == "__main__":
    main()
