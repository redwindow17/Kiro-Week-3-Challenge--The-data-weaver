import type { ChartDataPoint, StockDataPoint, MoonPhaseData } from '@/types';
import { StockDataModel } from './StockDataModel';
import { LunarDataModel } from './LunarDataModel';

export class ChartDataModel {
  private stockModel: StockDataModel;
  private lunarModel: LunarDataModel;

  constructor(stockData: StockDataPoint[], lunarPhases: MoonPhaseData[]) {
    this.stockModel = new StockDataModel(stockData);
    this.lunarModel = new LunarDataModel(lunarPhases);
  }

  /**
   * Merges stock data with lunar phase data
   * Each stock data point gets moon phase info if available
   */
  mergeData(): ChartDataPoint[] {
    const stockData = this.stockModel.getData();
    
    return stockData.map(point => {
      const nearestPhase = this.lunarModel.getNearestPhaseForDate(point.date);
      const moonPhase = nearestPhase?.phase ?? null;
      
      return {
        date: point.date,
        open: point.open,
        high: point.high,
        low: point.low,
        close: point.close,
        volume: point.volume,
        moonPhase,
        isFullMoon: moonPhase === 'Full Moon',
        isNewMoon: moonPhase === 'New Moon',
      };
    });
  }

  /**
   * Gets merged data for animation at a specific frame index
   * Returns data up to and including the frame index
   */
  getDataForAnimation(frameIndex: number): ChartDataPoint[] {
    const allData = this.mergeData();
    return allData.slice(0, frameIndex + 1);
  }

  /**
   * Gets the total number of data points
   */
  get length(): number {
    return this.stockModel.length;
  }

  /**
   * Gets the underlying stock model
   */
  getStockModel(): StockDataModel {
    return this.stockModel;
  }

  /**
   * Gets the underlying lunar model
   */
  getLunarModel(): LunarDataModel {
    return this.lunarModel;
  }
}
