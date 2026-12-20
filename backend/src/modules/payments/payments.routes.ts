import { Router } from "express";
import { protect, requireActiveStatus, requireRole } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import { getEarnings, requestPayout } from "./payments.controller";
import { requestPayoutSchema } from "./payments.schema";

const router = Router();

router.use(protect, requireRole("freelancer", "vendor"));

router.get("/earnings", getEarnings);
router.post("/payouts", requireActiveStatus, validateBody(requestPayoutSchema), requestPayout);

export default router;
