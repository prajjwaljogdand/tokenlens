import { CoingeckoTokenResult } from "../services/coingecko.service";

export const buildTokenInsightPrompt = (
  token: CoingeckoTokenResult,
  vsCurrency: string,
  historyDays: number
): string => {
  const sampledPrices = token.prices.slice(-10).map(([timestamp, price]) => ({
    timestamp,
    price
  }));

  return [
    "You are a crypto market analyst.",
    "Return only valid JSON with keys: reasoning, sentiment, confidence, key_risks, key_catalysts.",
    "Sentiment must be exactly one of: Bullish, Bearish, Neutral.",
    "confidence must be a number between 0 and 1.",
    "reasoning must be concise and factual.",
    "",
    `Token ID: ${token.id}`,
    `Token Name: ${token.name}`,
    `Token Symbol: ${token.symbol}`,
    `Quote Currency: ${vsCurrency}`,
    `History Window Days: ${historyDays}`,
    `Current Price USD: ${token.market_data.current_price_usd}`,
    `Market Cap USD: ${token.market_data.market_cap_usd}`,
    `24h Volume USD: ${token.market_data.total_volume_usd}`,
    `24h Change %: ${token.market_data.price_change_percentage_24h}`,
    `Recent Price Samples: ${JSON.stringify(sampledPrices)}`
  ].join("\n");
};
