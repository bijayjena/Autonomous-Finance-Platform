'use client';

import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ComposedChart } from 'recharts';
import { useStockData } from '@/hooks/useStockData';
import { RefreshCw, TrendingUp, TrendingDown } from 'lucide-react';

interface StockChartProps {
  symbol: string;
  title?: string;
}

export const StockChart: React.FC<StockChartProps> = ({ symbol, title = 'Stock Price & Volume' }) => {
  const { data, loading, error, lastUpdated, refetch } = useStockData(symbol);

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
        <div className="flex items-center justify-center h-64">
          <RefreshCw className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
        <div className="flex flex-col items-center justify-center h-64">
          <p className="text-red-600 mb-2">Error loading data</p>
          <p className="text-sm text-gray-600 mb-4">{error}</p>
          <button
            onClick={refetch}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-4">{title}</h2>
        <div className="flex items-center justify-center h-64">
          <p className="text-gray-600">No data available for {symbol}</p>
        </div>
      </div>
    );
  }

  const currentPrice = data[data.length - 1]?.price || 0;
  const previousPrice = data[data.length - 2]?.price || currentPrice;
  const priceChange = currentPrice - previousPrice;
  const priceChangePercent = previousPrice > 0 ? (priceChange / previousPrice) * 100 : 0;

  return (
    <div className="bg-white rounded-xl shadow-sm p-6">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
          <div className="flex items-center gap-4 mt-2">
            <div>
              <span className="text-2xl font-bold text-gray-900">${currentPrice.toFixed(2)}</span>
              <div className={`flex items-center gap-1 ${priceChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {priceChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span className="font-medium">
                  {priceChange >= 0 ? '+' : ''}{priceChange.toFixed(2)} ({priceChangePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
            <div className="text-sm text-gray-500">
              <div>{symbol}</div>
              <div>Last updated: {new Date(lastUpdated).toLocaleTimeString()}</div>
            </div>
          </div>
        </div>
        <button
          onClick={refetch}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          disabled={loading}
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      
      <ResponsiveContainer width="100%" height={300}>
        <ComposedChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis 
            dataKey="time" 
            angle={-45}
            textAnchor="end"
            height={60}
          />
          <YAxis yAxisId="left" orientation="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip 
            formatter={(value: any, name: string) => {
              if (name === 'price') return [`$${value.toFixed(2)}`, 'Price'];
              if (name === 'volume') return [value.toLocaleString(), 'Volume'];
              return [value, name];
            }}
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="price"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={false}
          />
          <Bar
            yAxisId="right"
            dataKey="volume"
            fill="#10b981"
            fillOpacity={0.3}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};
