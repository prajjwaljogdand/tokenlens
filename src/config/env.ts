import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const EnvSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  APP_VERSION: z.string().default("1.0.0"),
  REDIS_URL: z.string().url().default("redis://localhost:6379"),
  COINGECKO_BASE_URL: z.string().url().default("https://api.coingecko.com/api/v3"),
  HYPERLIQUID_BASE_URL: z.string().url().default("https://api.hyperliquid.xyz"),
  OPENAI_API_KEY: z.string().optional(),
  OPENAI_MODEL: z.string().default("gpt-4o-mini"),
  REQUEST_TIMEOUT_MS: z.coerce.number().int().positive().default(15000),
  CACHE_INSIGHT_TTL_SECONDS: z.coerce.number().int().positive().default(3600),
  CACHE_PNL_TTL_SECONDS: z.coerce.number().int().positive().default(3600),
  PNL_LOOKBACK_DAYS: z.coerce.number().int().positive().default(120),
  PINO_LOG_LEVEL: z.string().default("info")
});

const parsed = EnvSchema.safeParse(process.env);

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
  throw new Error(`Invalid environment configuration: ${details}`);
}

export const env = parsed.data;
