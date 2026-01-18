import { useMemo } from 'react';
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Brush,
} from 'recharts';
import type { ChartDataPoint, DisplayOptions } from '@/types';
import { ChartTooltip } from './ChartTooltip';
import { MoonPhaseMarker } from './MoonPhaseMarker';

interface StockChartProps {
  data: ChartDataPoint[];
  displayOptions: DisplayOptions;
  onBrushChange?: (startIndex: number, endIndex: number) => void;
}

export function StockChart({ data, displayOptions, onBrushChange }: StockChartProps) {
  const { chartType, showQuarterMoons, enableZoom } = displayOptions;

  // Calculate Y-axis domain with padding
  const yDomain = useMemo(() => {
    if (data.length === 0) return [0, 100];
    
    const prices = data.flatMap(d => [d.high, d.low]);
    const min = Math.min(...prices);
    const max = Math.max(...prices);
    const padding = (max - min) * 0.1;
    
    return [Math.floor(min - padding), Math.ceil(max + padding)];
  }, [data]);

  // Get moon phase dates for reference lines
  const moonDates = useMemo(() => {
    return data.filter(d => {
      if (d.isFullMoon || d.isNewMoon) return true;
      if (showQuarterMoons && d.moonPhase) return true;
      return false;
    });
  }, [data, showQuarterMoons]);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 bg-lunar-light rounded-lg">
        <p className="text-gray-400">No data to display</p>
      </div>
    );
  }

  return (
    <div className="w-full h-96 bg-lunar-light rounded-lg p-4">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          
          <XAxis
            dataKey="date"
            stroke="#9CA3AF"
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
            tickFormatter={(date: string) => {
              const d = new Date(date);
              return `${d.getMonth() + 1}/${d.getDate()}`;
            }}
          />
          
          <YAxis
            domain={yDomain}
            stroke="#9CA3AF"
            tick={{ fill: '#9CA3AF', fontSize: 12 }}
            tickFormatter={(value: number) => `$${value}`}
          />

          <Tooltip content={<ChartTooltip />} />

          {/* Moon phase reference lines */}
          {moonDates.map((point, index) => (
            <ReferenceLine
              key={`moon-${point.date}-${index}`}
              x={point.date}
              stroke={point.isFullMoon ? '#fbbf24' : point.isNewMoon ? '#6b7280' : '#9ca3af'}
              strokeDasharray={point.isFullMoon || point.isNewMoon ? '0' : '3 3'}
              strokeWidth={point.isFullMoon || point.isNewMoon ? 2 : 1}
              label={<MoonPhaseMarker phase={point.moonPhase} />}
            />
          ))}

          {chartType === 'line' ? (
            <Line
              type="monotone"
              dataKey="close"
              stroke="#3b82f6"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 6, fill: '#3b82f6' }}
            />
          ) : (
            <>
              {/* Candlestick representation using bars */}
              <Bar
                dataKey="high"
                fill="transparent"
                stroke="#22c55e"
              />
              <Line
                type="monotone"
                dataKey="close"
                stroke="#3b82f6"
                strokeWidth={2}
                dot={false}
              />
            </>
          )}

          {enableZoom && (
            <Brush
              dataKey="date"
              height={30}
              stroke="#3b82f6"
              fill="#1e293b"
              onChange={(e) => {
                if (onBrushChange && e.startIndex !== undefined && e.endIndex !== undefined) {
                  onBrushChange(e.startIndex, e.endIndex);
                }
              }}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
