import { env } from "../config/env";
import { getOpenAiClient } from "../config/ai";
import { ApiError } from "../types/api.types";
import { AiInsight } from "../types/token.types";
import { parseAiInsight } from "../utils/responseParser";

class AiService {
  public async generateInsight(prompt: string): Promise<AiInsight> {
    try {
      const client = getOpenAiClient();
      const response = await client.chat.completions.create({
        model: env.OPENAI_MODEL,
        temperature: 0.2,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: "You are a precise JSON-only crypto analyst."
          },
          {
            role: "user",
            content: prompt
          }
        ]
      });

      const content = response.choices?.[0]?.message?.content;
      if (!content) {
        throw new ApiError(502, "OpenAI returned empty response", "AI_EMPTY_RESPONSE");
      }

      return parseAiInsight(content);
    } catch (error) {
      if (error instanceof ApiError) {
        throw error;
      }
      throw new ApiError(502, "Failed to generate AI insight", "AI_SERVICE_ERROR", error);
    }
  }
}

export const aiService = new AiService();
