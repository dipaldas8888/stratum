import { User } from "../../models/user.model";
import {
  CompanyProfile,
  FreelancerProfile,
  VendorProfile,
  VerificationDocument,
} from "../../models/profile.model";
import { Notification } from "../../models/system.model";
import { ApiError } from "../../utils/ApiError";
import type { UserRole } from "../../middlewares/auth.middleware";

export class UsersService {
  async getMe(userId: string) {
    const user = await User.findById(userId).lean();
    if (!user) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }

    let profile: unknown = null;
    if (user.role === "freelancer") {
      profile = await FreelancerProfile.findOne({ userId }).lean();
    } else if (user.role === "vendor") {
      profile = await VendorProfile.findOne({ userId }).lean();
    } else if (user.role === "company") {
      profile = await CompanyProfile.findOne({ userId }).lean();
    }

    const documents = await VerificationDocument.find({ userId }).sort({ createdAt: -1 }).lean();
    return { user, profile, documents };
  }

  async updateProfile(userId: string, role: UserRole, payload: Record<string, unknown>) {
    if (role === "freelancer") {
      return FreelancerProfile.findOneAndUpdate(
        { userId },
        { $set: payload },
        { new: true, upsert: true }
      ).lean();
    }
    if (role === "vendor") {
      return VendorProfile.findOneAndUpdate(
        { userId },
        { $set: payload },
        { new: true, upsert: true }
      ).lean();
    }
    if (role === "company") {
      return CompanyProfile.findOneAndUpdate(
        { userId },
        { $set: payload },
        { new: true, upsert: true }
      ).lean();
    }
    throw new ApiError(400, "Admins do not have a role profile", "INVALID_ROLE");
  }

  async addDocument(
    userId: string,
    input: { type: "national_id" | "passport" | "business_registration" | "other"; fileKey: string }
  ) {
    return VerificationDocument.create({
      userId,
      type: input.type,
      fileKey: input.fileKey,
      status: "pending",
    });
  }

  async getNotifications(userId: string) {
    return Notification.find({ userId }).sort({ createdAt: -1 }).limit(50).lean();
  }

  async markNotificationRead(userId: string, notificationId: string) {
    const updated = await Notification.findOneAndUpdate(
      { _id: notificationId, userId },
      { $set: { readAt: new Date() } },
      { new: true }
    ).lean();
    if (!updated) {
      throw new ApiError(404, "Notification not found", "NOT_FOUND");
    }
    return updated;
  }
}
