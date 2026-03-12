import axios, { AxiosInstance } from "axios";
import { env } from "../config/env";
import { ERROR_CODE } from "../constants/errors";
import { HTTP_STATUS } from "../constants/http";
import { ApiError } from "../types/api.types";
import { TokenMarketData } from "../types/token.types";

export interface CoingeckoTokenResult {
  id: string;
  symbol: string;
  name: string;
  market_data: TokenMarketData;
  prices: Array<[number, number]>;
}

class CoingeckoService {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: env.COINGECKO_BASE_URL,
      timeout: env.REQUEST_TIMEOUT_MS
    });
  }

  public async getTokenData(id: string, vsCurrency: string, historyDays: number): Promise<CoingeckoTokenResult> {
    try {
      const [coinResponse, marketChartResponse] = await Promise.all([
        this.client.get(`/coins/${encodeURIComponent(id)}`, {
          params: {
            localization: false,
            tickers: false,
            community_data: false,
            developer_data: false,
            sparkline: false
          }
        }),
        this.client.get(`/coins/${encodeURIComponent(id)}/market_chart`, {
          params: {
            vs_currency: vsCurrency,
            days: historyDays
          }
        })
      ]);

      const coin = (coinResponse.data ?? {}) as Record<string, unknown>;
      const marketData = (coin.market_data ?? {}) as Record<string, any>;
      const currentPriceUsd = Number(marketData.current_price?.usd ?? 0);
      const marketCapUsd = Number(marketData.market_cap?.usd ?? 0);
      const totalVolumeUsd = Number(marketData.total_volume?.usd ?? 0);
      const change24h = Number(marketData.price_change_percentage_24h ?? 0);
      const prices = Array.isArray(marketChartResponse.data?.prices)
        ? (marketChartResponse.data.prices as Array<[number, number]>)
        : [];

      return {
        id: String(coin.id ?? id),
        symbol: String(coin.symbol ?? "").toLowerCase(),
        name: String(coin.name ?? id),
        market_data: {
          current_price_usd: currentPriceUsd,
          market_cap_usd: marketCapUsd,
          total_volume_usd: totalVolumeUsd,
          price_change_percentage_24h: change24h
        },
        prices
      };
    } catch (error) {
      throw new ApiError(
        HTTP_STATUS.BAD_GATEWAY,
        "Failed to fetch token data from CoinGecko",
        ERROR_CODE.EXTERNAL_SERVICE_ERROR,
        error
      );
    }
  }
}

export const coingeckoService = new CoingeckoService();
