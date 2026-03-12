import request from "supertest";
import { app } from "../src/app";
import { cacheService } from "../src/services/cache.service";
import { hyperliquidService } from "../src/services/hyperliquid.service";

describe("GET /api/hyperliquid/:wallet/pnl", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns strict daily pnl response", async () => {
    const sampleResponse = {
      wallet: "0x1111111111111111111111111111111111111111",
      start: "2025-08-01",
      end: "2025-08-02",
      daily: [
        {
          date: "2025-08-01",
          realized_pnl_usd: 120.5,
          unrealized_pnl_usd: -15.3,
          fees_usd: 2.1,
          funding_usd: -0.5,
          net_pnl_usd: 102.6,
          equity_usd: 102.6
        }
      ],
      summary: {
        total_realized_usd: 120.5,
        total_unrealized_usd: -15.3,
        total_fees_usd: 2.1,
        total_funding_usd: -0.5,
        net_pnl_usd: 102.6
      },
      diagnostics: {
        data_source: "hyperliquid_api",
        last_api_call: "2025-09-22T12:00:00.000Z",
        notes: "strict mode"
      }
    };

    jest.spyOn(cacheService, "getJson").mockResolvedValue(null);
    jest.spyOn(cacheService, "setJson").mockResolvedValue();
    jest.spyOn(hyperliquidService, "getDailyPnl").mockResolvedValue(sampleResponse);

    const response = await request(app).get(
      "/api/hyperliquid/0x1111111111111111111111111111111111111111/pnl?start=2025-08-01&end=2025-08-02"
    );

    expect(response.status).toBe(200);
    expect(response.body.wallet).toBe("0x1111111111111111111111111111111111111111");
    expect(response.body.summary.net_pnl_usd).toBe(102.6);
  });

  it("returns cached pnl response when available", async () => {
    const cached = {
      wallet: "0x1111111111111111111111111111111111111111",
      start: "2025-08-01",
      end: "2025-08-01",
      daily: [],
      summary: {
        total_realized_usd: 0,
        total_unrealized_usd: 0,
        total_fees_usd: 0,
        total_funding_usd: 0,
        net_pnl_usd: 0
      },
      diagnostics: {
        data_source: "hyperliquid_api",
        last_api_call: new Date().toISOString(),
        notes: "cached"
      }
    };

    jest.spyOn(cacheService, "getJson").mockResolvedValue(cached);
    const serviceSpy = jest.spyOn(hyperliquidService, "getDailyPnl");

    const response = await request(app).get(
      "/api/hyperliquid/0x1111111111111111111111111111111111111111/pnl?start=2025-08-01&end=2025-08-01"
    );

    expect(response.status).toBe(200);
    expect(serviceSpy).not.toHaveBeenCalled();
    expect(response.body.diagnostics.notes).toBe("cached");
  });

  it("returns 400 for invalid wallet", async () => {
    const response = await request(app).get("/api/hyperliquid/invalid/pnl?start=2025-08-01&end=2025-08-01");

    expect(response.status).toBe(400);
    expect(response.body.error.code).toBe("VALIDATION_ERROR");
  });
});
