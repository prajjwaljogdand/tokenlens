import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
import { ERROR_CODE } from "../constants/errors";
import { HTTP_STATUS } from "../constants/http";
import { ApiError, ErrorResponse } from "../types/api.types";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof ApiError) {
    const body: ErrorResponse = {
      error: {
        message: err.message,
        code: err.code,
        details: err.details
      }
    };
    res.status(err.statusCode).json(body);
    return;
  }

  if (err instanceof ZodError) {
    const body: ErrorResponse = {
      error: {
        message: "Validation failed",
        code: ERROR_CODE.VALIDATION_ERROR,
        details: err.flatten()
      }
    };
    res.status(HTTP_STATUS.BAD_REQUEST).json(body);
    return;
  }

  const body: ErrorResponse = {
    error: {
      message: "Internal server error",
      code: ERROR_CODE.INTERNAL_SERVER_ERROR
    }
  };
  res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json(body);
};
