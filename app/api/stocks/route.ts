import { NextResponse } from 'next/server';

const ALPHA_VANTAGE_API_KEY = process.env.ALPHA_VANTAGE_API_KEY;
const BASE_URL = 'https://www.alphavantage.co/query';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const symbol = searchParams.get('symbol');
  const functionType = searchParams.get('function') || 'TIME_SERIES_INTRADAY';

  if (!symbol) {
    return NextResponse.json({ error: 'Symbol is required' }, { status: 400 });
  }

  if (!ALPHA_VANTAGE_API_KEY) {
    return NextResponse.json({ error: 'API key not configured' }, { status: 500 });
  }

  try {
    const params = new URLSearchParams({
      function: functionType,
      symbol: symbol,
      interval: '5min',
      apikey: ALPHA_VANTAGE_API_KEY,
    });

    const response = await fetch(`${BASE_URL}?${params}`);
    const data = await response.json();

    if (data['Error Message']) {
      return NextResponse.json({ error: data['Error Message'] }, { status: 400 });
    }

    if (data['Note']) {
      return NextResponse.json({ error: 'API rate limit exceeded' }, { status: 429 });
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error('Stock API error:', error);
    return NextResponse.json({ error: 'Failed to fetch stock data' }, { status: 500 });
  }
}
