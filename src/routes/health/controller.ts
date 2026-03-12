import { Request, Response } from "express";
import { env } from "../../config/env";
import { HealthResponse } from "../../types/api.types";

export const getHealth = (_req: Request, res: Response): void => {
  const response: HealthResponse = {
    service: "tokenlens",
    status: "ok",
    version: env.APP_VERSION
  };
  res.status(200).json(response);
};
