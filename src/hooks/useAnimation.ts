import { useState, useCallback, useEffect, useRef } from 'react';

interface UseAnimationOptions {
  totalFrames: number;
  speed?: number;
  loop?: boolean;
  onFrameChange?: (index: number) => void;
}

interface UseAnimationReturn {
  currentIndex: number;
  isPlaying: boolean;
  play: () => void;
  pause: () => void;
  reset: () => void;
  setIndex: (index: number) => void;
  setSpeed: (speed: number) => void;
  setLoop: (loop: boolean) => void;
  speed: number;
  loop: boolean;
}

/**
 * Hook for managing animation state with play, pause, reset functionality
 * Ensures index bounds are always respected (Property 7)
 */
export function useAnimation({
  totalFrames,
  speed: initialSpeed = 100,
  loop: initialLoop = true,
  onFrameChange,
}: UseAnimationOptions): UseAnimationReturn {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeedState] = useState(initialSpeed);
  const [loop, setLoopState] = useState(initialLoop);
  
  const intervalRef = useRef<number | null>(null);
  const onFrameChangeRef = useRef(onFrameChange);

  // Keep callback ref updated
  useEffect(() => {
    onFrameChangeRef.current = onFrameChange;
  }, [onFrameChange]);

  // Clamp index to valid bounds
  const clampIndex = useCallback((index: number): number => {
    if (totalFrames <= 0) return 0;
    return Math.max(0, Math.min(index, totalFrames - 1));
  }, [totalFrames]);

  // Reset index if totalFrames changes and current index is out of bounds
  useEffect(() => {
    if (currentIndex >= totalFrames && totalFrames > 0) {
      setCurrentIndex(totalFrames - 1);
    }
  }, [totalFrames, currentIndex]);

  // Animation loop
  useEffect(() => {
    if (!isPlaying || totalFrames <= 0) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }

    intervalRef.current = window.setInterval(() => {
      setCurrentIndex(prev => {
        const next = prev + 1;
        
        if (next >= totalFrames) {
          if (loop) {
            return 0; // Loop back to beginning
          } else {
            setIsPlaying(false); // Stop at end
            return prev;
          }
        }
        
        return next;
      });
    }, speed);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isPlaying, speed, totalFrames, loop]);

  // Notify on frame change
  useEffect(() => {
    onFrameChangeRef.current?.(currentIndex);
  }, [currentIndex]);

  const play = useCallback(() => {
    if (totalFrames > 0) {
      setIsPlaying(true);
    }
  }, [totalFrames]);

  const pause = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const reset = useCallback(() => {
    setIsPlaying(false);
    setCurrentIndex(0);
  }, []);

  const setIndex = useCallback((index: number) => {
    setCurrentIndex(clampIndex(index));
  }, [clampIndex]);

  const setSpeed = useCallback((newSpeed: number) => {
    setSpeedState(Math.max(10, newSpeed)); // Minimum 10ms
  }, []);

  const setLoop = useCallback((newLoop: boolean) => {
    setLoopState(newLoop);
  }, []);

  return {
    currentIndex,
    isPlaying,
    play,
    pause,
    reset,
    setIndex,
    setSpeed,
    setLoop,
    speed,
    loop,
  };
}
