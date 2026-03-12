import { ErrorRequestHandler } from "express";
import { ZodError } from "zod";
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
        code: "VALIDATION_ERROR",
        details: err.flatten()
      }
    };
    res.status(400).json(body);
    return;
  }

  const body: ErrorResponse = {
    error: {
      message: "Internal server error",
      code: "INTERNAL_SERVER_ERROR"
    }
  };
  res.status(500).json(body);
};
