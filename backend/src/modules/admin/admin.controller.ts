import type { Response } from "express";
import type { AuthRequest } from "../../middlewares/auth.middleware";
import { sendSuccess } from "../../utils/apiResponse";
import { AdminService } from "./admin.service";

const adminService = new AdminService();

export async function getOverview(_req: AuthRequest, res: Response): Promise<void> {
  const data = await adminService.getOverview();
  sendSuccess(res, data);
}

export async function listUsers(req: AuthRequest, res: Response): Promise<void> {
  const { items, meta } = await adminService.listUsers(req.query as Record<string, unknown>);
  sendSuccess(res, items, 200, meta);
}

export async function updateUserStatus(req: AuthRequest, res: Response): Promise<void> {
  const user = await adminService.updateUserStatus(
    req.user!.sub,
    String(req.params.id),
    req.body.status
  );
  sendSuccess(res, user);
}

export async function createProject(req: AuthRequest, res: Response): Promise<void> {
  const project = await adminService.createProject(req.user!.sub, req.body);
  sendSuccess(res, project, 201);
}

export async function bulkAddTasks(req: AuthRequest, res: Response): Promise<void> {
  const result = await adminService.bulkAddTasks(
    req.user!.sub,
    req.body.projectId,
    req.body.tasks
  );
  sendSuccess(res, result, 201);
}

export async function createDataset(req: AuthRequest, res: Response): Promise<void> {
  const dataset = await adminService.createDataset(req.user!.sub, req.body);
  sendSuccess(res, dataset, 201);
}

export async function listInquiries(_req: AuthRequest, res: Response): Promise<void> {
  const items = await adminService.listInquiries();
  sendSuccess(res, items);
}

export async function sendQuote(req: AuthRequest, res: Response): Promise<void> {
  const quote = await adminService.sendQuote(req.user!.sub, String(req.params.id), req.body);
  sendSuccess(res, quote, 201);
}

export async function listPendingSubmissions(_req: AuthRequest, res: Response): Promise<void> {
  const items = await adminService.listPendingSubmissions();
  sendSuccess(res, items);
}

export async function reviewSubmission(req: AuthRequest, res: Response): Promise<void> {
  const result = await adminService.reviewSubmission(req.user!.sub, req.body);
  sendSuccess(res, result, 201);
}

export async function listPayouts(_req: AuthRequest, res: Response): Promise<void> {
  const items = await adminService.listPayouts();
  sendSuccess(res, items);
}

export async function approvePayout(req: AuthRequest, res: Response): Promise<void> {
  const payout = await adminService.approvePayout(req.user!.sub, String(req.params.id));
  sendSuccess(res, payout);
}
