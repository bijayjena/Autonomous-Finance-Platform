import { createClient } from '@/lib/supabase/server';
import { Database } from '@/database.types';

type Portfolio = Database['public']['Tables']['portfolios']['Row'];
type PortfolioInsert = Database['public']['Tables']['portfolios']['Insert'];
type PortfolioUpdate = Database['public']['Tables']['portfolios']['Update'];

type Holding = Database['public']['Tables']['holdings']['Row'];
type HoldingInsert = Database['public']['Tables']['holdings']['Insert'];
type HoldingUpdate = Database['public']['Tables']['holdings']['Update'];

type Transaction = Database['public']['Tables']['transactions']['Row'];
type TransactionInsert = Database['public']['Tables']['transactions']['Insert'];
type TransactionUpdate = Database['public']['Tables']['transactions']['Update'];

export class PortfolioService {
  private supabase;

  constructor() {
    this.supabase = createClient();
  }

  // Portfolio CRUD operations
  async getPortfolios(userId: string): Promise<{ data: Portfolio[] | null; error: any }> {
    return await this.supabase
      .from('portfolios')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
  }

  async getPortfolio(portfolioId: string): Promise<{ data: Portfolio | null; error: any }> {
    return await this.supabase
      .from('portfolios')
      .select('*')
      .eq('id', portfolioId)
      .single();
  }

  async createPortfolio(portfolio: PortfolioInsert): Promise<{ data: Portfolio | null; error: any }> {
    return await this.supabase
      .from('portfolios')
      .insert(portfolio)
      .select()
      .single();
  }

  async updatePortfolio(portfolioId: string, updates: PortfolioUpdate): Promise<{ data: Portfolio | null; error: any }> {
    return await this.supabase
      .from('portfolios')
      .update(updates)
      .eq('id', portfolioId)
      .select()
      .single();
  }

  async deletePortfolio(portfolioId: string): Promise<{ error: any }> {
    return await this.supabase
      .from('portfolios')
      .delete()
      .eq('id', portfolioId);
  }

  // Holdings CRUD operations
  async getHoldings(portfolioId: string): Promise<{ data: Holding[] | null; error: any }> {
    return await this.supabase
      .from('holdings')
      .select('*')
      .eq('portfolio_id', portfolioId)
      .order('symbol', { ascending: true });
  }

  async getHolding(holdingId: string): Promise<{ data: Holding | null; error: any }> {
    return await this.supabase
      .from('holdings')
      .select('*')
      .eq('id', holdingId)
      .single();
  }

  async createHolding(holding: HoldingInsert): Promise<{ data: Holding | null; error: any }> {
    return await this.supabase
      .from('holdings')
      .insert(holding)
      .select()
      .single();
  }

  async updateHolding(holdingId: string, updates: HoldingUpdate): Promise<{ data: Holding | null; error: any }> {
    return await this.supabase
      .from('holdings')
      .update(updates)
      .eq('id', holdingId)
      .select()
      .single();
  }

  async upsertHolding(holding: HoldingInsert): Promise<{ data: Holding | null; error: any }> {
    return await this.supabase
      .from('holdings')
      .upsert(holding, { onConflict: 'portfolio_id,symbol' })
      .select()
      .single();
  }

  async deleteHolding(holdingId: string): Promise<{ error: any }> {
    return await this.supabase
      .from('holdings')
      .delete()
      .eq('id', holdingId);
  }

  // Transaction CRUD operations
  async getTransactions(portfolioId: string, limit?: number): Promise<{ data: Transaction[] | null; error: any }> {
    let query = this.supabase
      .from('transactions')
      .select('*')
      .eq('portfolio_id', portfolioId)
      .order('transaction_date', { ascending: false });

    if (limit) {
      query = query.limit(limit);
    }

    return await query;
  }

  async getTransaction(transactionId: string): Promise<{ data: Transaction | null; error: any }> {
    return await this.supabase
      .from('transactions')
      .select('*')
      .eq('id', transactionId)
      .single();
  }

  async createTransaction(transaction: TransactionInsert): Promise<{ data: Transaction | null; error: any }> {
    return await this.supabase
      .from('transactions')
      .insert(transaction)
      .select()
      .single();
  }

  async updateTransaction(transactionId: string, updates: TransactionUpdate): Promise<{ data: Transaction | null; error: any }> {
    return await this.supabase
      .from('transactions')
      .update(updates)
      .eq('id', transactionId)
      .select()
      .single();
  }

  async deleteTransaction(transactionId: string): Promise<{ error: any }> {
    return await this.supabase
      .from('transactions')
      .delete()
      .eq('id', transactionId);
  }

  // Complex operations
  async getPortfolioWithHoldings(portfolioId: string): Promise<{ data: any; error: any }> {
    return await this.supabase
      .from('portfolios')
      .select(`
        *,
        holdings (*)
      `)
      .eq('id', portfolioId)
      .single();
  }

  async getPortfolioWithTransactions(portfolioId: string): Promise<{ data: any; error: any }> {
    return await this.supabase
      .from('portfolios')
      .select(`
        *,
        transactions (*)
      `)
      .eq('id', portfolioId)
      .single();
  }

  async getFullPortfolioData(portfolioId: string): Promise<{ data: any; error: any }> {
    return await this.supabase
      .from('portfolios')
      .select(`
        *,
        holdings (*),
        transactions (*)
      `)
      .eq('id', portfolioId)
      .single();
  }

  // Calculate portfolio metrics
  async calculatePortfolioValue(portfolioId: string): Promise<{ totalValue: number; error: any }> {
    const { data: holdings, error } = await this.getHoldings(portfolioId);
    
    if (error) {
      return { totalValue: 0, error };
    }

    const totalValue = holdings?.reduce((sum, holding) => {
      return sum + (holding.shares * (holding.current_price || holding.average_cost));
    }, 0) || 0;

    return { totalValue, error: null };
  }

  async updatePortfolioValue(portfolioId: string): Promise<{ error: any }> {
    const { totalValue, error } = await this.calculatePortfolioValue(portfolioId);
    
    if (error) {
      return { error };
    }

    return await this.updatePortfolio(portfolioId, { total_value: totalValue });
  }

  // Transaction-based holding updates
  async processTransaction(transaction: TransactionInsert): Promise<{ data: Transaction | null; error: any }> {
    // First, create the transaction record
    const { data: newTransaction, error: transactionError } = await this.createTransaction(transaction);
    
    if (transactionError) {
      return { data: null, error: transactionError };
    }

    // Then update the holding
    const { data: existingHolding, error: holdingError } = await this.supabase
      .from('holdings')
      .select('*')
      .eq('portfolio_id', transaction.portfolio_id)
      .eq('symbol', transaction.symbol)
      .single();

    if (holdingError && holdingError.code !== 'PGRST116') {
      return { data: null, error: holdingError };
    }

    if (existingHolding) {
      // Update existing holding
      let newShares = existingHolding.shares;
      let newAverageCost = existingHolding.average_cost;

      if (transaction.transaction_type === 'buy') {
        const totalCost = (existingHolding.shares * existingHolding.average_cost) + transaction.total_amount;
        newShares = existingHolding.shares + transaction.shares;
        newAverageCost = totalCost / newShares;
      } else if (transaction.transaction_type === 'sell') {
        newShares = existingHolding.shares - transaction.shares;
        // Average cost remains the same for sells
      }

      const { error: updateError } = await this.updateHolding(existingHolding.id, {
        shares: newShares,
        average_cost: newAverageCost,
        last_updated: new Date().toISOString()
      });

      if (updateError) {
        return { data: null, error: updateError };
      }
    } else {
      // Create new holding
      if (transaction.transaction_type === 'buy') {
        const { error: createError } = await this.createHolding({
          portfolio_id: transaction.portfolio_id,
          symbol: transaction.symbol,
          shares: transaction.shares,
          average_cost: transaction.price_per_share,
          current_price: transaction.price_per_share,
          last_updated: new Date().toISOString()
        });

        if (createError) {
          return { data: null, error: createError };
        }
      }
    }

    // Update portfolio total value
    await this.updatePortfolioValue(transaction.portfolio_id);

    return { data: newTransaction, error: null };
  }
}
