'use client';

import { useState, useEffect } from 'react';
import { UserService } from '@/lib/database/user-service';
import { Database } from '@/database.types';

type UserProfile = Database['public']['Tables']['user_profiles']['Row'];
type UserPreferences = Database['public']['Tables']['user_preferences']['Row'];
type Watchlist = Database['public']['Tables']['watchlist']['Row'];
type PriceAlert = Database['public']['Tables']['price_alerts']['Row'];

export const useUserData = (userId: string | null) => {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [watchlist, setWatchlist] = useState<Watchlist[]>([]);
  const [priceAlerts, setPriceAlerts] = useState<PriceAlert[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const userService = new UserService();

  const fetchProfile = async () => {
    if (!userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await userService.getUserProfile(userId);
      if (error && error.code !== 'PGRST116') {
        throw error;
      }
      setProfile(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchPreferences = async () => {
    if (!userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await userService.getUserPreferences(userId);
      if (error && error.code !== 'PGRST116') {
        throw error;
      }
      setPreferences(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch preferences');
    } finally {
      setLoading(false);
    }
  };

  const fetchWatchlist = async () => {
    if (!userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await userService.getWatchlist(userId);
      if (error) throw error;
      setWatchlist(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch watchlist');
    } finally {
      setLoading(false);
    }
  };

  const fetchPriceAlerts = async () => {
    if (!userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await userService.getPriceAlerts(userId);
      if (error) throw error;
      setPriceAlerts(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch price alerts');
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (updates: Database['public']['Tables']['user_profiles']['Update']) => {
    if (!userId) return null;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await userService.updateUserProfile(userId, updates);
      if (error) throw error;
      setProfile(data);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update profile');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const updatePreferences = async (updates: Database['public']['Tables']['user_preferences']['Update']) => {
    if (!userId) return null;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await userService.updateUserPreferences(userId, updates);
      if (error) throw error;
      setPreferences(data);
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update preferences');
      return null;
    }
  };

  const addToWatchlist = async (item: Database['public']['Tables']['watchlist']['Insert']) => {
    if (!userId) return null;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await userService.addToWatchlist(item);
      if (error) throw error;
      await fetchWatchlist();
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add to watchlist');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const removeFromWatchlist = async (watchlistId: string) => {
    setLoading(true);
    setError(null);
    
    try {
      const { error } = await userService.removeFromWatchlist(watchlistId);
      if (error) throw error;
      await fetchWatchlist();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to remove from watchlist');
    } finally {
      setLoading(false);
    }
  };

  const createPriceAlert = async (alert: Database['public']['Tables']['price_alerts']['Insert']) => {
    if (!userId) return null;
    
    setLoading(true);
    setError(null);
    
    try {
      const { data, error } = await userService.createPriceAlert(alert);
      if (error) throw error;
      await fetchPriceAlerts();
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create price alert');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const initializeUserData = async (email?: string) => {
    if (!userId) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const { error } = await userService.initializeUserData(userId, email);
      if (error) throw error;
      
      // Refetch all data
      await Promise.all([
        fetchProfile(),
        fetchPreferences(),
        fetchWatchlist(),
        fetchPriceAlerts()
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to initialize user data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchProfile();
      fetchPreferences();
      fetchWatchlist();
      fetchPriceAlerts();
    }
  }, [userId]);

  return {
    profile,
    preferences,
    watchlist,
    priceAlerts,
    loading,
    error,
    updateProfile,
    updatePreferences,
    addToWatchlist,
    removeFromWatchlist,
    createPriceAlert,
    initializeUserData,
    refetch: () => {
      if (userId) {
        fetchProfile();
        fetchPreferences();
        fetchWatchlist();
        fetchPriceAlerts();
      }
    }
  };
};
