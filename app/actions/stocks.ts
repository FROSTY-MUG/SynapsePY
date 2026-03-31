'use server';

import axios from 'axios';

const API_KEY = process.env.ALPHA_VANTAGE_API_KEY;
const BASE_URL = 'https://www.alphavantage.co/query';

export async function getStockPrice(symbol: string) {
  try {
    const response = await axios.get(BASE_URL, {
      params: {
        function: 'GLOBAL_QUOTE',
        symbol,
        apikey: API_KEY
      }
    });

    const quote = response.data['Global Quote'];
    if (!quote) return null;

    return {
      symbol: quote['01. symbol'],
      price: parseFloat(quote['05. price']),
      change: parseFloat(quote['10. change percent']),
    };
  } catch (error) {
    console.error('Error fetching stock price:', error);
    return null;
  }
}
