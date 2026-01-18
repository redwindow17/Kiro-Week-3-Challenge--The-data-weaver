import type { StockData, LunarData } from '@/types';

/**
 * Serializes StockData to JSON string
 */
export function serializeStockData(data: StockData): string {
  return JSON.stringify(data);
}

/**
 * Deserializes JSON string to StockData
 * @throws Error if parsing fails or data structure is invalid
 */
export function deserializeStockData(json: string): StockData {
  const parsed = JSON.parse(json);
  
  if (!isValidStockData(parsed)) {
    throw new Error('Invalid StockData structure');
  }
  
  return parsed;
}

/**
 * Serializes LunarData to JSON string
 */
export function serializeLunarData(data: LunarData): string {
  return JSON.stringify(data);
}

/**
 * Deserializes JSON string to LunarData
 * @throws Error if parsing fails or data structure is invalid
 */
export function deserializeLunarData(json: string): LunarData {
  const parsed = JSON.parse(json);
  
  if (!isValidLunarData(parsed)) {
    throw new Error('Invalid LunarData structure');
  }
  
  return parsed;
}

/**
 * Type guard for StockData validation
 */
function isValidStockData(data: unknown): data is StockData {
  if (typeof data !== 'object' || data === null) return false;
  
  const obj = data as Record<string, unknown>;
  
  if (typeof obj.ticker !== 'string') return false;
  if (typeof obj.fetchedAt !== 'number') return false;
  if (!Array.isArray(obj.data)) return false;
  
  return obj.data.every(point => isValidStockDataPoint(point));
}

/**
 * Type guard for StockDataPoint validation
 */
function isValidStockDataPoint(point: unknown): boolean {
  if (typeof point !== 'object' || point === null) return false;
  
  const obj = point as Record<string, unknown>;
  
  return (
    typeof obj.date === 'string' &&
    typeof obj.open === 'number' &&
    typeof obj.high === 'number' &&
    typeof obj.low === 'number' &&
    typeof obj.close === 'number' &&
    typeof obj.volume === 'number'
  );
}

/**
 * Type guard for LunarData validation
 */
function isValidLunarData(data: unknown): data is LunarData {
  if (typeof data !== 'object' || data === null) return false;
  
  const obj = data as Record<string, unknown>;
  
  if (typeof obj.startDate !== 'string') return false;
  if (typeof obj.endDate !== 'string') return false;
  if (typeof obj.fetchedAt !== 'number') return false;
  if (!Array.isArray(obj.phases)) return false;
  
  return obj.phases.every(phase => isValidMoonPhaseData(phase));
}

/**
 * Type guard for MoonPhaseData validation
 */
function isValidMoonPhaseData(phase: unknown): boolean {
  if (typeof phase !== 'object' || phase === null) return false;
  
  const obj = phase as Record<string, unknown>;
  const validPhases = ['New Moon', 'First Quarter', 'Full Moon', 'Last Quarter'];
  
  return (
    typeof obj.date === 'string' &&
    typeof obj.phase === 'string' &&
    validPhases.includes(obj.phase) &&
    typeof obj.illumination === 'number' &&
    obj.illumination >= 0 &&
    obj.illumination <= 1
  );
}
