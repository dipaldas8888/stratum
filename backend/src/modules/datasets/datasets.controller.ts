import type { Request, Response } from "express";
import type { AuthRequest } from "../../middlewares/auth.middleware";
import { sendSuccess } from "../../utils/apiResponse";
import { DatasetsService } from "./datasets.service";

const datasetsService = new DatasetsService();

export async function listDatasets(req: Request, res: Response): Promise<void> {
  const { items, meta } = await datasetsService.listPublic(req.query as Record<string, unknown>);
  sendSuccess(res, items, 200, meta);
}

export async function getDataset(req: Request, res: Response): Promise<void> {
  const dataset = await datasetsService.getById(String(req.params.id));
  sendSuccess(res, dataset);
}

export async function orderDataset(req: AuthRequest, res: Response): Promise<void> {
  const order = await datasetsService.orderDataset(String(req.params.id), req.user!.sub);
  sendSuccess(res, order, 201);
}
