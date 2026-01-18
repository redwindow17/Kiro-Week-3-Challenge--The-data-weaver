import { useCallback } from 'react';
import type { DisplayOptions as DisplayOptionsType } from '@/types';

interface DisplayOptionsProps {
  value: DisplayOptionsType;
  onChange: (options: Partial<DisplayOptionsType>) => void;
  disabled?: boolean;
}

interface ToggleProps {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
}

function Toggle({ label, checked, onChange, disabled }: ToggleProps) {
  return (
    <label className="flex items-center justify-between cursor-pointer">
      <span className="text-sm text-gray-300">{label}</span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors
                   focus:outline-none focus:ring-2 focus:ring-lunar-accent focus:ring-offset-2
                   focus:ring-offset-lunar-dark disabled:opacity-50 disabled:cursor-not-allowed
                   ${checked ? 'bg-lunar-accent' : 'bg-gray-600'}`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform
                     ${checked ? 'translate-x-6' : 'translate-x-1'}`}
        />
      </button>
    </label>
  );
}

export function DisplayOptions({ value, onChange, disabled }: DisplayOptionsProps) {
  const handleChartTypeChange = useCallback((type: 'line' | 'candlestick') => {
    onChange({ chartType: type });
  }, [onChange]);

  return (
    <div className="space-y-4">
      <label className="block text-sm font-medium text-gray-300">
        Display Options
      </label>

      {/* Chart Type */}
      <div className="space-y-2">
        <span className="text-xs text-gray-400">Chart Type</span>
        <div className="flex gap-2">
          <button
            onClick={() => handleChartTypeChange('line')}
            disabled={disabled}
            className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors
                       ${value.chartType === 'line'
                         ? 'bg-lunar-accent text-white'
                         : 'bg-lunar-light text-gray-300 hover:bg-gray-600'}
                       disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            Line
          </button>
          <button
            onClick={() => handleChartTypeChange('candlestick')}
            disabled={disabled}
            className={`flex-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors
                       ${value.chartType === 'candlestick'
                         ? 'bg-lunar-accent text-white'
                         : 'bg-lunar-light text-gray-300 hover:bg-gray-600'}
                       disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            Candlestick
          </button>
        </div>
      </div>

      {/* Toggles */}
      <div className="space-y-3 pt-2">
        <Toggle
          label="Show Quarter Moons"
          checked={value.showQuarterMoons}
          onChange={(checked) => onChange({ showQuarterMoons: checked })}
          disabled={disabled}
        />
        <Toggle
          label="Rotating Moon Icon"
          checked={value.showRotatingMoon}
          onChange={(checked) => onChange({ showRotatingMoon: checked })}
          disabled={disabled}
        />
        <Toggle
          label="Enable Zoom"
          checked={value.enableZoom}
          onChange={(checked) => onChange({ enableZoom: checked })}
          disabled={disabled}
        />
      </div>
    </div>
  );
}
