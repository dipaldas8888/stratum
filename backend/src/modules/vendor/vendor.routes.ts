import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import { getStats, getTeam, inviteMember } from "./vendor.controller";
import { inviteMemberSchema } from "./vendor.schema";

const router = Router();

router.use(protect, requireRole("vendor"));

router.get("/team", getTeam);
router.post("/team/invite", validateBody(inviteMemberSchema), inviteMember);
router.get("/stats", getStats);

export default router;
