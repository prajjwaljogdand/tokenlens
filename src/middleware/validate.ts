import { NextFunction, Request, Response } from "express";
import { ERROR_CODE } from "../constants/errors";
import { HTTP_STATUS } from "../constants/http";
import { ValidationSchemas, ApiError } from "../types/api.types";

export const validate =
  (schemas: ValidationSchemas) =>
  (req: Request, _res: Response, next: NextFunction): void => {
    if (schemas.params) {
      const parsed = schemas.params.safeParse(req.params);
      if (!parsed.success) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Invalid request params",
          ERROR_CODE.VALIDATION_ERROR,
          parsed.error.flatten()
        );
      }
      Object.assign(req.params, parsed.data as Record<string, unknown>);
    }

    if (schemas.query) {
      const parsed = schemas.query.safeParse(req.query);
      if (!parsed.success) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Invalid query params",
          ERROR_CODE.VALIDATION_ERROR,
          parsed.error.flatten()
        );
      }
      Object.assign(req.query as Record<string, unknown>, parsed.data as Record<string, unknown>);
    }

    if (schemas.body) {
      const parsed = schemas.body.safeParse(req.body ?? {});
      if (!parsed.success) {
        throw new ApiError(
          HTTP_STATUS.BAD_REQUEST,
          "Invalid request body",
          ERROR_CODE.VALIDATION_ERROR,
          parsed.error.flatten()
        );
      }
      req.body = parsed.data;
    }

    next();
  };
