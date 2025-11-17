import { NextResponse } from 'next/server';
import Sentiment from 'sentiment';

const NEWS_API_KEY = process.env.NEWS_API_KEY;
const BASE_URL = 'https://newsapi.org/v2';

const sentiment = new Sentiment();

// Financial keywords to filter relevant news
const FINANCIAL_KEYWORDS = [
  'stock', 'market', 'economy', 'finance', 'investment', 'trading', 'federal reserve',
  'inflation', 'interest rates', 'gdp', 'recession', 'bull market', 'bear market',
  'cryptocurrency', 'bitcoin', 'ethereum', 'nasdaq', 's&p 500', 'dow jones',
  'earnings', 'dividend', 'portfolio', 'hedge fund', 'wall street', 'banking',
  'credit', 'debt', 'mortgage', 'real estate', 'commodities', 'oil', 'gold'
];

function calculateImpact(sentimentScore: number, title: string): 'high' | 'medium' | 'low' {
  // High impact indicators
  const highImpactKeywords = ['crash', 'surge', 'plunge', 'rally', 'recession', 'boom', 'crisis'];
  const hasHighImpact = highImpactKeywords.some(keyword => 
    title.toLowerCase().includes(keyword)
  );
  
  if (hasHighImpact || Math.abs(sentimentScore) > 3) return 'high';
  if (Math.abs(sentimentScore) > 1) return 'medium';
  return 'low';
}

function getSentimentLabel(score: number): 'positive' | 'negative' | 'neutral' {
  if (score > 1) return 'positive';
  if (score < -1) return 'negative';
  return 'neutral';
}

function isFinancialNews(title: string, description: string): boolean {
  const text = `${title} ${description}`.toLowerCase();
  return FINANCIAL_KEYWORDS.some(keyword => text.includes(keyword));
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || 'business';
  const pageSize = searchParams.get('pageSize') || '20';

  if (!NEWS_API_KEY) {
    return NextResponse.json({ error: 'News API key not configured' }, { status: 500 });
  }

  try {
    // Fetch top headlines from business category
    const params = new URLSearchParams({
      country: 'us',
      category: category,
      pageSize: pageSize,
      apiKey: NEWS_API_KEY,
    });

    const response = await fetch(`${BASE_URL}/top-headlines?${params}`);
    const data = await response.json();

    if (data.status === 'error') {
      return NextResponse.json({ error: data.message }, { status: 400 });
    }

    // Process articles with sentiment analysis
    const processedArticles = data.articles
      .filter((article: any) => 
        article.title && 
        article.description && 
        isFinancialNews(article.title, article.description)
      )
      .slice(0, 10) // Limit to 10 most relevant articles
      .map((article: any) => {
        const textToAnalyze = `${article.title} ${article.description}`;
        const sentimentResult = sentiment.analyze(textToAnalyze);
        
        return {
          id: article.url,
          title: article.title,
          description: article.description,
          source: article.source.name,
          author: article.author,
          publishedAt: article.publishedAt,
          url: article.url,
          urlToImage: article.urlToImage,
          sentiment: getSentimentLabel(sentimentResult.score),
          sentimentScore: sentimentResult.score,
          impact: calculateImpact(sentimentResult.score, article.title),
          keywords: sentimentResult.positive.concat(sentimentResult.negative).slice(0, 5),
        };
      });

    return NextResponse.json({
      articles: processedArticles,
      totalResults: processedArticles.length,
      lastUpdated: new Date().toISOString(),
    });

  } catch (error) {
    console.error('News API error:', error);
    return NextResponse.json({ error: 'Failed to fetch news data' }, { status: 500 });
  }
}
