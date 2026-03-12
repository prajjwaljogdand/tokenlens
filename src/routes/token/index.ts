import { Router } from "express";
import { postTokenInsight } from "./controller";
import { validate } from "../../middleware/validate";
import { tokenInsightRequestSchema, tokenParamsSchema } from "../../types/token.types";

const router = Router();

router.post(
  "/token/:id/insight",
  validate({ params: tokenParamsSchema, body: tokenInsightRequestSchema.partial() }),
  postTokenInsight
);

export default router;
