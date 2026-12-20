import type { NextFunction, Request, Response } from "express";
import env from "../config/env";
import { ApiError } from "../utils/ApiError";

interface MongoErrorLike extends Error {
  statusCode?: number;
  code?: string | number;
  path?: string;
  value?: unknown;
  keyValue?: Record<string, unknown>;
  errors?: Record<string, { message: string }>;
  details?: unknown;
}

export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`, "NOT_FOUND"));
}

export function errorHandler(
  err: MongoErrorLike,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  let statusCode = err.statusCode || 500;
  let code = typeof err.code === "string" ? err.code : "INTERNAL_ERROR";
  let message = err.message || "Internal Server Error";
  let details = err.details;

  if (err.name === "ValidationError" && err.errors) {
    statusCode = 400;
    code = "MONGOOSE_VALIDATION_ERROR";
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join(", ");
  } else if (err.name === "CastError") {
    statusCode = 400;
    code = "INVALID_ID";
    message = `Invalid ${err.path}: ${String(err.value)}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    code = "DUPLICATE_KEY";
    const field = Object.keys(err.keyValue || {})[0] || "field";
    message = `Duplicate value for ${field}`;
  }

  res.status(statusCode).json({
    data: null,
    error: {
      code,
      message,
      ...(details !== undefined && { details }),
      ...(env.nodeEnv === "development" && { stack: err.stack }),
    },
    meta: null,
  });
}
