import { Router } from "express";
import { protect, requireActiveStatus, requireRole } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  applyToProject,
  attemptTest,
  claimTask,
  listAvailableTasks,
  listMyTasks,
  listProjects,
  submitTask,
} from "./work.controller";
import { attemptTestSchema, submitTaskSchema } from "./work.schema";

const router = Router();

router.get("/projects", protect, listProjects);
router.post(
  "/projects/:id/apply",
  protect,
  requireRole("freelancer", "vendor"),
  requireActiveStatus,
  applyToProject
);
router.post(
  "/tests/:id/attempt",
  protect,
  requireRole("freelancer", "vendor"),
  requireActiveStatus,
  validateBody(attemptTestSchema),
  attemptTest
);

router.get(
  "/tasks/available",
  protect,
  requireRole("freelancer", "vendor"),
  requireActiveStatus,
  listAvailableTasks
);
router.get("/tasks/mine", protect, requireRole("freelancer", "vendor"), listMyTasks);
router.post(
  "/tasks/:id/claim",
  protect,
  requireRole("freelancer", "vendor"),
  requireActiveStatus,
  claimTask
);
router.post(
  "/tasks/:id/submit",
  protect,
  requireRole("freelancer", "vendor"),
  requireActiveStatus,
  validateBody(submitTaskSchema),
  submitTask
);

export default router;
