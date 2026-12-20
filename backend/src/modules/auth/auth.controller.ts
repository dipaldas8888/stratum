import type { Request, Response } from "express";
import env from "../../config/env";
import { sendSuccess } from "../../utils/apiResponse";
import type { AuthRequest } from "../../middlewares/auth.middleware";
import { AuthService } from "./auth.service";

const authService = new AuthService();

function setAuthCookies(res: Response, accessToken: string, refreshToken: string): void {
  const isProd = env.nodeEnv === "production";
  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    maxAge: 15 * 60 * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
}

function clearAuthCookies(res: Response): void {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
}

export async function register(req: Request, res: Response): Promise<void> {
  const result = await authService.register(req.body);
  sendSuccess(res, result, 201);
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await authService.login(req.body);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  sendSuccess(res, { user: result.user, accessToken: result.accessToken });
}

export async function refresh(req: Request, res: Response): Promise<void> {
  const rawToken = req.cookies?.refreshToken as string | undefined;
  const result = await authService.refresh(rawToken);
  setAuthCookies(res, result.accessToken, result.refreshToken);
  sendSuccess(res, { user: result.user, accessToken: result.accessToken });
}

export async function logout(req: AuthRequest, res: Response): Promise<void> {
  const result = await authService.logout(req.user?.sub);
  clearAuthCookies(res);
  sendSuccess(res, result);
}

export async function verifyEmail(req: Request, res: Response): Promise<void> {
  const result = await authService.verifyEmail(req.body.token);
  sendSuccess(res, result);
}

export async function forgotPassword(req: Request, res: Response): Promise<void> {
  const result = await authService.forgotPassword(req.body.email);
  sendSuccess(res, result);
}

export async function resetPassword(req: Request, res: Response): Promise<void> {
  const result = await authService.resetPassword(req.body.token, req.body.password);
  sendSuccess(res, result);
}
