import cors from "cors";
import express, { NextFunction, Request, Response } from "express";
import pino from "pino";
import pinoHttp from "pino-http";
import { env } from "./config/env";
import { ERROR_CODE } from "./constants/errors";
import { HTTP_STATUS } from "./constants/http";
import healthRoutes from "./routes/health";

import { errorHandler } from "./middleware/errorHandler";
import { ApiError } from "./types/api.types";

const logger = pino({
  level: env.PINO_LOG_LEVEL
});

export const app = express();

app.use(pinoHttp({ logger }));
app.use(cors());
app.use(express.json());

app.use("/api", healthRoutes);


app.use((_req: Request, _res: Response, next: NextFunction) => {
  next(new ApiError(HTTP_STATUS.NOT_FOUND, "Route not found", ERROR_CODE.NOT_FOUND));
});

app.use(errorHandler);
