'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface StockDataPoint {
  time: string;
  price: number;
  volume: number;
}

interface StockData {
  symbol: string;
  data: StockDataPoint[];
  lastUpdated: string;
  loading: boolean;
  error: string | null;
}

export const useStockData = (symbol: string) => {
  const [stockData, setStockData] = useState<StockData>({
    symbol,
    data: [],
    lastUpdated: '',
    loading: true,
    error: null,
  });

  const fetchStockData = async () => {
    try {
      setStockData(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await axios.get(`/api/stocks?symbol=${symbol}`);
      const data = response.data;

      // Transform Alpha Vantage data to our format
      const timeSeries = data['Time Series (5min)'];
      if (!timeSeries) {
        throw new Error('No time series data available');
      }

      const transformedData: StockDataPoint[] = Object.entries(timeSeries)
        .slice(0, 20) // Get last 20 data points
        .reverse()
        .map(([timestamp, values]: [string, any]) => ({
          time: new Date(timestamp).toLocaleTimeString('en-US', { 
            hour: '2-digit', 
            minute: '2-digit' 
          }),
          price: parseFloat(values['4. close']),
          volume: parseInt(values['5. volume']),
        }));

      setStockData({
        symbol,
        data: transformedData,
        lastUpdated: new Date().toISOString(),
        loading: false,
        error: null,
      });
    } catch (error) {
      console.error('Error fetching stock data:', error);
      setStockData(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch stock data',
      }));
    }
  };

  useEffect(() => {
    if (symbol) {
      fetchStockData();
      // Set up auto-refresh every 5 minutes
      const interval = setInterval(fetchStockData, 5 * 60 * 1000);
      return () => clearInterval(interval);
    }
  }, [symbol]);

  return {
    ...stockData,
    refetch: fetchStockData,
  };
};
