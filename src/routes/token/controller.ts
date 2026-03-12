import { NextFunction, Request, Response } from "express";
import { env } from "../../config/env";
import { ERROR_CODE } from "../../constants/errors";
import { HTTP_STATUS } from "../../constants/http";
import { ApiError } from "../../types/api.types";
import { TokenInsightRequest, TokenInsightResponse } from "../../types/token.types";
import { aiService } from "../../services/ai.service";
import { cacheService } from "../../services/cache.service";
import { coingeckoService } from "../../services/coingecko.service";
import { buildTokenInsightPrompt } from "../../utils/promptBuilder";

interface CachedInsight {
  createdAt: string;
  response: TokenInsightResponse;
}

export const postTokenInsight = async (
  req: Request<{ id: string }, TokenInsightResponse, TokenInsightRequest>,
  res: Response<TokenInsightResponse>,
  next: NextFunction
): Promise<void> => {
  try {
    const tokenId = req.params.id;
    const vsCurrency = req.body?.vs_currency ?? "usd";
    const historyDays = req.body?.history_days ?? 30;
    const cacheKey = `insight:${tokenId}:${vsCurrency}:${historyDays}`;

    const cached = await cacheService.getJson<CachedInsight>(cacheKey);
    if (cached) {
      res.status(HTTP_STATUS.OK).json(cached.response);
      return;
    }

    const tokenData = await coingeckoService.getTokenData(tokenId, vsCurrency, historyDays);
    const prompt = buildTokenInsightPrompt(tokenData, vsCurrency, historyDays);
    const insight = await aiService.generateInsight(prompt);

    const response: TokenInsightResponse = {
      source: "coingecko",
      token: {
        id: tokenData.id,
        symbol: tokenData.symbol,
        name: tokenData.name,
        market_data: tokenData.market_data
      },
      insight,
      model: {
        provider: "openai",
        model: env.OPENAI_MODEL
      }
    };

    await cacheService.setJson(
      cacheKey,
      {
        createdAt: new Date().toISOString(),
        response
      },
      env.CACHE_INSIGHT_TTL_SECONDS
    );

    res.status(HTTP_STATUS.OK).json(response);
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
      return;
    }
    next(
      new ApiError(
        HTTP_STATUS.INTERNAL_SERVER_ERROR,
        "Failed to process token insight request",
        ERROR_CODE.INTERNAL_SERVER_ERROR,
        error
      )
    );
  }
};
