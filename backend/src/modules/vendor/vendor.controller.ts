import type { Response } from "express";
import type { AuthRequest } from "../../middlewares/auth.middleware";
import { sendSuccess } from "../../utils/apiResponse";
import { VendorService } from "./vendor.service";

const vendorService = new VendorService();

export async function getTeam(req: AuthRequest, res: Response): Promise<void> {
  const members = await vendorService.getTeam(req.user!.sub);
  sendSuccess(res, members);
}

export async function inviteMember(req: AuthRequest, res: Response): Promise<void> {
  const member = await vendorService.inviteMember(req.user!.sub, req.body.email);
  sendSuccess(res, member, 201);
}

export async function getStats(req: AuthRequest, res: Response): Promise<void> {
  const stats = await vendorService.getStats(req.user!.sub);
  sendSuccess(res, stats);
}
