import { NextFunction, Request, Response } from "express";
import { isAddress } from "viem";
import { env } from "../../config/env";
import { ERROR_CODE } from "../../constants/errors";
import { HTTP_STATUS } from "../../constants/http";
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
      throw new ApiError(HTTP_STATUS.BAD_REQUEST, "Invalid wallet address", ERROR_CODE.VALIDATION_ERROR);
    }

    const normalizedWallet = wallet.toLowerCase();
    const cacheKey = `pnl:${normalizedWallet}:${start}:${end}`;
    const cached = await cacheService.getJson<HyperliquidPnlResponse>(cacheKey);
    if (cached) {
      res.status(HTTP_STATUS.OK).json(cached);
      return;
    }

    const response = await hyperliquidService.getDailyPnl(wallet.toLowerCase(), start, end);
    await cacheService.setJson(cacheKey, response, env.CACHE_PNL_TTL_SECONDS);
    res.status(HTTP_STATUS.OK).json(response);
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
      return;
    }
    next(
      new ApiError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        "Failed to compute HyperLiquid PnL",
        ERROR_CODE.INTERNAL_SERVER_ERROR,
        error
      )
    );
  }
};
