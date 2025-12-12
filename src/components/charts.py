"""Chart components for the Weather vs Orders dashboard."""

import plotly.graph_objects as go
from plotly.graph_objects import Figure

from src.models.dashboard import DashboardData


def create_time_series_chart(data: DashboardData) -> Figure:
    """
    Create a dual-axis time-series line chart with temperature and order count.
    
    Args:
        data: DashboardData containing records to visualize
        
    Returns:
        Plotly Figure with tooltips configured
    """
    df = data.to_dataframe()
    
    fig = go.Figure()
    
    # Temperature line (primary y-axis)
    fig.add_trace(
        go.Scatter(
            x=df["date"],
            y=df["temperature"],
            name="Temperature (°C)",
            mode="lines+markers",
            line=dict(color="#FF6B6B", width=2),
            marker=dict(size=6),
            hovertemplate=(
                "<b>Date:</b> %{x}<br>"
                "<b>Temperature:</b> %{y:.1f}°C<br>"
                "<extra></extra>"
            ),
            yaxis="y",
        )
    )
    
    # Order count line (secondary y-axis)
    fig.add_trace(
        go.Scatter(
            x=df["date"],
            y=df["order_count"],
            name="Order Count",
            mode="lines+markers",
            line=dict(color="#4ECDC4", width=2),
            marker=dict(size=6),
            hovertemplate=(
                "<b>Date:</b> %{x}<br>"
                "<b>Orders:</b> %{y:,}<br>"
                "<extra></extra>"
            ),
            yaxis="y2",
        )
    )
    
    # Update layout with dual y-axes
    fig.update_layout(
        title=dict(
            text=f"Temperature & Orders Over Time - {data.city}",
            font=dict(size=18),
        ),
        xaxis=dict(
            title="Date",
            showgrid=True,
            gridcolor="rgba(128, 128, 128, 0.2)",
        ),
        yaxis=dict(
            title="Temperature (°C)",
            titlefont=dict(color="#FF6B6B"),
            tickfont=dict(color="#FF6B6B"),
            showgrid=True,
            gridcolor="rgba(128, 128, 128, 0.2)",
        ),
        yaxis2=dict(
            title="Order Count",
            titlefont=dict(color="#4ECDC4"),
            tickfont=dict(color="#4ECDC4"),
            overlaying="y",
            side="right",
        ),
        legend=dict(
            orientation="h",
            yanchor="bottom",
            y=1.02,
            xanchor="right",
            x=1,
        ),
        hovermode="x unified",
        template="plotly_white",
        height=450,
    )
    
    return fig


def create_scatter_plot(data: DashboardData) -> Figure:
    """
    Create a scatter plot of temperature vs order count.
    
    Args:
        data: DashboardData containing records to visualize
        
    Returns:
        Plotly Figure with tooltips configured
    """
    df = data.to_dataframe()
    
    fig = go.Figure()
    
    fig.add_trace(
        go.Scatter(
            x=df["temperature"],
            y=df["order_count"],
            mode="markers",
            marker=dict(
                size=12,
                color=df["precipitation"],
                colorscale="Blues",
                showscale=True,
                colorbar=dict(title="Precipitation (mm)"),
                line=dict(width=1, color="DarkSlateGrey"),
            ),
            text=df["date"],
            hovertemplate=(
                "<b>Date:</b> %{text}<br>"
                "<b>Temperature:</b> %{x:.1f}°C<br>"
                "<b>Orders:</b> %{y:,}<br>"
                "<b>Precipitation:</b> %{marker.color:.1f}mm<br>"
                "<extra></extra>"
            ),
        )
    )
    
    fig.update_layout(
        title=dict(
            text=f"Temperature vs Order Count - {data.city}",
            font=dict(size=18),
        ),
        xaxis=dict(
            title="Temperature (°C)",
            showgrid=True,
            gridcolor="rgba(128, 128, 128, 0.2)",
        ),
        yaxis=dict(
            title="Order Count",
            showgrid=True,
            gridcolor="rgba(128, 128, 128, 0.2)",
        ),
        template="plotly_white",
        height=450,
    )
    
    return fig
