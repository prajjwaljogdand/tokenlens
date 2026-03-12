import { ERROR_CODE } from "../constants/errors";
import { HTTP_STATUS } from "../constants/http";
import { ApiError } from "../types/api.types";
import { AiInsight, aiInsightSchema } from "../types/token.types";

const extractJson = (content: string): string => {
  const firstBrace = content.indexOf("{");
  const lastBrace = content.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
    throw new ApiError(HTTP_STATUS.BAD_GATEWAY, "AI response did not contain valid JSON", ERROR_CODE.AI_ERROR);
  }

  return content.slice(firstBrace, lastBrace + 1);
};

export const parseAiInsight = (rawContent: string): AiInsight => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(rawContent);
  } catch {
    const json = extractJson(rawContent);
    try {
      parsed = JSON.parse(json);
    } catch {
      throw new ApiError(HTTP_STATUS.BAD_GATEWAY, "AI response JSON parse failed", ERROR_CODE.AI_ERROR);
    }
  }

  const validated = aiInsightSchema.safeParse(parsed);
  if (!validated.success) {
    throw new ApiError(
      HTTP_STATUS.BAD_GATEWAY,
      "AI response schema validation failed",
      ERROR_CODE.AI_ERROR,
      validated.error.flatten()
    );
  }

  return validated.data;
};
