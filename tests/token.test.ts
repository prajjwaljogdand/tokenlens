import request from "supertest";
import { app } from "../src/app";
import { aiService } from "../src/services/ai.service";
import { cacheService } from "../src/services/cache.service";
import { coingeckoService } from "../src/services/coingecko.service";

describe("POST /api/token/:id/insight", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns token insight with coingecko and AI output", async () => {
    jest.spyOn(cacheService, "getJson").mockResolvedValue(null);
    jest.spyOn(cacheService, "setJson").mockResolvedValue();
    jest.spyOn(coingeckoService, "getTokenData").mockResolvedValue({
      id: "chainlink",
      symbol: "link",
      name: "Chainlink",
      market_data: {
        current_price_usd: 7.23,
        market_cap_usd: 3500000000,
        total_volume_usd: 120000000,
        price_change_percentage_24h: -1.2
      },
      prices: []
    });
    jest.spyOn(aiService, "generateInsight").mockResolvedValue({
      reasoning: "Generic market comment",
      sentiment: "Neutral",
      confidence: 0.62
    });

    const response = await request(app).post("/api/token/chainlink/insight").send({
      vs_currency: "usd",
      history_days: 30
    });

    expect(response.status).toBe(200);
    expect(response.body.source).toBe("coingecko");
    expect(response.body.token.id).toBe("chainlink");
    expect(response.body.insight.sentiment).toBe("Neutral");
    expect(response.body.model.provider).toBe("openai");
  });

  it("returns cached response when insight exists", async () => {
    const cached = {
      createdAt: new Date().toISOString(),
      response: {
        source: "coingecko",
        token: {
          id: "chainlink",
          symbol: "link",
          name: "Chainlink",
          market_data: {
            current_price_usd: 1,
            market_cap_usd: 2,
            total_volume_usd: 3,
            price_change_percentage_24h: 4
          }
        },
        insight: {
          reasoning: "cached",
          sentiment: "Neutral"
        },
        model: {
          provider: "openai",
          model: "gpt-4o-mini"
        }
      }
    };

    jest.spyOn(cacheService, "getJson").mockResolvedValue(cached);
    const coingeckoSpy = jest.spyOn(coingeckoService, "getTokenData");

    const response = await request(app).post("/api/token/chainlink/insight").send({});

    expect(response.status).toBe(200);
    expect(response.body.insight.reasoning).toBe("cached");
    expect(coingeckoSpy).not.toHaveBeenCalled();
  });

  it("returns 400 for invalid body", async () => {
    const response = await request(app).post("/api/token/chainlink/insight").send({
      history_days: 1000
    });

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });
});
