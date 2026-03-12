# Token Insight & Analytics API

Backend API built with Node.js, Express, and TypeScript for:
- service health checks
- token market insight generation using CoinGecko + OpenAI
- strict daily PnL analytics for HyperLiquid wallets

## Tech Stack

- Node.js + Express + TypeScript
- Validation and safety: Zod, CORS, Pino
- External APIs: Axios
- Precision math: decimal.js, bignumber.js
- Cache: Redis
- Process manager: PM2
- Tests: Jest + Supertest
- Containerization: Docker + Docker Compose

## Quick Start (Docker Preferred)

1. Copy environment file:
   ```bash
   cp .env.example .env
   ```
2. Set `OPENAI_API_KEY` in `.env`.
3. Start API + Redis:
   ```bash
   docker compose up --build
   ```
4. API base URL:
   - `http://localhost:3000`

## Local Development (Without Docker)

1. Install dependencies:
   ```bash
   npm install
   ```
2. Start Redis locally and ensure `REDIS_URL` is valid in `.env`.
3. Run dev server:
   ```bash
   npm run dev
   ```

## API Endpoints

### 1) Health

`GET /api/health`

Example response:
```json
{
  "service": "tokenlens",
  "status": "ok",
  "version": "1.0.0"
}
```

### 2) Token Insight

`POST /api/token/:id/insight`

Request body (optional):
```json
{
  "vs_currency": "usd",
  "history_days": 30
}
```

Behavior:
- Fetches token metadata and market chart from CoinGecko
- Generates structured prompt and calls OpenAI
- Parses and validates AI JSON output
- Caches response in Redis for 1 hour

### 3) HyperLiquid Wallet Daily PnL

`GET /api/hyperliquid/:wallet/pnl?start=YYYY-MM-DD&end=YYYY-MM-DD`

Behavior:
- Validates wallet and date range
- Fetches paginated fills from HyperLiquid `/info` endpoint
- Computes per-day:
  - realized pnl
  - unrealized pnl via position reconstruction and daily close marking
  - fees and funding
  - net pnl and rolling equity
- Caches computed result in Redis

## Running Tests

```bash
npm test
```

## Build and Run (Production Style)

```bash
npm run build
npm run start:pm2
```

## Postman Collection

Import:
- `postman/tokenlens-api.postman_collection.json`

Variables included:
- `baseUrl`
- `tokenId`
- `wallet`
- `start`
- `end`

## Security and Secrets

- API keys are loaded from environment variables only.
- Do not commit `.env`.
- Use `.env.example` as template for local setup.

## Notes

- HyperLiquid funding endpoint availability may vary by account/activity.
- PnL calculations use precision-safe decimal arithmetic.
