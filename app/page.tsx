'use client';

import { useState, useEffect } from 'react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { TrendingUp, TrendingDown, DollarSign, Briefcase, AlertTriangle, Activity, Shield, ChevronUp, ChevronDown, Eye, EyeOff, Plus } from 'lucide-react';
import { StockChart } from '@/components/StockChart';
import { NewsFeed } from '@/components/NewsFeed';
import { usePortfolio } from '@/hooks/usePortfolio';
import { useUserData } from '@/hooks/useUserData';
import { createClient } from '@/lib/supabase/client';

const FinancialDashboard = () => {
  const [showBalance, setShowBalance] = useState(true);
  const [user, setUser] = useState<any>(null);
  
  const { data: { user: authUser } } = createClient().auth;
  const { portfolios, currentPortfolio, holdings, transactions, loading, selectPortfolio, createPortfolio } = usePortfolio(authUser?.id || null);
  const { profile, preferences, initializeUserData } = useUserData(authUser?.id || null);

  useEffect(() => {
    setUser(authUser);
    
    // Initialize user data if user exists but no profile
    if (authUser && !profile) {
      initializeUserData(authUser.email);
    }
  }, [authUser, profile]);

  // Calculate portfolio metrics from real data
  const calculatePortfolioMetrics = () => {
    if (!currentPortfolio || holdings.length === 0) {
      return {
        totalValue: 0,
        dailyChange: 0,
        dailyChangePercent: 0,
        totalHoldings: 0
      };
    }

    const totalValue = holdings.reduce((sum, holding) => {
      return sum + (holding.shares * (holding.current_price || holding.average_cost));
    }, 0);

    // Calculate daily change (simplified - would need historical data for real calculation)
    const dailyChange = totalValue * 0.02; // Mock 2% daily change
    const dailyChangePercent = 2.0;

    return {
      totalValue,
      dailyChange,
      dailyChangePercent,
      totalHoldings: holdings.length
    };
  };

  const metrics = calculatePortfolioMetrics();

  // Generate portfolio performance data (mock for now)
  const portfolioData = [
    { name: 'Jan', value: metrics.totalValue * 0.85 },
    { name: 'Feb', value: metrics.totalValue * 0.88 },
    { name: 'Mar', value: metrics.totalValue * 0.86 },
    { name: 'Apr', value: metrics.totalValue * 0.91 },
    { name: 'May', value: metrics.totalValue * 0.95 },
    { name: 'Jun', value: metrics.totalValue },
  ];

  // Generate portfolio allocation from real holdings
  const portfolioAllocation = holdings.map((holding, index) => {
    const value = holding.shares * (holding.current_price || holding.average_cost);
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#6b7280', '#ef4444', '#06b6d4'];
    return {
      name: holding.symbol,
      value: Math.round((value / metrics.totalValue) * 100),
      color: colors[index % colors.length]
    };
  });

  const riskMetrics = {
    overallRisk: profile?.risk_tolerance || 'Medium',
    portfolioBeta: 1.15,
    sharpeRatio: 1.85,
    maxDrawdown: -12.5,
    volatility: 18.2,
    valueAtRisk: -metrics.totalValue * 0.07,
  };

  const handleCreatePortfolio = async () => {
    if (!user) return;
    
    const portfolioData = {
      user_id: user.id,
      name: 'My Portfolio',
      description: 'Default investment portfolio',
      is_default: true,
      total_value: 0
    };

    await createPortfolio(portfolioData);
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Financial Dashboard</h1>
          <p className="text-gray-600">Please sign in to access your portfolio</p>
        </div>
      </div>
    );
  }

  if (loading && portfolios.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Financial Dashboard</h1>
              <p className="text-gray-600 mt-1">AI-Powered Portfolio Management</p>
              {profile && (
                <p className="text-sm text-gray-500 mt-1">
                  Welcome back, {profile.first_name} {profile.last_name}
                </p>
              )}
            </div>
            <div className="text-right">
              <div className="flex items-center gap-2 justify-end">
                <span className="text-sm text-gray-600">Total Portfolio Value</span>
                <button
                  onClick={() => setShowBalance(!showBalance)}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  {showBalance ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
              <div className="text-2xl font-bold text-gray-900">
                {showBalance ? `$${metrics.totalValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '••••••'}
              </div>
              <div className={`flex items-center gap-1 ${metrics.dailyChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {metrics.dailyChange >= 0 ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span className="font-medium">
                  {metrics.dailyChange >= 0 ? '+' : ''}${metrics.dailyChange.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ({metrics.dailyChangePercent}%)
                </span>
                <span className="text-gray-500 text-sm">Today</span>
              </div>
            </div>
          </div>
        </div>

        {/* Portfolio Selector */}
        {portfolios.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-4 mb-6">
            <div className="flex items-center gap-4">
              <span className="text-sm font-medium text-gray-700">Portfolio:</span>
              <div className="flex gap-2">
                {portfolios.map((portfolio) => (
                  <button
                    key={portfolio.id}
                    onClick={() => selectPortfolio(portfolio)}
                    className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
                      currentPortfolio?.id === portfolio.id
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {portfolio.name}
                  </button>
                ))}
              </div>
              <button
                onClick={handleCreatePortfolio}
                className="ml-auto p-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* No Portfolio State */}
        {portfolios.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-8 mb-6 text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-2">No Portfolio Yet</h2>
            <p className="text-gray-600 mb-4">Create your first portfolio to start tracking your investments</p>
            <button
              onClick={handleCreatePortfolio}
              className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
              Create Portfolio
            </button>
          </div>
        )}

        {currentPortfolio && (
          <>
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Day Gain/Loss</p>
                    <p className={`text-xl font-bold ${metrics.dailyChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {metrics.dailyChange >= 0 ? '+' : ''}${metrics.dailyChange.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                  </div>
                  <DollarSign className="w-8 h-8 text-blue-500" />
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Total Holdings</p>
                    <p className="text-xl font-bold text-gray-900">{metrics.totalHoldings}</p>
                  </div>
                  <Briefcase className="w-8 h-8 text-green-500" />
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Risk Level</p>
                    <p className="text-xl font-bold text-yellow-600">{riskMetrics.overallRisk}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-yellow-500" />
                </div>
              </div>
              <div className="bg-white rounded-xl shadow-sm p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm">Sharpe Ratio</p>
                    <p className="text-xl font-bold text-gray-900">{riskMetrics.sharpeRatio}</p>
                  </div>
                  <Activity className="w-8 h-8 text-purple-500" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Portfolio Performance Chart */}
              <div className="lg:col-span-2 bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Portfolio Performance</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={portfolioData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip formatter={(value) => `$${value.toLocaleString()}`} />
                    <Area type="monotone" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              {/* Portfolio Allocation */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Asset Allocation</h2>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={portfolioAllocation}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {portfolioAllocation.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              {/* Real-time Stock Chart */}
              <StockChart symbol={holdings[0]?.symbol || 'AAPL'} title={`${holdings[0]?.symbol || 'AAPL'} - Real-time`} />

              {/* Additional Stock Chart */}
              <StockChart symbol={holdings[1]?.symbol || 'MSFT'} title={`${holdings[1]?.symbol || 'MSFT'} - Real-time`} />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
              {/* Risk Analysis */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Risk Analysis</h2>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Portfolio Beta</span>
                    <span className="font-medium">{riskMetrics.portfolioBeta}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Volatility</span>
                    <span className="font-medium">{riskMetrics.volatility}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Max Drawdown</span>
                    <span className="font-medium text-red-600">{riskMetrics.maxDrawdown}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Value at Risk (95%)</span>
                    <span className="font-medium text-red-600">${Math.abs(riskMetrics.valueAtRisk).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="mt-4 p-3 bg-yellow-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <Shield className="w-5 h-5 text-yellow-600" />
                      <span className="text-sm font-medium text-yellow-800">Risk Recommendation</span>
                    </div>
                    <p className="text-sm text-yellow-700 mt-1">
                      Consider diversifying into bonds to reduce portfolio volatility
                    </p>
                  </div>
                </div>
              </div>

              {/* Holdings */}
              <div className="bg-white rounded-xl shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Current Holdings</h2>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-2 text-sm font-medium text-gray-600">Symbol</th>
                        <th className="text-left py-2 text-sm font-medium text-gray-600">Shares</th>
                        <th className="text-right py-2 text-sm font-medium text-gray-600">Avg Cost</th>
                        <th className="text-right py-2 text-sm font-medium text-gray-600">Current Price</th>
                        <th className="text-right py-2 text-sm font-medium text-gray-600">Change</th>
                      </tr>
                    </thead>
                    <tbody>
                      {holdings.map((holding) => {
                        const currentValue = holding.shares * (holding.current_price || holding.average_cost);
                        const costBasis = holding.shares * holding.average_cost;
                        const change = currentValue - costBasis;
                        const changePercent = costBasis > 0 ? (change / costBasis) * 100 : 0;

                        return (
                          <tr key={holding.id} className="border-b">
                            <td className="py-3">
                              <div>
                                <div className="font-medium">{holding.symbol}</div>
                                <div className="text-sm text-gray-600">{holding.company_name}</div>
                              </div>
                            </td>
                            <td className="py-3">{holding.shares}</td>
                            <td className="py-3 text-right">${holding.average_cost.toFixed(2)}</td>
                            <td className="py-3 text-right">${(holding.current_price || holding.average_cost).toFixed(2)}</td>
                            <td className="py-3 text-right">
                              <div className={`flex items-center justify-end gap-1 ${change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {change >= 0 ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                <span>{changePercent.toFixed(2)}%</span>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Real-time News Feed with Sentiment Analysis */}
        <div className="mt-6">
          <NewsFeed category="business" maxItems={8} />
        </div>
      </div>
    </div>
  );
};

export default function Home() {
  return <FinancialDashboard />;
}
