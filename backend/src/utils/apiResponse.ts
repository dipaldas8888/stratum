import type { Response } from "express";

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
  [key: string]: unknown;
}

export interface ApiEnvelope<T> {
  data: T | null;
  error: {
    code: string;
    message: string;
    details?: unknown;
  } | null;
  meta: ApiMeta | null;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode = 200,
  meta: ApiMeta | null = null
): Response<ApiEnvelope<T>> {
  return res.status(statusCode).json({
    data,
    error: null,
    meta,
  });
}
