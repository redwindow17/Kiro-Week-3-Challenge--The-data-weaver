import { motion } from 'framer-motion';
import type { ChangeEvent } from 'react';

interface AnimationControlsProps {
  isPlaying: boolean;
  currentIndex: number;
  totalFrames: number;
  speed: number;
  loop: boolean;
  onPlay: () => void;
  onPause: () => void;
  onReset: () => void;
  onIndexChange: (index: number) => void;
  onSpeedChange: (speed: number) => void;
  onLoopChange: (loop: boolean) => void;
}

export function AnimationControls({
  isPlaying,
  currentIndex,
  totalFrames,
  speed,
  loop,
  onPlay,
  onPause,
  onReset,
  onIndexChange,
  onSpeedChange,
  onLoopChange,
}: AnimationControlsProps) {
  const handleSliderChange = (e: ChangeEvent<HTMLInputElement>) => {
    onIndexChange(parseInt(e.target.value, 10));
  };

  const handleSpeedChange = (e: ChangeEvent<HTMLInputElement>) => {
    onSpeedChange(parseInt(e.target.value, 10));
  };

  const progress = totalFrames > 0 ? ((currentIndex + 1) / totalFrames) * 100 : 0;

  return (
    <div className="bg-lunar-light rounded-lg p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-300">Animation Controls</h3>
        <span className="text-xs text-gray-400">
          {currentIndex + 1} / {totalFrames}
        </span>
      </div>

      {/* Progress slider */}
      <div className="space-y-2">
        <div className="relative h-2 bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            className="absolute h-full bg-lunar-accent"
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            transition={{ duration: 0.1 }}
          />
        </div>
        <input
          type="range"
          min={0}
          max={Math.max(0, totalFrames - 1)}
          value={currentIndex}
          onChange={handleSliderChange}
          className="w-full h-2 bg-transparent appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-4
                     [&::-webkit-slider-thumb]:h-4
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:bg-lunar-accent
                     [&::-webkit-slider-thumb]:cursor-pointer
                     [&::-webkit-slider-thumb]:shadow-lg"
          aria-label="Animation progress"
        />
      </div>

      {/* Control buttons */}
      <div className="flex items-center justify-center gap-4">
        <motion.button
          onClick={onReset}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="p-2 rounded-full bg-gray-700 text-gray-300 hover:bg-gray-600
                     focus:outline-none focus:ring-2 focus:ring-lunar-accent"
          aria-label="Reset animation"
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </motion.button>

        <motion.button
          onClick={isPlaying ? onPause : onPlay}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="p-3 rounded-full bg-lunar-accent text-white hover:bg-blue-600
                     focus:outline-none focus:ring-2 focus:ring-lunar-accent focus:ring-offset-2
                     focus:ring-offset-lunar-dark"
          aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
        >
          {isPlaying ? (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M10 9v6m4-6v6m7-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) : (
            <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          )}
        </motion.button>

        <motion.button
          onClick={() => onLoopChange(!loop)}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className={`p-2 rounded-full focus:outline-none focus:ring-2 focus:ring-lunar-accent
                     ${loop ? 'bg-lunar-accent text-white' : 'bg-gray-700 text-gray-300 hover:bg-gray-600'}`}
          aria-label={loop ? 'Disable loop' : 'Enable loop'}
        >
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </motion.button>
      </div>

      {/* Speed control */}
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-gray-400">
          <span>Speed</span>
          <span>{speed}ms</span>
        </div>
        <input
          type="range"
          min={50}
          max={500}
          step={50}
          value={speed}
          onChange={handleSpeedChange}
          className="w-full h-2 bg-gray-700 rounded-full appearance-none cursor-pointer
                     [&::-webkit-slider-thumb]:appearance-none
                     [&::-webkit-slider-thumb]:w-3
                     [&::-webkit-slider-thumb]:h-3
                     [&::-webkit-slider-thumb]:rounded-full
                     [&::-webkit-slider-thumb]:bg-gray-400
                     [&::-webkit-slider-thumb]:cursor-pointer"
          aria-label="Animation speed"
        />
        <div className="flex justify-between text-xs text-gray-500">
          <span>Fast</span>
          <span>Slow</span>
        </div>
      </div>
    </div>
  );
}
