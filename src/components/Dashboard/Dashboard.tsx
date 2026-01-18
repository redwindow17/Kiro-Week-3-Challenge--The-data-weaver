import { useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useDashboard } from '@/hooks/useDashboard';
import { useAnimation } from '@/hooks/useAnimation';
import { fetchStockData } from '@/services/stockService';
import { fetchMoonPhases } from '@/services/moonService';
import { ChartDataModel } from '@/models/ChartDataModel';
import { StockChart } from '../Chart/StockChart';
import { AnimationControls } from '../Animation/AnimationControls';
import { RotatingMoonIcon } from '../Animation/RotatingMoonIcon';
import { ControlPanel } from './ControlPanel';
import { ErrorMessage } from './ErrorMessage';
import { ChartSkeleton } from './LoadingState';

export function Dashboard() {
  const {
    state,
    setTicker,
    setDateRange,
    setLoading,
    setStockData,
    setLunarData,
    setError,
    resetError,
    setDisplayOptions,
  } = useDashboard();

  const { ticker, dateRange, stockData, lunarData, isLoading, error, displayOptions } = state;

  // Create chart data model
  const chartModel = useMemo(() => {
    if (!stockData || !lunarData) return null;
    return new ChartDataModel(stockData.data, lunarData.phases);
  }, [stockData, lunarData]);

  const chartData = useMemo(() => {
    return chartModel?.mergeData() ?? [];
  }, [chartModel]);

  // Animation hook
  const animation = useAnimation({
    totalFrames: chartData.length,
    speed: state.animationState.speed,
    loop: state.animationState.loop,
  });

  // Current moon phase for rotating icon
  const currentMoonPhase = useMemo(() => {
    const currentPoint = chartData[animation.currentIndex];
    return currentPoint?.moonPhase ?? null;
  }, [chartData, animation.currentIndex]);

  // Fetch data
  const loadData = useCallback(async () => {
    setLoading(true);
    resetError();

    try {
      const [stock, lunar] = await Promise.all([
        fetchStockData(ticker, dateRange.startDate, dateRange.endDate),
        fetchMoonPhases(dateRange.startDate, dateRange.endDate),
      ]);

      setStockData(stock);
      setLunarData(lunar);
    } catch (err) {
      if (err && typeof err === 'object' && 'type' in err) {
        setError(err as Parameters<typeof setError>[0]);
      } else {
        setError({
          type: 'NETWORK_ERROR',
          message: (err as Error).message || 'Failed to load data',
          retryable: true,
          timestamp: Date.now(),
        } as Parameters<typeof setError>[0]);
      }
    }
  }, [ticker, dateRange, setLoading, setStockData, setLunarData, setError, resetError]);

  // Load data on mount and when ticker/dateRange changes
  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleTickerChange = useCallback((newTicker: string) => {
    setTicker(newTicker);
  }, [setTicker]);

  const handleDateRangeChange = useCallback((range: typeof dateRange) => {
    setDateRange(range);
  }, [setDateRange]);

  return (
    <div className="min-h-screen bg-lunar-dark">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-white">
            Lunar Stock Dashboard
          </h1>
          <p className="mt-2 text-gray-400">
            Explore correlations between stock prices and lunar phases
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Control Panel */}
          <div className="lg:col-span-1">
            <ControlPanel
              ticker={ticker}
              dateRange={dateRange}
              displayOptions={displayOptions}
              isLoading={isLoading}
              error={error?.message ?? null}
              onTickerChange={handleTickerChange}
              onDateRangeChange={handleDateRangeChange}
              onDisplayOptionsChange={setDisplayOptions}
            />
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3 space-y-6">
            {/* Error Message */}
            <AnimatePresence>
              {error && (
                <ErrorMessage
                  error={error}
                  onRetry={loadData}
                  onDismiss={resetError}
                />
              )}
            </AnimatePresence>

            {/* Chart */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
            >
              {isLoading ? (
                <ChartSkeleton />
              ) : (
                <StockChart
                  data={chartData}
                  displayOptions={displayOptions}
                />
              )}
            </motion.div>

            {/* Animation Controls */}
            {chartData.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  <AnimationControls
                    isPlaying={animation.isPlaying}
                    currentIndex={animation.currentIndex}
                    totalFrames={chartData.length}
                    speed={animation.speed}
                    loop={animation.loop}
                    onPlay={animation.play}
                    onPause={animation.pause}
                    onReset={animation.reset}
                    onIndexChange={animation.setIndex}
                    onSpeedChange={animation.setSpeed}
                    onLoopChange={animation.setLoop}
                  />
                </div>

                {displayOptions.showRotatingMoon && (
                  <div className="flex items-center justify-center">
                    <RotatingMoonIcon
                      phase={currentMoonPhase}
                      isAnimating={animation.isPlaying}
                    />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <footer className="mt-12 pt-8 border-t border-gray-800 text-center text-gray-500 text-sm">
          <p>Data provided by Yahoo Finance. Moon phase calculations based on astronomical algorithms.</p>
          <p className="mt-1">This dashboard is for educational purposes only.</p>
        </footer>
      </div>
    </div>
  );
}
