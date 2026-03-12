import { z } from "zod";

export const hyperliquidParamsSchema = z.object({
  wallet: z.string().regex(/^0x[a-fA-F0-9]{40}$/, "Invalid wallet address")
});

export const hyperliquidQuerySchema = z.object({
  start: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "start must be YYYY-MM-DD"),
  end: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "end must be YYYY-MM-DD")
});

export interface HyperliquidFill {
  coin: string;
  px: string;
  sz: string;
  side: string;
  time: number;
  closedPnl?: string;
  fee?: string;
}

export interface HyperliquidFundingEvent {
  time: number;
  amount: string;
}

export interface DailyPnlRow {
  date: string;
  realized_pnl_usd: number;
  unrealized_pnl_usd: number;
  fees_usd: number;
  funding_usd: number;
  net_pnl_usd: number;
  equity_usd: number;
}

export interface HyperliquidPnlResponse {
  wallet: string;
  start: string;
  end: string;
  daily: DailyPnlRow[];
  summary: {
    total_realized_usd: number;
    total_unrealized_usd: number;
    total_fees_usd: number;
    total_funding_usd: number;
    net_pnl_usd: number;
  };
  diagnostics: {
    data_source: string;
    last_api_call: string;
    notes: string;
  };
}
