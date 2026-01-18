import { useState, useCallback, type FormEvent, type ChangeEvent } from 'react';
import { isValidTicker } from '@/services/stockService';

interface TickerSelectorProps {
  value: string;
  onChange: (ticker: string) => void;
  isLoading?: boolean;
  error?: string | null;
}

const POPULAR_TICKERS = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA', 'META', 'NVDA'];

export function TickerSelector({ value, onChange, isLoading, error }: TickerSelectorProps) {
  const [inputValue, setInputValue] = useState(value);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleInputChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value.toUpperCase();
    setInputValue(newValue);
    setValidationError(null);
  }, []);

  const handleSubmit = useCallback((e: FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim()) {
      setValidationError('Please enter a ticker symbol');
      return;
    }

    if (!isValidTicker(inputValue)) {
      setValidationError('Invalid ticker format (e.g., AAPL, MSFT)');
      return;
    }

    onChange(inputValue);
  }, [inputValue, onChange]);

  const handleQuickSelect = useCallback((ticker: string) => {
    setInputValue(ticker);
    setValidationError(null);
    onChange(ticker);
  }, [onChange]);

  return (
    <div className="space-y-3">
      <label className="block text-sm font-medium text-gray-300">
        Stock Ticker
      </label>
      
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          placeholder="Enter ticker..."
          disabled={isLoading}
          className="flex-1 px-3 py-2 bg-lunar-light border border-gray-600 rounded-lg 
                     text-white placeholder-gray-400 focus:outline-none focus:ring-2 
                     focus:ring-lunar-accent focus:border-transparent disabled:opacity-50"
          aria-label="Stock ticker symbol"
        />
        <button
          type="submit"
          disabled={isLoading}
          className="px-4 py-2 bg-lunar-accent text-white rounded-lg font-medium
                     hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-lunar-accent
                     disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {isLoading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
              Loading
            </span>
          ) : (
            'Load'
          )}
        </button>
      </form>

      {(validationError || error) && (
        <p className="text-sm text-red-400" role="alert">
          {validationError || error}
        </p>
      )}

      <div className="flex flex-wrap gap-2">
        {POPULAR_TICKERS.map(ticker => (
          <button
            key={ticker}
            onClick={() => handleQuickSelect(ticker)}
            disabled={isLoading}
            className={`px-3 py-1 text-sm rounded-full transition-colors
                       ${value === ticker 
                         ? 'bg-lunar-accent text-white' 
                         : 'bg-lunar-light text-gray-300 hover:bg-gray-600'}
                       disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            {ticker}
          </button>
        ))}
      </div>
    </div>
  );
}
