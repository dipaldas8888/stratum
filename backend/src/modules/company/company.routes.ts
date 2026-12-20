import { Router } from "express";
import { protect, requireRole } from "../../middlewares/auth.middleware";
import { publicInquiryRateLimiter } from "../../middlewares/rateLimit.middleware";
import { validateBody } from "../../middlewares/validate.middleware";
import {
  acceptQuote,
  downloadOrder,
  getCompanyInquiries,
  getCompanyOrders,
  getCompanyQuotes,
  submitPublicInquiry,
} from "./company.controller";
import { createInquirySchema } from "./company.schema";

const router = Router();

// Public inquiry endpoint
router.post("/inquiries", publicInquiryRateLimiter, validateBody(createInquirySchema), submitPublicInquiry);

// Authenticated company endpoints
router.get("/company/inquiries", protect, requireRole("company"), getCompanyInquiries);
router.get("/company/quotes", protect, requireRole("company"), getCompanyQuotes);
router.post("/quotes/:id/accept", protect, requireRole("company"), acceptQuote);
router.get("/company/orders", protect, requireRole("company"), getCompanyOrders);
router.get("/company/orders/:id/download", protect, requireRole("company"), downloadOrder);

export default router;
