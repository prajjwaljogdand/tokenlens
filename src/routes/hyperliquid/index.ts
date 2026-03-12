import { Router } from "express";
import { getWalletPnl } from "./controller";
import { validate } from "../../middleware/validate";
import { hyperliquidParamsSchema, hyperliquidQuerySchema } from "../../types/hyperliquid.types";

const router = Router();

router.get(
  "/hyperliquid/:wallet/pnl",
  validate({ params: hyperliquidParamsSchema, query: hyperliquidQuerySchema }),
  getWalletPnl
);

export default router;
