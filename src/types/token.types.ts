import { z } from "zod";

export const tokenParamsSchema = z.object({
  id: z.string().min(1, "Token id is required")
});

export const tokenInsightRequestSchema = z.object({
  vs_currency: z.string().default("usd"),
  history_days: z.coerce.number().int().min(1).max(365).default(30)
});

export const aiInsightSchema = z.object({
  reasoning: z.string().min(1),
  sentiment: z.enum(["Bullish", "Bearish", "Neutral"]),
  confidence: z.number().min(0).max(1).optional(),
  key_risks: z.array(z.string()).optional(),
  key_catalysts: z.array(z.string()).optional()
});

export type TokenInsightRequest = z.infer<typeof tokenInsightRequestSchema>;
export type AiInsight = z.infer<typeof aiInsightSchema>;

export interface TokenMarketData {
  current_price_usd: number;
  market_cap_usd: number;
  total_volume_usd: number;
  price_change_percentage_24h: number;
}

export interface TokenInsightResponse {
  source: "coingecko";
  token: {
    id: string;
    symbol: string;
    name: string;
    market_data: TokenMarketData;
  };
  insight: AiInsight;
  model: {
    provider: "openai";
    model: string;
  };
}
