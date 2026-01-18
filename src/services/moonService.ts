import type { LunarData, MoonPhaseData, MoonPhaseName } from '@/types';
import { CacheService, cacheService } from './cacheService';

/**
 * Calculates moon phase for a given date using astronomical algorithm
 * This is a fallback when API is unavailable
 */
export function calculateMoonPhase(date: Date): MoonPhaseName | null {
  // Known new moon date: January 6, 2000
  const knownNewMoon = new Date(2000, 0, 6, 18, 14, 0);
  const lunarCycle = 29.53058867; // days
  
  const daysSinceKnown = (date.getTime() - knownNewMoon.getTime()) / (1000 * 60 * 60 * 24);
  const currentCycleDay = ((daysSinceKnown % lunarCycle) + lunarCycle) % lunarCycle;
  
  // Determine phase based on cycle day (with 1-day tolerance)
  if (currentCycleDay < 1 || currentCycleDay > 28.5) {
    return 'New Moon';
  } else if (currentCycleDay >= 6.5 && currentCycleDay <= 8.5) {
    return 'First Quarter';
  } else if (currentCycleDay >= 13.75 && currentCycleDay <= 15.75) {
    return 'Full Moon';
  } else if (currentCycleDay >= 21 && currentCycleDay <= 23) {
    return 'Last Quarter';
  }
  
  return null; // Between major phases
}

/**
 * Calculates illumination percentage based on cycle day
 */
function calculateIllumination(date: Date): number {
  const knownNewMoon = new Date(2000, 0, 6, 18, 14, 0);
  const lunarCycle = 29.53058867;
  
  const daysSinceKnown = (date.getTime() - knownNewMoon.getTime()) / (1000 * 60 * 60 * 24);
  const currentCycleDay = ((daysSinceKnown % lunarCycle) + lunarCycle) % lunarCycle;
  
  // Illumination follows a cosine curve
  return (1 - Math.cos((currentCycleDay / lunarCycle) * 2 * Math.PI)) / 2;
}

/**
 * Gets the moon phase for a specific date
 */
export function getMoonPhaseForDate(dateStr: string): MoonPhaseName | null {
  const date = new Date(dateStr);
  return calculateMoonPhase(date);
}

/**
 * Fetches moon phases for a date range
 */
export async function fetchMoonPhases(
  startDate: string,
  endDate: string
): Promise<LunarData> {
  // Check cache first
  const cacheKey = CacheService.lunarKey(startDate, endDate);
  const cached = cacheService.get<LunarData>(cacheKey);
  if (cached) {
    return cached;
  }

  // Generate phases using calculation (more reliable than external API)
  const phases = generateMoonPhases(startDate, endDate);
  
  const lunarData: LunarData = {
    startDate,
    endDate,
    phases,
    fetchedAt: Date.now(),
  };

  // Cache the result
  cacheService.set(cacheKey, lunarData);

  return lunarData;
}

/**
 * Generates moon phase data for a date range using astronomical calculations
 */
function generateMoonPhases(startDate: string, endDate: string): MoonPhaseData[] {
  const phases: MoonPhaseData[] = [];
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  const current = new Date(start);
  
  while (current <= end) {
    const phase = calculateMoonPhase(current);
    
    if (phase) {
      const dateStr = current.toISOString().split('T')[0] ?? '';
      const illumination = calculateIllumination(current);
      
      // Avoid duplicate phases on consecutive days
      const lastPhase = phases[phases.length - 1];
      if (!lastPhase || lastPhase.phase !== phase) {
        phases.push({
          date: dateStr,
          phase,
          illumination: Math.round(illumination * 100) / 100,
        });
      }
    }
    
    current.setDate(current.getDate() + 1);
  }
  
  return phases;
}


