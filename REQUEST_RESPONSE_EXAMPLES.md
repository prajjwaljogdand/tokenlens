# API Request/Response Examples

## HyperLiquid Daily PnL

### Daily PnL Request

```bash
curl -X GET "http://localhost:3000/api/hyperliquid/0x005844b2ffb2e122cf4244be7dbcb4f84924907c/pnl?start=2026-03-01&end=2026-03-12"
```

### Daily PnL Response

```json
{
  "wallet": "0x005844b2ffb2e122cf4244be7dbcb4f84924907c",
  "start": "2026-03-01",
  "end": "2026-03-12",
  "daily": [
    {
      "date": "2026-03-01",
      "realized_pnl_usd": 0,
      "unrealized_pnl_usd": 522795.04966117,
      "fees_usd": 0,
      "funding_usd": -0.4245,
      "net_pnl_usd": 522794.62516117,
      "equity_usd": 522794.62516117
    },
    {
      "date": "2026-03-02",
      "realized_pnl_usd": 0,
      "unrealized_pnl_usd": 629737.74275117,
      "fees_usd": 0,
      "funding_usd": 0.344666,
      "net_pnl_usd": 629738.08741717,
      "equity_usd": 1152532.71257834
    },
    {
      "date": "2026-03-03",
      "realized_pnl_usd": 0,
      "unrealized_pnl_usd": 500698.57134117,
      "fees_usd": 0,
      "funding_usd": 1.121024,
      "net_pnl_usd": 500699.69236517,
      "equity_usd": 1653232.40494351
    },
    {
      "date": "2026-03-04",
      "realized_pnl_usd": -0.001884,
      "unrealized_pnl_usd": 573327.65066117,
      "fees_usd": 0.00177264,
      "funding_usd": -0.974924,
      "net_pnl_usd": 573326.67208053,
      "equity_usd": 2226559.07702404
    },
    {
      "date": "2026-03-05",
      "realized_pnl_usd": 0,
      "unrealized_pnl_usd": 435962.13181037,
      "fees_usd": 0,
      "funding_usd": 1.882617,
      "net_pnl_usd": 435964.01442737,
      "equity_usd": 2662523.09145141
    },
    {
      "date": "2026-03-06",
      "realized_pnl_usd": 0,
      "unrealized_pnl_usd": 478539.37754877,
      "fees_usd": 0,
      "funding_usd": 1.82858,
      "net_pnl_usd": 478541.20612877,
      "equity_usd": 3141064.29758018
    },
    {
      "date": "2026-03-07",
      "realized_pnl_usd": 0,
      "unrealized_pnl_usd": 416003.18300837,
      "fees_usd": 0,
      "funding_usd": 1.837898,
      "net_pnl_usd": 416005.02090637,
      "equity_usd": 3557069.31848655
    },
    {
      "date": "2026-03-08",
      "realized_pnl_usd": 0,
      "unrealized_pnl_usd": 451749.87856877,
      "fees_usd": 0,
      "funding_usd": 1.819305,
      "net_pnl_usd": 451751.69787377,
      "equity_usd": 4008821.01636032
    },
    {
      "date": "2026-03-09",
      "realized_pnl_usd": 0,
      "unrealized_pnl_usd": 785899.73508117,
      "fees_usd": 0,
      "funding_usd": 0.933294,
      "net_pnl_usd": 785900.66837517,
      "equity_usd": 4794721.68473549
    },
    {
      "date": "2026-03-10",
      "realized_pnl_usd": 0,
      "unrealized_pnl_usd": 744509.68689717,
      "fees_usd": 0,
      "funding_usd": -0.123054,
      "net_pnl_usd": 744509.56384317,
      "equity_usd": 5539231.24857866
    },
    {
      "date": "2026-03-11",
      "realized_pnl_usd": 0,
      "unrealized_pnl_usd": 915516.36284077,
      "fees_usd": 0,
      "funding_usd": -2.117698,
      "net_pnl_usd": 915514.24514277,
      "equity_usd": 6454745.49372143
    },
    {
      "date": "2026-03-12",
      "realized_pnl_usd": 0,
      "unrealized_pnl_usd": 1000608.75894077,
      "fees_usd": 0,
      "funding_usd": -1.030802,
      "net_pnl_usd": 1000607.72813877,
      "equity_usd": 7455353.2218602
    }
  ],
  "summary": {
    "total_realized_usd": -0.001884,
    "total_unrealized_usd": 7455348.12911084,
    "total_fees_usd": 0.00177264,
    "total_funding_usd": 5.096406,
    "net_pnl_usd": 7455353.2218602
  },
  "diagnostics": {
    "data_source": "hyperliquid_api",
    "last_api_call": "2026-03-12T18:40:53.772Z",
    "notes": "Strict mode with paginated fills and daily close marking; fill lookback 120 days"
  }
}
```

## Token Insight (Chainlink)

### Chainlink Request

```bash
curl -X POST "http://localhost:3000/api/token/chainlink/insight" \
  -H "Content-Type: application/json" \
  -d '{"vs_currency":"usd","history_days":30}'
```

### Chainlink Response

```json
{
  "source": "coingecko",
  "token": {
    "id": "chainlink",
    "symbol": "link",
    "name": "Chainlink",
    "market_data": {
      "current_price_usd": 8.98,
      "market_cap_usd": 6361457432,
      "total_volume_usd": 300008181,
      "price_change_percentage_24h": -1.25988
    }
  },
  "insight": {
    "reasoning": "Chainlink's price shows slight short-term volatility with a minor 24h decline of -1.26%, but it maintains a strong market cap above $6.3 billion and substantial daily volume around $300 million, indicating solid liquidity and market interest. The recent price samples reflect minor fluctuations around the $9 mark, suggesting consolidation. Key risks include market-wide crypto downturns and competition in the oracle space. Catalysts include increased adoption of decentralized finance (DeFi) platforms relying on Chainlink's oracle services and potential network upgrades.",
    "sentiment": "Neutral",
    "confidence": 0.7,
    "key_risks": [
      "Overall crypto market volatility and bearish trends",
      "Competition from alternative oracle providers",
      "Regulatory uncertainties impacting DeFi and oracle services"
    ],
    "key_catalysts": [
      "Growing DeFi adoption requiring reliable oracle data",
      "Network upgrades improving scalability and security",
      "Partnerships expanding Chainlink's ecosystem"
    ]
  },
  "model": {
    "provider": "openai",
    "model": "gpt-4.1-mini"
  }
}
```

## Token Insight (HyperLiquid)

### HyperLiquid Token Request

```bash
curl -X POST "http://localhost:3000/api/token/hyperliquid/insight" \
  -H "Content-Type: application/json" \
  -d '{"vs_currency":"usd","history_days":30}'
```

### HyperLiquid Token Response

```json
{
  "source": "coingecko",
  "token": {
    "id": "hyperliquid",
    "symbol": "hype",
    "name": "Hyperliquid",
    "market_data": {
      "current_price_usd": 37.12,
      "market_cap_usd": 8848236360,
      "total_volume_usd": 386124729,
      "price_change_percentage_24h": 1.98145
    }
  },
  "insight": {
    "reasoning": "Hyperliquid (HYPE) shows a moderate positive price change of 1.98% in the last 24 hours with strong market cap (~8.85B USD) and high trading volume (~386M USD), indicating healthy liquidity and investor interest. Recent price samples show minor fluctuations but overall stability around 37 USD. These factors suggest a cautiously optimistic outlook.",
    "sentiment": "Bullish",
    "confidence": 0.75,
    "key_risks": [
      "Potential market-wide downturns affecting price",
      "Regulatory changes impacting crypto markets",
      "Volatility in trading volume leading to price instability"
    ],
    "key_catalysts": [
      "Sustained high trading volume supporting liquidity",
      "Positive price momentum over the last 24 hours",
      "Strong market capitalization indicating investor confidence"
    ]
  },
  "model": {
    "provider": "openai",
    "model": "gpt-4.1-mini"
  }
}
```
