'use client';

import { useState, useEffect } from 'react';
import axios from 'axios';

interface NewsArticle {
  id: string;
  title: string;
  description: string;
  source: string;
  author: string;
  publishedAt: string;
  url: string;
  urlToImage: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  sentimentScore: number;
  impact: 'high' | 'medium' | 'low';
  keywords: string[];
}

interface NewsData {
  articles: NewsArticle[];
  totalResults: number;
  lastUpdated: string;
  loading: boolean;
  error: string | null;
}

export const useNewsData = (category: string = 'business') => {
  const [newsData, setNewsData] = useState<NewsData>({
    articles: [],
    totalResults: 0,
    lastUpdated: '',
    loading: true,
    error: null,
  });

  const fetchNewsData = async () => {
    try {
      setNewsData(prev => ({ ...prev, loading: true, error: null }));
      
      const response = await axios.get(`/api/news?category=${category}`);
      const data = response.data;

      setNewsData({
        articles: data.articles || [],
        totalResults: data.totalResults || 0,
        lastUpdated: data.lastUpdated || new Date().toISOString(),
        loading: false,
        error: null,
      });
    } catch (error) {
      console.error('Error fetching news data:', error);
      setNewsData(prev => ({
        ...prev,
        loading: false,
        error: error instanceof Error ? error.message : 'Failed to fetch news data',
      }));
    }
  };

  useEffect(() => {
    fetchNewsData();
    // Set up auto-refresh every 10 minutes
    const interval = setInterval(fetchNewsData, 10 * 60 * 1000);
    return () => clearInterval(interval);
  }, [category]);

  return {
    ...newsData,
    refetch: fetchNewsData,
  };
};
