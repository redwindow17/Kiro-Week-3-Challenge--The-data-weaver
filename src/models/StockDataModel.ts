import type { StockDataPoint, DateRange } from '@/types';
import { compareDates, isDateInRange } from '@/utils/dateUtils';

export class StockDataModel {
  private data: StockDataPoint[];

  constructor(data: StockDataPoint[]) {
    this.data = this.sortByDate([...data]);
  }

  /**
   * Sorts data by date in ascending order
   */
  private sortByDate(data: StockDataPoint[]): StockDataPoint[] {
    return data.sort((a, b) => compareDates(a.date, b.date));
  }

  /**
   * Gets all data points
   */
  getData(): StockDataPoint[] {
    return [...this.data];
  }

  /**
   * Gets data points within a date range
   */
  getDataInRange(range: DateRange): StockDataPoint[] {
    return this.data.filter(point => isDateInRange(point.date, range));
  }

  /**
   * Gets the highest price point
   */
  getHighestPrice(): { date: string; price: number } | null {
    if (this.data.length === 0) return null;

    let highest = this.data[0];
    for (const point of this.data) {
      if (highest && point.high > highest.high) {
        highest = point;
      }
    }

    return highest ? { date: highest.date, price: highest.high } : null;
  }

  /**
   * Gets the lowest price point
   */
  getLowestPrice(): { date: string; price: number } | null {
    if (this.data.length === 0) return null;

    let lowest = this.data[0];
    for (const point of this.data) {
      if (lowest && point.low < lowest.low) {
        lowest = point;
      }
    }

    return lowest ? { date: lowest.date, price: lowest.low } : null;
  }

  /**
   * Gets the average volume
   */
  getAverageVolume(): number {
    if (this.data.length === 0) return 0;

    const total = this.data.reduce((sum, point) => sum + point.volume, 0);
    return total / this.data.length;
  }

  /**
   * Gets the number of data points
   */
  get length(): number {
    return this.data.length;
  }

  /**
   * Gets a data point by index
   */
  getByIndex(index: number): StockDataPoint | undefined {
    return this.data[index];
  }

  /**
   * Gets a data point by date
   */
  getByDate(date: string): StockDataPoint | undefined {
    return this.data.find(point => point.date === date);
  }
}
