import { motion } from 'framer-motion';
import type { MoonPhaseName } from '@/types';

interface RotatingMoonIconProps {
  phase: MoonPhaseName | null;
  isAnimating?: boolean;
}

const phaseAngles: Record<MoonPhaseName, number> = {
  'New Moon': 0,
  'First Quarter': 90,
  'Full Moon': 180,
  'Last Quarter': 270,
};

export function RotatingMoonIcon({ phase, isAnimating }: RotatingMoonIconProps) {
  const angle = phase ? phaseAngles[phase] : 0;
  const illumination = phase === 'Full Moon' ? 1 : phase === 'New Moon' ? 0 : 0.5;

  return (
    <div className="flex flex-col items-center gap-2">
      <motion.div
        className="relative w-16 h-16"
        animate={{ rotate: angle }}
        transition={{ duration: 0.5, ease: 'easeInOut' }}
      >
        {/* Moon base */}
        <div className="absolute inset-0 rounded-full bg-gray-700 overflow-hidden">
          {/* Illuminated portion */}
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-lunar-moon to-yellow-200"
            initial={{ opacity: 0 }}
            animate={{ opacity: illumination }}
            transition={{ duration: 0.3 }}
          />
          
          {/* Shadow for phases */}
          {phase !== 'Full Moon' && phase !== 'New Moon' && (
            <div
              className={`absolute inset-0 bg-gray-800 ${
                phase === 'First Quarter' ? 'clip-path-left' : 'clip-path-right'
              }`}
              style={{
                clipPath: phase === 'First Quarter'
                  ? 'polygon(0 0, 50% 0, 50% 100%, 0 100%)'
                  : 'polygon(50% 0, 100% 0, 100% 100%, 50% 100%)',
              }}
            />
          )}
        </div>

        {/* Glow effect for full moon */}
        {phase === 'Full Moon' && (
          <motion.div
            className="absolute -inset-2 rounded-full bg-lunar-moon opacity-30 blur-md"
            animate={isAnimating ? {
              scale: [1, 1.2, 1],
              opacity: [0.3, 0.5, 0.3],
            } : {}}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />
        )}
      </motion.div>

      {/* Phase label */}
      <span className="text-sm text-gray-400">
        {phase || 'Unknown Phase'}
      </span>
    </div>
  );
}
