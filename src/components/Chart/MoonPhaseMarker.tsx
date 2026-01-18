import type { MoonPhaseName } from '@/types';

interface MoonPhaseMarkerProps {
  phase: MoonPhaseName | null;
}

export function MoonPhaseMarker({ phase }: MoonPhaseMarkerProps) {
  if (!phase) return null;

  const getMarkerStyle = () => {
    switch (phase) {
      case 'Full Moon':
        return {
          fill: '#fbbf24',
          stroke: '#fbbf24',
          className: 'animate-pulse-glow',
          size: 12,
        };
      case 'New Moon':
        return {
          fill: '#1f2937',
          stroke: '#6b7280',
          className: '',
          size: 12,
        };
      case 'First Quarter':
      case 'Last Quarter':
        return {
          fill: '#9ca3af',
          stroke: '#9ca3af',
          className: '',
          size: 8,
        };
      default:
        return null;
    }
  };

  const style = getMarkerStyle();
  if (!style) return null;

  return (
    <g>
      <circle
        cx={0}
        cy={-20}
        r={style.size}
        fill={style.fill}
        stroke={style.stroke}
        strokeWidth={2}
        className={style.className}
      />
      {phase === 'Full Moon' && (
        <circle
          cx={0}
          cy={-20}
          r={style.size + 4}
          fill="none"
          stroke={style.stroke}
          strokeWidth={1}
          opacity={0.5}
        />
      )}
    </g>
  );
}
