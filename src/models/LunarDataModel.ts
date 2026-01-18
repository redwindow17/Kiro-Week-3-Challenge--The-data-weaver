import type { MoonPhaseData, MoonPhaseName } from '@/types';
import { compareDates } from '@/utils/dateUtils';

export class LunarDataModel {
  private phases: MoonPhaseData[];

  constructor(phases: MoonPhaseData[]) {
    this.phases = this.sortByDate([...phases]);
  }

  /**
   * Sorts phases by date in ascending order
   */
  private sortByDate(phases: MoonPhaseData[]): MoonPhaseData[] {
    return phases.sort((a, b) => compareDates(a.date, b.date));
  }

  /**
   * Gets all phases
   */
  getPhases(): MoonPhaseData[] {
    return [...this.phases];
  }

  /**
   * Gets the moon phase for a specific date
   * Returns the phase if the date matches exactly, or null
   */
  getPhaseForDate(date: string): MoonPhaseName | null {
    const phase = this.phases.find(p => p.date === date);
    return phase?.phase ?? null;
  }

  /**
   * Gets the nearest moon phase for a date (within 1 day tolerance)
   */
  getNearestPhaseForDate(date: string): MoonPhaseData | null {
    const targetDate = new Date(date).getTime();
    const oneDayMs = 24 * 60 * 60 * 1000;

    for (const phase of this.phases) {
      const phaseDate = new Date(phase.date).getTime();
      if (Math.abs(phaseDate - targetDate) <= oneDayMs) {
        return phase;
      }
    }

    return null;
  }

  /**
   * Gets all Full Moon dates
   */
  getFullMoonDates(): string[] {
    return this.phases
      .filter(p => p.phase === 'Full Moon')
      .map(p => p.date);
  }

  /**
   * Gets all New Moon dates
   */
  getNewMoonDates(): string[] {
    return this.phases
      .filter(p => p.phase === 'New Moon')
      .map(p => p.date);
  }

  /**
   * Gets all key dates (all phases)
   */
  getAllKeyDates(): MoonPhaseData[] {
    return [...this.phases];
  }

  /**
   * Gets phases by type
   */
  getPhasesByType(phaseType: MoonPhaseName): MoonPhaseData[] {
    return this.phases.filter(p => p.phase === phaseType);
  }

  /**
   * Gets the number of phases
   */
  get length(): number {
    return this.phases.length;
  }
}
