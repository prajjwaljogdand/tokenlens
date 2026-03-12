import { ApiError } from "../types/api.types";
import { AiInsight, aiInsightSchema } from "../types/token.types";

const extractJson = (content: string): string => {
  const firstBrace = content.indexOf("{");
  const lastBrace = content.lastIndexOf("}");

  if (firstBrace === -1 || lastBrace === -1 || firstBrace >= lastBrace) {
    throw new ApiError(502, "AI response did not contain valid JSON", "AI_INVALID_JSON");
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
      throw new ApiError(502, "AI response JSON parse failed", "AI_INVALID_JSON");
    }
  }

  const validated = aiInsightSchema.safeParse(parsed);
  if (!validated.success) {
    throw new ApiError(502, "AI response schema validation failed", "AI_INVALID_SCHEMA", validated.error.flatten());
  }

  return validated.data;
};
