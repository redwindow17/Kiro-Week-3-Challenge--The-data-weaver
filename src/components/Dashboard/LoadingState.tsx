import { motion } from 'framer-motion';

interface LoadingStateProps {
  message?: string;
}

export function LoadingState({ message = 'Loading data...' }: LoadingStateProps) {
  return (
    <div className="flex flex-col items-center justify-center h-96 bg-lunar-light rounded-lg">
      <motion.div
        className="w-12 h-12 border-4 border-lunar-accent border-t-transparent rounded-full"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
      />
      <p className="mt-4 text-gray-400">{message}</p>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="h-96 bg-lunar-light rounded-lg p-4 animate-pulse">
      <div className="h-full flex flex-col">
        {/* Y-axis skeleton */}
        <div className="flex-1 flex">
          <div className="w-12 flex flex-col justify-between py-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-3 w-8 bg-gray-700 rounded" />
            ))}
          </div>
          
          {/* Chart area skeleton */}
          <div className="flex-1 relative">
            <div className="absolute inset-4 bg-gray-700/50 rounded" />
            {/* Fake line */}
            <svg className="absolute inset-4" viewBox="0 0 100 100" preserveAspectRatio="none">
              <path
                d="M0,80 Q25,60 50,70 T100,40"
                fill="none"
                stroke="#374151"
                strokeWidth="2"
              />
            </svg>
          </div>
        </div>
        
        {/* X-axis skeleton */}
        <div className="h-8 flex justify-between px-16 pt-2">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-3 w-12 bg-gray-700 rounded" />
          ))}
        </div>
      </div>
    </div>
  );
}
