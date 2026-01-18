import { motion } from 'framer-motion';
import type { AppError } from '@/types';

interface ErrorMessageProps {
  error: AppError;
  onRetry?: () => void;
  onDismiss?: () => void;
}

export function ErrorMessage({ error, onRetry, onDismiss }: ErrorMessageProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="bg-red-900/50 border border-red-700 rounded-lg p-4"
    >
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        
        <div className="flex-1">
          <h3 className="text-sm font-medium text-red-300">
            {getErrorTitle(error.type)}
          </h3>
          <p className="mt-1 text-sm text-red-200">
            {error.message}
          </p>
          
          <div className="mt-3 flex gap-2">
            {error.retryable && onRetry && (
              <button
                onClick={onRetry}
                className="px-3 py-1 text-sm font-medium text-white bg-red-700 rounded
                           hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
              >
                Retry
              </button>
            )}
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="px-3 py-1 text-sm font-medium text-red-300 hover:text-red-200
                           focus:outline-none"
              >
                Dismiss
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function getErrorTitle(type: string): string {
  switch (type) {
    case 'NETWORK_ERROR':
      return 'Network Error';
    case 'INVALID_TICKER':
      return 'Invalid Ticker';
    case 'NO_DATA':
      return 'No Data Available';
    case 'PARSE_ERROR':
      return 'Data Error';
    case 'CACHE_ERROR':
      return 'Cache Error';
    default:
      return 'Error';
  }
}
