import { useState, useCallback, type ChangeEvent } from 'react';
import type { DateRange } from '@/types';
import { createDateRangeFromPreset, isValidDateRange, formatDate } from '@/utils/dateUtils';

interface DateRangePickerProps {
  value: DateRange;
  onChange: (range: DateRange) => void;
  disabled?: boolean;
}

type PresetOption = '1M' | '3M' | '6M' | '1Y';

const PRESETS: { label: string; value: PresetOption }[] = [
  { label: '1M', value: '1M' },
  { label: '3M', value: '3M' },
  { label: '6M', value: '6M' },
  { label: '1Y', value: '1Y' },
];

export function DateRangePicker({ value, onChange, disabled }: DateRangePickerProps) {
  const [showCustom, setShowCustom] = useState(false);
  const [customStart, setCustomStart] = useState(value.startDate);
  const [customEnd, setCustomEnd] = useState(value.endDate);
  const [error, setError] = useState<string | null>(null);

  const handlePresetClick = useCallback((preset: PresetOption) => {
    const range = createDateRangeFromPreset(preset);
    onChange(range);
    setShowCustom(false);
    setError(null);
  }, [onChange]);

  const handleCustomStartChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setCustomStart(e.target.value);
    setError(null);
  }, []);

  const handleCustomEndChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setCustomEnd(e.target.value);
    setError(null);
  }, []);

  const handleApplyCustom = useCallback(() => {
    const range: DateRange = {
      startDate: customStart,
      endDate: customEnd,
    };

    if (!isValidDateRange(range)) {
      setError('Invalid date range. Start date must be before end date.');
      return;
    }

    onChange(range);
    setError(null);
  }, [customStart, customEnd, onChange]);

  const isPresetActive = (preset: PresetOption): boolean => {
    const presetRange = createDateRangeFromPreset(preset);
    return value.startDate === presetRange.startDate && value.endDate === presetRange.endDate;
  };

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-300">
        Date Range
      </label>

      <div className="flex flex-wrap gap-2">
        {PRESETS.map(preset => (
          <button
            key={preset.value}
            onClick={() => handlePresetClick(preset.value)}
            disabled={disabled}
            className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors
                       ${isPresetActive(preset.value)
                         ? 'bg-lunar-accent text-white'
                         : 'bg-lunar-light text-gray-300 hover:bg-gray-600'}
                       disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {preset.label}
          </button>
        ))}
        <button
          onClick={() => setShowCustom(!showCustom)}
          disabled={disabled}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors
                     ${showCustom
                       ? 'bg-lunar-accent text-white'
                       : 'bg-lunar-light text-gray-300 hover:bg-gray-600'}
                     disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          Custom
        </button>
      </div>

      {showCustom && (
        <div className="p-4 bg-lunar-light rounded-lg space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1">Start Date</label>
              <input
                type="date"
                value={customStart}
                onChange={handleCustomStartChange}
                disabled={disabled}
                className="w-full px-3 py-2 bg-lunar-dark border border-gray-600 rounded-lg
                           text-white focus:outline-none focus:ring-2 focus:ring-lunar-accent
                           disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-400 mb-1">End Date</label>
              <input
                type="date"
                value={customEnd}
                onChange={handleCustomEndChange}
                disabled={disabled}
                max={formatDate(new Date())}
                className="w-full px-3 py-2 bg-lunar-dark border border-gray-600 rounded-lg
                           text-white focus:outline-none focus:ring-2 focus:ring-lunar-accent
                           disabled:opacity-50"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-400" role="alert">{error}</p>
          )}

          <button
            onClick={handleApplyCustom}
            disabled={disabled}
            className="w-full px-4 py-2 bg-lunar-accent text-white rounded-lg font-medium
                       hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-lunar-accent
                       disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Apply Range
          </button>
        </div>
      )}

      <p className="text-xs text-gray-400">
        {value.startDate} to {value.endDate}
      </p>
    </div>
  );
}
