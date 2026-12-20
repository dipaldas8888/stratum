import type { Response } from "express";
import type { AuthRequest } from "../../middlewares/auth.middleware";
import { sendSuccess } from "../../utils/apiResponse";
import { UsersService } from "./users.service";

const usersService = new UsersService();

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  const result = await usersService.getMe(req.user!.sub);
  sendSuccess(res, result);
}

export async function updateProfile(req: AuthRequest, res: Response): Promise<void> {
  const profile = await usersService.updateProfile(req.user!.sub, req.user!.role, req.body);
  sendSuccess(res, profile);
}

export async function addDocument(req: AuthRequest, res: Response): Promise<void> {
  const doc = await usersService.addDocument(req.user!.sub, req.body);
  sendSuccess(res, doc, 201);
}

export async function getNotifications(req: AuthRequest, res: Response): Promise<void> {
  const items = await usersService.getNotifications(req.user!.sub);
  sendSuccess(res, items);
}

export async function markNotificationRead(req: AuthRequest, res: Response): Promise<void> {
  const item = await usersService.markNotificationRead(req.user!.sub, String(req.params.id));
  sendSuccess(res, item);
}
