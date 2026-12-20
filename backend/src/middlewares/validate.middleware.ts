import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { ApiError } from "../utils/ApiError";

export function validateBody<T>(schema: ZodType<T>) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return next(
        new ApiError(
          400,
          "Validation failed",
          "VALIDATION_ERROR",
          result.error.flatten().fieldErrors
        )
      );
    }
    req.body = result.data;
    next();
  };
}
