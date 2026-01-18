import type { DateRange, DisplayOptions as DisplayOptionsType } from '@/types';
import { TickerSelector } from '../Controls/TickerSelector';
import { DateRangePicker } from '../Controls/DateRangePicker';
import { DisplayOptions } from '../Controls/DisplayOptions';

interface ControlPanelProps {
  ticker: string;
  dateRange: DateRange;
  displayOptions: DisplayOptionsType;
  isLoading: boolean;
  error: string | null;
  onTickerChange: (ticker: string) => void;
  onDateRangeChange: (range: DateRange) => void;
  onDisplayOptionsChange: (options: Partial<DisplayOptionsType>) => void;
}

export function ControlPanel({
  ticker,
  dateRange,
  displayOptions,
  isLoading,
  error,
  onTickerChange,
  onDateRangeChange,
  onDisplayOptionsChange,
}: ControlPanelProps) {
  return (
    <div className="bg-lunar-dark rounded-lg p-6 space-y-6">
      <TickerSelector
        value={ticker}
        onChange={onTickerChange}
        isLoading={isLoading}
        error={error}
      />

      <div className="border-t border-gray-700 pt-6">
        <DateRangePicker
          value={dateRange}
          onChange={onDateRangeChange}
          disabled={isLoading}
        />
      </div>

      <div className="border-t border-gray-700 pt-6">
        <DisplayOptions
          value={displayOptions}
          onChange={onDisplayOptionsChange}
          disabled={isLoading}
        />
      </div>
    </div>
  );
}
