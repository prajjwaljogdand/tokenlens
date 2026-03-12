import { NextFunction, Request, Response } from "express";
import { isAddress } from "viem";
import { env } from "../../config/env";
import { ApiError } from "../../types/api.types";
import { HyperliquidPnlResponse } from "../../types/hyperliquid.types";
import { cacheService } from "../../services/cache.service";
import { hyperliquidService } from "../../services/hyperliquid.service";

export const getWalletPnl = async (
  req: Request<{ wallet: string }, HyperliquidPnlResponse, unknown, { start: string; end: string }>,
  res: Response<HyperliquidPnlResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const wallet = req.params.wallet;
    const { start, end } = req.query;

    if (!isAddress(wallet)) {
      throw new ApiError(400, "Invalid wallet address", "INVALID_WALLET");
    }

    const normalizedWallet = wallet.toLowerCase();
    const cacheKey = `pnl:${normalizedWallet}:${start}:${end}`;
    const cached = await cacheService.getJson<HyperliquidPnlResponse>(cacheKey);
    if (cached) {
      res.status(200).json(cached);
      return;
    }

    const response = await hyperliquidService.getDailyPnl(wallet.toLowerCase(), start, end);
    await cacheService.setJson(cacheKey, response, env.CACHE_PNL_TTL_SECONDS);
    res.status(200).json(response);
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
      return;
    }
    next(new ApiError(500, "Failed to compute HyperLiquid PnL", "HYPERLIQUID_PNL_ERROR", error));
  }
};
