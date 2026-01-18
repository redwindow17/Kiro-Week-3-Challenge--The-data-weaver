import type { TooltipProps } from 'recharts';
import type { ChartDataPoint } from '@/types';
import { formatPrice } from '@/utils/formatters';

type ChartTooltipProps = TooltipProps<number, string>;

export function ChartTooltip({ active, payload }: ChartTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const data = payload[0]?.payload as ChartDataPoint | undefined;
  if (!data) return null;

  return (
    <div className="bg-lunar-dark border border-gray-600 rounded-lg p-3 shadow-lg">
      <p className="text-sm font-medium text-white mb-2">{data.date}</p>
      
      <div className="space-y-1 text-sm">
        <div className="flex justify-between gap-4">
          <span className="text-gray-400">Open:</span>
          <span className="text-white">{formatPrice(data.open)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-400">High:</span>
          <span className="text-green-400">{formatPrice(data.high)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-400">Low:</span>
          <span className="text-red-400">{formatPrice(data.low)}</span>
        </div>
        <div className="flex justify-between gap-4">
          <span className="text-gray-400">Close:</span>
          <span className="text-white font-medium">{formatPrice(data.close)}</span>
        </div>
      </div>

      {data.moonPhase && (
        <div className="mt-2 pt-2 border-t border-gray-600">
          <div className="flex items-center gap-2">
            <span
              className={`w-3 h-3 rounded-full ${
                data.isFullMoon
                  ? 'bg-lunar-moon'
                  : data.isNewMoon
                  ? 'bg-lunar-newmoon border border-gray-500'
                  : 'bg-gray-400'
              }`}
            />
            <span className="text-sm text-gray-300">{data.moonPhase}</span>
          </div>
        </div>
      )}
    </div>
  );
}
