import { NextFunction, Request, Response } from "express";
import { ValidationSchemas, ApiError } from "../types/api.types";

export const validate =
  (schemas: ValidationSchemas) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        throw new ApiError(400, "Invalid request params", "VALIDATION_ERROR", parsed.error.flatten());
      }
      Object.assign(req.params, parsed.data as Record<string, unknown>);
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        throw new ApiError(400, "Invalid query params", "VALIDATION_ERROR", parsed.error.flatten());
      }
      Object.assign(req.query as Record<string, unknown>, parsed.data as Record<string, unknown>);
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body ?? {});
      if (!parsed.success) {
        throw new ApiError(400, "Invalid request body", "VALIDATION_ERROR", parsed.error.flatten());
      }
      req.body = parsed.data;
    }

    next();
  };
