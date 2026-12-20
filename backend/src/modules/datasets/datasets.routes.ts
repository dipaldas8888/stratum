import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware";
import { getDataset, listDatasets, orderDataset } from "./datasets.controller";

const router = Router();

router.get("/", listDatasets);
router.get("/:id", getDataset);
router.post("/:id/order", protect, requireRole("company"), orderDataset);

export default router;
