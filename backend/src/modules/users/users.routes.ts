import { Router } from "express";
import { protect } from "../../middlewares/auth.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  addDocument,
  getMe,
  getNotifications,
  markNotificationRead,
  updateProfile,
} from "./users.controller";
import { updateProfileSchema, uploadDocumentSchema } from "./users.schema";

const router = Router();

router.use(protect);

router.get("/", getMe);
router.patch("/profile", validateBody(updateProfileSchema), updateProfile);
router.post("/documents", validateBody(uploadDocumentSchema), addDocument);
router.get("/notifications", getNotifications);
router.patch("/notifications/:id/read", markNotificationRead);

export default router;
