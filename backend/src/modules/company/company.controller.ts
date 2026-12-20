import type { Request, Response } from "express";
import type { AuthRequest } from "../../middlewares/auth.middleware";
import { sendSuccess } from "../../utils/apiResponse";
import { CompanyService } from "./company.service";

const companyService = new CompanyService();

export async function submitPublicInquiry(req: AuthRequest, res: Response): Promise<void> {
  const inquiry = await companyService.submitInquiry(req.body, req.user?.sub);
  sendSuccess(res, inquiry, 201);
}

export async function getCompanyInquiries(req: AuthRequest, res: Response): Promise<void> {
  const items = await companyService.getMyInquiries(req.user!.sub);
  sendSuccess(res, items);
}

export async function getCompanyQuotes(req: AuthRequest, res: Response): Promise<void> {
  const items = await companyService.getMyQuotes(req.user!.sub);
  sendSuccess(res, items);
}

export async function acceptQuote(req: AuthRequest, res: Response): Promise<void> {
  const result = await companyService.acceptQuote(String(req.params.id), req.user!.sub);
  sendSuccess(res, result, 201);
}

export async function getCompanyOrders(req: AuthRequest, res: Response): Promise<void> {
  const items = await companyService.getMyOrders(req.user!.sub);
  sendSuccess(res, items);
}

export async function downloadOrder(req: Request, res: Response): Promise<void> {
  const authReq = req as AuthRequest;
  const result = await companyService.getOrderDownloadLink(
    String(req.params.id),
    authReq.user!.sub
  );
  sendSuccess(res, result);
}
