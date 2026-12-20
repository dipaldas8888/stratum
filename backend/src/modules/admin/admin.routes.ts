import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  approvePayout,
  bulkAddTasks,
  createDataset,
  createProject,
  getOverview,
  listInquiries,
  listPayouts,
  listPendingSubmissions,
  listUsers,
  reviewSubmission,
  sendQuote,
  updateUserStatus,
} from "./admin.controller";
import {
  bulkTasksSchema,
  createDatasetSchema,
  createProjectSchema,
  createQuoteSchema,
  reviewSubmissionSchema,
  updateUserStatusSchema,
} from "./admin.schema";

const router = Router();

router.use(protect, requireRole("admin"));

router.get("/overview", getOverview);
router.get("/users", listUsers);
router.patch("/users/:id/status", validateBody(updateUserStatusSchema), updateUserStatus);
router.post("/projects", validateBody(createProjectSchema), createProject);
router.post("/tasks/bulk", validateBody(bulkTasksSchema), bulkAddTasks);
router.post("/datasets", validateBody(createDatasetSchema), createDataset);
router.get("/inquiries", listInquiries);
router.post("/inquiries/:id/quote", validateBody(createQuoteSchema), sendQuote);
router.get("/submissions", listPendingSubmissions);
router.post("/reviews", validateBody(reviewSubmissionSchema), reviewSubmission);
router.get("/payouts", listPayouts);
router.post("/payouts/:id/approve", approvePayout);

export default router;
