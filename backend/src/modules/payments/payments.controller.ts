import type { Response } from "express";
import type { AuthRequest } from "../../middlewares/auth.middleware";
import { sendSuccess } from "../../utils/apiResponse";
import { PaymentsService } from "./payments.service";

const paymentsService = new PaymentsService();

export async function getEarnings(req: AuthRequest, res: Response): Promise<void> {
  const result = await paymentsService.getEarnings(req.user!.sub);
  sendSuccess(res, result);
}

export async function requestPayout(req: AuthRequest, res: Response): Promise<void> {
  const payout = await paymentsService.requestPayout(
    req.user!.sub,
    req.body.amount,
    req.body.method
  );
  sendSuccess(res, payout, 201);
}
