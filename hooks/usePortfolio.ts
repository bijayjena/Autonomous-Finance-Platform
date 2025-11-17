'use client';

import { useState, useEffect } from 'react';
import { PortfolioService } from '@/lib/database/portfolio-service';
import { Database } from '@/database.types';

type Portfolio = Database['public']['Tables']['portfolios']['Row'];
type Holding = Database['public']['Tables']['holdings']['Row'];
type Transaction = Database['public']['Tables']['transactions']['Row'];

export const usePortfolio = (userId: string | null) => {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [currentPortfolio, setCurrentPortfolio] = useState<Portfolio | null>(null);
  const [holdings, setHoldings] = useState<Holding[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const portfolioService = new PortfolioService();

  const fetchPortfolios = async () => {
    if (!userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await portfolioService.getPortfolios(userId);
      if (error) throw error;
      setPortfolios(data || []);
      
      // Set default portfolio if none selected
      if (!currentPortfolio && data && data.length > 0) {
        const defaultPortfolio = data.find(p => p.is_default) || data[0];
        setCurrentPortfolio(defaultPortfolio);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch portfolios');
    } finally {
      setLoading(false);
    }
  };

  const fetchHoldings = async (portfolioId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await portfolioService.getHoldings(portfolioId);
      if (error) throw error;
      setHoldings(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch holdings');
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactions = async (portfolioId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await portfolioService.getTransactions(portfolioId);
      if (error) throw error;
      setTransactions(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch transactions');
    } finally {
      setLoading(false);
    }
  };

  const createPortfolio = async (portfolioData: Database['public']['Tables']['portfolios']['Insert']) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await portfolioService.createPortfolio(portfolioData);
      if (error) throw error;
      await fetchPortfolios();
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create portfolio');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const addTransaction = async (transactionData: Database['public']['Tables']['transactions']['Insert']) => {
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await portfolioService.processTransaction(transactionData);
      if (error) throw error;
      await fetchHoldings(transactionData.portfolio_id);
      await fetchTransactions(transactionData.portfolio_id);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add transaction');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const selectPortfolio = async (portfolio: Portfolio) => {
    setCurrentPortfolio(portfolio);
    await fetchHoldings(portfolio.id);
    await fetchTransactions(portfolio.id);
  };

  useEffect(() => {
    if (userId) {
      fetchPortfolios();
    }
  }, [userId]);

  useEffect(() => {
    if (currentPortfolio) {
      fetchHoldings(currentPortfolio.id);
      fetchTransactions(currentPortfolio.id);
    }
  }, [currentPortfolio]);

  return {
    portfolios,
    currentPortfolio,
    holdings,
    transactions,
    loading,
    error,
    fetchPortfolios,
    createPortfolio,
    addTransaction,
    selectPortfolio,
    refetchHoldings: () => currentPortfolio && fetchHoldings(currentPortfolio.id),
    refetchTransactions: () => currentPortfolio && fetchTransactions(currentPortfolio.id),
  };
};
