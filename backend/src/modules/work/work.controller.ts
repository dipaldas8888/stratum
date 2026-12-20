import type { Response } from "express";
import type { AuthRequest } from "../../middlewares/auth.middleware";
import { sendSuccess } from "../../utils/apiResponse";
import { WorkService } from "./work.service";

const workService = new WorkService();

export async function listProjects(req: AuthRequest, res: Response): Promise<void> {
  const { items, meta } = await workService.listProjects(req.query as Record<string, unknown>);
  sendSuccess(res, items, 200, meta);
}

export async function applyToProject(req: AuthRequest, res: Response): Promise<void> {
  const result = await workService.applyToProject(String(req.params.id), req.user!.sub);
  sendSuccess(res, result);
}

export async function attemptTest(req: AuthRequest, res: Response): Promise<void> {
  const result = await workService.attemptTest(
    String(req.params.id),
    req.user!.sub,
    req.body.answers
  );
  sendSuccess(res, result, 201);
}

export async function listAvailableTasks(req: AuthRequest, res: Response): Promise<void> {
  const { items, meta } = await workService.listAvailableTasks(
    req.query as Record<string, unknown>
  );
  sendSuccess(res, items, 200, meta);
}

export async function listMyTasks(req: AuthRequest, res: Response): Promise<void> {
  const items = await workService.listMyTasks(req.user!.sub);
  sendSuccess(res, items);
}

export async function claimTask(req: AuthRequest, res: Response): Promise<void> {
  const task = await workService.claimTask(String(req.params.id), req.user!.sub);
  sendSuccess(res, task);
}

export async function submitTask(req: AuthRequest, res: Response): Promise<void> {
  const submission = await workService.submitTask(
    String(req.params.id),
    req.user!.sub,
    req.body.answer
  );
  sendSuccess(res, submission, 201);
}
