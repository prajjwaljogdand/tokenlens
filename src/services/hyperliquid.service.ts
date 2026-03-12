import axios, { AxiosInstance } from "axios";
import Decimal from "decimal.js";
import { env } from "../config/env";
import { ERROR_CODE } from "../constants/errors";
import { HTTP_STATUS } from "../constants/http";
import { ApiError } from "../types/api.types";
import {
  HyperliquidFill,
  HyperliquidFundingEvent,
  HyperliquidPnlResponse
} from "../types/hyperliquid.types";
import {
  PositionState,
  applyFillToPosition,
  calculateUnrealizedPnl,
  createDailyRow,
  createUtcDate,
  dayBounds,
  listUtcDays,
  sumFundingForDay,
  toDateString,
  toNumber
} from "../utils/pnlCalculator";

class HyperliquidService {
  private client: AxiosInstance;

  public constructor() {
    this.client = axios.create({
      baseURL: env.HYPERLIQUID_BASE_URL,
      timeout: env.REQUEST_TIMEOUT_MS,
      headers: {
        "Content-Type": "application/json"
      }
    });
  }

  private async postInfo<T>(payload: Record<string, unknown>): Promise<T> {
    try {
      const response = await this.client.post<T>("/info", payload);
      return response.data;
    } catch (error) {
      throw new ApiError(
        HTTP_STATUS.BAD_GATEWAY,
        "HyperLiquid API request failed",
        ERROR_CODE.EXTERNAL_SERVICE_ERROR,
        error
      );
    }
  }

  private normalizeFill(raw: unknown): HyperliquidFill | null {
    if (!raw || typeof raw !== "object") {
      return null;
    }
    const item = raw as Record<string, unknown>;
    const time = Number(item.time ?? 0);
    const coin = String(item.coin ?? "");
    const px = String(item.px ?? "0");
    const sz = String(item.sz ?? "0");
    const side = String(item.side ?? "");
    if (!Number.isFinite(time) || time <= 0 || !coin || !side) {
      return null;
    }
    return {
      coin,
      px,
      sz,
      side,
      time,
      closedPnl: String(item.closedPnl ?? "0"),
      fee: String(item.fee ?? "0")
    };
  }

  private fundingAmount(raw: Record<string, unknown>): string {
    if (typeof raw.amount === "number" || typeof raw.amount === "string") {
      return String(raw.amount);
    }
    if (typeof raw.usdc === "number" || typeof raw.usdc === "string") {
      return String(raw.usdc);
    }
    if (typeof raw.funding === "number" || typeof raw.funding === "string") {
      return String(raw.funding);
    }
    if (typeof raw.delta === "number" || typeof raw.delta === "string") {
      return String(raw.delta);
    }

    const delta = raw.delta as Record<string, unknown> | undefined;
    if (delta && (typeof delta.usdc === "number" || typeof delta.usdc === "string")) {
      return String(delta.usdc);
    }
    if (delta && (typeof delta.amount === "number" || typeof delta.amount === "string")) {
      return String(delta.amount);
    }

    return "0";
  }

  private normalizeFunding(raw: unknown): HyperliquidFundingEvent | null {
    if (!raw || typeof raw !== "object") {
      return null;
    }
    const item = raw as Record<string, unknown>;
    const time = Number(item.time ?? item.timestamp ?? 0);
    if (!Number.isFinite(time) || time <= 0) {
      return null;
    }
    return {
      time,
      amount: this.fundingAmount(item)
    };
  }

  private async fetchFillsByTime(wallet: string, startMs: number, endMs: number): Promise<HyperliquidFill[]> {
    const fills: HyperliquidFill[] = [];
    let cursor = startMs;
    let page = 0;
    const seen = new Set<string>();

    while (cursor <= endMs && page < 100) {
      const raw = await this.postInfo<unknown[]>({
        type: "userFillsByTime",
        user: wallet,
        startTime: cursor,
        endTime: endMs,
        aggregateByTime: true
      });

      const batch = (Array.isArray(raw) ? raw : [])
        .map((entry) => this.normalizeFill(entry))
        .filter((entry): entry is HyperliquidFill => Boolean(entry))
        .sort((a, b) => a.time - b.time);

      if (batch.length === 0) {
        break;
      }

      for (const fill of batch) {
        const key = `${fill.time}:${fill.coin}:${fill.px}:${fill.sz}:${fill.side}`;
        if (!seen.has(key)) {
          fills.push(fill);
          seen.add(key);
        }
      }

      if (batch.length < 2000) {
        break;
      }

      const lastTime = batch[batch.length - 1].time;
      if (lastTime < cursor) {
        break;
      }
      cursor = lastTime + 1;
      page += 1;
    }

    return fills.sort((a, b) => a.time - b.time);
  }

  private async fetchFundingByTime(
    wallet: string,
    startMs: number,
    endMs: number
  ): Promise<HyperliquidFundingEvent[]> {
    try {
      const data = await this.postInfo<unknown[]>({
        type: "userFundingByTime",
        user: wallet,
        startTime: startMs,
        endTime: endMs
      });

      return (Array.isArray(data) ? data : [])
        .map((entry) => this.normalizeFunding(entry))
        .filter((entry): entry is HyperliquidFundingEvent => Boolean(entry));
    } catch {
      try {
        const data = await this.postInfo<unknown[]>({
          type: "userFunding",
          user: wallet
        });

        return (Array.isArray(data) ? data : [])
          .map((entry) => this.normalizeFunding(entry))
          .filter((entry): entry is HyperliquidFundingEvent => Boolean(entry))
          .filter((event) => event.time >= startMs && event.time <= endMs);
      } catch {
        return [];
      }
    }
  }

  private async fetchDailyClosePrice(coin: string, dayStartMs: number, dayEndMs: number): Promise<Decimal> {
    try {
      const candles = await this.postInfo<Array<Record<string, unknown>>>({
        type: "candleSnapshot",
        req: {
          coin,
          interval: "1d",
          startTime: dayStartMs,
          endTime: dayEndMs
        }
      });

      if (Array.isArray(candles) && candles.length > 0) {
        const candle = candles[candles.length - 1];
        const closeValue = candle.c;
        if (typeof closeValue === "string" || typeof closeValue === "number") {
          return new Decimal(closeValue);
        }
      }
    } catch {
      return new Decimal(0);
    }

    try {
      const mids = await this.postInfo<Record<string, string>>({ type: "allMids" });
      const mid = mids[coin];
      if (mid) {
        return new Decimal(mid);
      }
    } catch {
      return new Decimal(0);
    }

    return new Decimal(0);
  }

  public async getDailyPnl(wallet: string, start: string, end: string): Promise<HyperliquidPnlResponse> {
    const startDate = createUtcDate(start);
    const endDate = createUtcDate(end);

    if (Number.isNaN(startDate.getTime()) || Number.isNaN(endDate.getTime())) {
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid start or end date", ERROR_CODE.VALIDATION_ERROR);
    }
    if (startDate > endDate) {
      throw new ApiError(
        HTTP_STATUS.BAD_REQUEST,
        "start date must be before or equal to end date",
        ERROR_CODE.VALIDATION_ERROR
      );
    }

    const { startMs: rangeStartMs } = dayBounds(startDate);
    const { endMs: rangeEndMs } = dayBounds(endDate);
    const lookbackStartMs = rangeStartMs - env.PNL_LOOKBACK_DAYS * 24 * 60 * 60 * 1000;

    const [fills, fundingEvents] = await Promise.all([
      this.fetchFillsByTime(wallet, lookbackStartMs, rangeEndMs),
      this.fetchFundingByTime(wallet, rangeStartMs, rangeEndMs)
    ]);

    const days = listUtcDays(startDate, endDate);
    const positions = new Map<string, PositionState>();
    const closePriceCache = new Map<string, Decimal>();

    let fillIndex = 0;
    while (fillIndex < fills.length && fills[fillIndex].time < rangeStartMs) {
      const fill = fills[fillIndex];
      const current = positions.get(fill.coin) ?? {
        quantity: new Decimal(0),
        averageEntry: new Decimal(0)
      };
      positions.set(fill.coin, applyFillToPosition(current, fill));
      fillIndex += 1;
    }

    const dailyRows = [];
    let runningEquity = new Decimal(0);
    let totalRealized = new Decimal(0);
    let totalUnrealized = new Decimal(0);
    let totalFees = new Decimal(0);
    let totalFunding = new Decimal(0);

    for (const day of days) {
      const date = toDateString(day);
      const { startMs: dayStartMs, endMs: dayEndMs } = dayBounds(day);

      let realized = new Decimal(0);
      let fees = new Decimal(0);

      while (fillIndex < fills.length && fills[fillIndex].time <= dayEndMs) {
        const fill = fills[fillIndex];
        const current = positions.get(fill.coin) ?? {
          quantity: new Decimal(0),
          averageEntry: new Decimal(0)
        };
        positions.set(fill.coin, applyFillToPosition(current, fill));

        if (fill.time >= dayStartMs) {
          realized = realized.plus(fill.closedPnl ?? "0");
          fees = fees.plus(fill.fee ?? "0");
        }

        fillIndex += 1;
      }

      const funding = sumFundingForDay(fundingEvents, dayStartMs, dayEndMs);
      const closePrices = new Map<string, Decimal>();
      const activeCoins = Array.from(positions.entries())
        .filter(([, state]) => !state.quantity.isZero())
        .map(([coin]) => coin);

      for (const coin of activeCoins) {
        const cacheKey = `${coin}:${date}`;
        if (!closePriceCache.has(cacheKey)) {
          const closePrice = await this.fetchDailyClosePrice(coin, dayStartMs, dayEndMs);
          closePriceCache.set(cacheKey, closePrice);
        }
        closePrices.set(coin, closePriceCache.get(cacheKey) as Decimal);
      }

      const unrealized = calculateUnrealizedPnl(positions, closePrices);
      const net = realized.plus(unrealized).minus(fees).plus(funding);
      runningEquity = runningEquity.plus(net);

      totalRealized = totalRealized.plus(realized);
      totalUnrealized = totalUnrealized.plus(unrealized);
      totalFees = totalFees.plus(fees);
      totalFunding = totalFunding.plus(funding);

      dailyRows.push(createDailyRow(date, realized, unrealized, fees, funding, runningEquity));
    }

    return {
      wallet,
      start,
      end,
      daily: dailyRows,
      summary: {
        total_realized_usd: toNumber(totalRealized),
        total_unrealized_usd: toNumber(totalUnrealized),
        total_fees_usd: toNumber(totalFees),
        total_funding_usd: toNumber(totalFunding),
        net_pnl_usd: toNumber(totalRealized.plus(totalUnrealized).minus(totalFees).plus(totalFunding))
      },
      diagnostics: {
        data_source: "hyperliquid_api",
        last_api_call: new Date().toISOString(),
        notes: `Strict mode with paginated fills and daily close marking; fill lookback ${env.PNL_LOOKBACK_DAYS} days`
      }
    };
  }
}

export const hyperliquidService = new HyperliquidService();
