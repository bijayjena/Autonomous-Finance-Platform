import { createClient } from '@/lib/supabase/server';
import { Database } from '@/database.types';

type UserProfile = Database['public']['Tables']['user_profiles']['Row'];
type UserProfileInsert = Database['public']['Tables']['user_profiles']['Insert'];
type UserProfileUpdate = Database['public']['Tables']['user_profiles']['Update'];

type UserPreferences = Database['public']['Tables']['user_preferences']['Row'];
type UserPreferencesInsert = Database['public']['Tables']['user_preferences']['Insert'];
type UserPreferencesUpdate = Database['public']['Tables']['user_preferences']['Update'];

type Watchlist = Database['public']['Tables']['watchlist']['Row'];
type WatchlistInsert = Database['public']['Tables']['watchlist']['Insert'];
type WatchlistUpdate = Database['public']['Tables']['watchlist']['Update'];

type PriceAlert = Database['public']['Tables']['price_alerts']['Row'];
type PriceAlertInsert = Database['public']['Tables']['price_alerts']['Insert'];
type PriceAlertUpdate = Database['public']['Tables']['price_alerts']['Update'];

export class UserService {
  private supabase;

  constructor() {
    this.supabase = createClient();
  }

  // User Profile CRUD operations
  async getUserProfile(userId: string): Promise<{ data: UserProfile | null; error: any }> {
    return await this.supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
  }

  async createUserProfile(profile: UserProfileInsert): Promise<{ data: UserProfile | null; error: any }> {
    return await this.supabase
      .from('user_profiles')
      .insert(profile)
      .select()
      .single();
  }

  async updateUserProfile(userId: string, updates: UserProfileUpdate): Promise<{ data: UserProfile | null; error: any }> {
    return await this.supabase
      .from('user_profiles')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();
  }

  async deleteUserProfile(userId: string): Promise<{ error: any }> {
    return await this.supabase
      .from('user_profiles')
      .delete()
      .eq('user_id', userId);
  }

  // User Preferences CRUD operations
  async getUserPreferences(userId: string): Promise<{ data: UserPreferences | null; error: any }> {
    return await this.supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();
  }

  async createUserPreferences(preferences: UserPreferencesInsert): Promise<{ data: UserPreferences | null; error: any }> {
    return await this.supabase
      .from('user_preferences')
      .insert(preferences)
      .select()
      .single();
  }

  async updateUserPreferences(userId: string, updates: UserPreferencesUpdate): Promise<{ data: UserPreferences | null; error: any }> {
    return await this.supabase
      .from('user_preferences')
      .update(updates)
      .eq('user_id', userId)
      .select()
      .single();
  }

  async upsertUserPreferences(preferences: UserPreferencesInsert): Promise<{ data: UserPreferences | null; error: any }> {
    return await this.supabase
      .from('user_preferences')
      .upsert(preferences, { onConflict: 'user_id' })
      .select()
      .single();
  }

  // Watchlist CRUD operations
  async getWatchlist(userId: string): Promise<{ data: Watchlist[] | null; error: any }> {
    return await this.supabase
      .from('watchlist')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
  }

  async getWatchlistItem(watchlistId: string): Promise<{ data: Watchlist | null; error: any }> {
    return await this.supabase
      .from('watchlist')
      .select('*')
      .eq('id', watchlistId)
      .single();
  }

  async addToWatchlist(item: WatchlistInsert): Promise<{ data: Watchlist | null; error: any }> {
    return await this.supabase
      .from('watchlist')
      .insert(item)
      .select()
      .single();
  }

  async updateWatchlistItem(watchlistId: string, updates: WatchlistUpdate): Promise<{ data: Watchlist | null; error: any }> {
    return await this.supabase
      .from('watchlist')
      .update(updates)
      .eq('id', watchlistId)
      .select()
      .single();
  }

  async removeFromWatchlist(watchlistId: string): Promise<{ error: any }> {
    return await this.supabase
      .from('watchlist')
      .delete()
      .eq('id', watchlistId);
  }

  async removeFromWatchlistBySymbol(userId: string, symbol: string): Promise<{ error: any }> {
    return await this.supabase
      .from('watchlist')
      .delete()
      .eq('user_id', userId)
      .eq('symbol', symbol);
  }

  // Price Alerts CRUD operations
  async getPriceAlerts(userId: string): Promise<{ data: PriceAlert[] | null; error: any }> {
    return await this.supabase
      .from('price_alerts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
  }

  async getActivePriceAlerts(userId: string): Promise<{ data: PriceAlert[] | null; error: any }> {
    return await this.supabase
      .from('price_alerts')
      .select('*')
      .eq('user_id', userId)
      .eq('is_active', true)
      .eq('triggered', false)
      .order('created_at', { ascending: false });
  }

  async getPriceAlert(alertId: string): Promise<{ data: PriceAlert | null; error: any }> {
    return await this.supabase
      .from('price_alerts')
      .select('*')
      .eq('id', alertId)
      .single();
  }

  async createPriceAlert(alert: PriceAlertInsert): Promise<{ data: PriceAlert | null; error: any }> {
    return await this.supabase
      .from('price_alerts')
      .insert(alert)
      .select()
      .single();
  }

  async updatePriceAlert(alertId: string, updates: PriceAlertUpdate): Promise<{ data: PriceAlert | null; error: any }> {
    return await this.supabase
      .from('price_alerts')
      .update(updates)
      .eq('id', alertId)
      .select()
      .single();
  }

  async deletePriceAlert(alertId: string): Promise<{ error: any }> {
    return await this.supabase
      .from('price_alerts')
      .delete()
      .eq('id', alertId);
  }

  async triggerPriceAlert(alertId: string): Promise<{ data: PriceAlert | null; error: any }> {
    return await this.updatePriceAlert(alertId, {
      triggered: true,
      triggered_at: new Date().toISOString(),
      is_active: false
    });
  }

  // Complex operations
  async getUserWithProfile(userId: string): Promise<{ data: any; error: any }> {
    return await this.supabase
      .from('user_profiles')
      .select('*')
      .eq('user_id', userId)
      .single();
  }

  async getUserWithPreferences(userId: string): Promise<{ data: any; error: any }> {
    return await this.supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', userId)
      .single();
  }

  async getUserFullData(userId: string): Promise<{ data: any; error: any }> {
    const { data: profile, error: profileError } = await this.getUserProfile(userId);
    const { data: preferences, error: preferencesError } = await this.getUserPreferences(userId);
    const { data: watchlist, error: watchlistError } = await this.getWatchlist(userId);
    const { data: alerts, error: alertsError } = await this.getPriceAlerts(userId);

    return {
      data: {
        profile,
        preferences,
        watchlist,
        alerts
      },
      error: profileError || preferencesError || watchlistError || alertsError
    };
  }

  // Initialize user data
  async initializeUserData(userId: string, email?: string): Promise<{ error: any }> {
    // Create default preferences
    const { error: preferencesError } = await this.upsertUserPreferences({
      user_id: userId,
      theme: 'light',
      currency: 'USD',
      timezone: 'UTC',
      email_notifications: true,
      price_alerts: true,
      news_alerts: true,
      auto_refresh_interval: 5
    });

    if (preferencesError) {
      return { error: preferencesError };
    }

    // Create basic profile if email is provided
    if (email) {
      const { error: profileError } = await this.createUserProfile({
        user_id: userId,
        first_name: email.split('@')[0],
        risk_tolerance: 'moderate'
      });

      if (profileError) {
        return { error: profileError };
      }
    }

    return { error: null };
  }
}
