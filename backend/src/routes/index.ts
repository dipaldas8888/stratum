import { Router } from "express";
import healthRoutes from "./health.routes";
import authRoutes from "../modules/auth/auth.routes";
import usersRoutes from "../modules/users/users.routes";
import workRoutes from "../modules/work/work.routes";
import vendorRoutes from "../modules/vendor/vendor.routes";
import datasetsRoutes from "../modules/datasets/datasets.routes";
import companyRoutes from "../modules/company/company.routes";
import paymentsRoutes from "../modules/payments/payments.routes";
import adminRoutes from "../modules/admin/admin.routes";

const router = Router();

router.use("/health", healthRoutes);
router.use("/auth", authRoutes);
router.use("/me", usersRoutes);
router.use("/me", paymentsRoutes);
router.use("/vendor", vendorRoutes);
router.use("/datasets", datasetsRoutes);
router.use("/admin", adminRoutes);
router.use("/", workRoutes);
router.use("/", companyRoutes);

export default router;
