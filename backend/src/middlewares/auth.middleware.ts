import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import env from "../config/env";
import { ApiError } from "../utils/ApiError";

export type UserRole = "freelancer" | "vendor" | "company" | "admin";
export type UserStatus = "pending" | "active" | "suspended";

export interface AuthTokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}

export interface AuthRequest extends Request {
  user?: AuthTokenPayload;
}

export function protect(req: AuthRequest, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  const bearerToken =
    authHeader && authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  const token = (req.cookies?.accessToken as string | undefined) || bearerToken;

  if (!token) {
    return next(new ApiError(401, "Authentication required", "UNAUTHORIZED"));
  }

  try {
    const decoded = jwt.verify(token, env.jwtAccessSecret) as AuthTokenPayload;
    if (decoded.status === "suspended") {
      return next(new ApiError(403, "Account is suspended", "ACCOUNT_SUSPENDED"));
    }
    req.user = decoded;
    return next();
  } catch {
    return next(new ApiError(401, "Invalid or expired token", "INVALID_TOKEN"));
  }
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new ApiError(401, "Authentication required", "UNAUTHORIZED"));
    }
    if (!roles.includes(req.user.role)) {
      return next(new ApiError(403, "Insufficient permissions", "FORBIDDEN"));
    }
    return next();
  };
}

export function requireActiveStatus(req: AuthRequest, _res: Response, next: NextFunction): void {
  if (!req.user) {
    return next(new ApiError(401, "Authentication required", "UNAUTHORIZED"));
  }
  if (req.user.status !== "active") {
    return next(
      new ApiError(
        403,
        "Account must be approved and active to perform this action",
        "ACCOUNT_NOT_ACTIVE"
      )
    );
  }
  return next();
}
