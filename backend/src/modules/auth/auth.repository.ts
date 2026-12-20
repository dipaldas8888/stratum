import { User, type UserDocument } from "../../models/user.model";
import {
  CompanyProfile,
  FreelancerProfile,
  VendorProfile,
} from "../../models/profile.model";
import { Wallet } from "../../models/finance.model";
import type { UserRole } from "../../middlewares/auth.middleware";

export class AuthRepository {
  findByEmail(email: string, includeSecrets = false): Promise<UserDocument | null> {
    const query = User.findOne({ email: email.toLowerCase() });
    if (includeSecrets) {
      query.select("+passwordHash +refreshTokenHash +emailVerificationToken +passwordResetToken +passwordResetExpiresAt");
    }
    return query.exec();
  }

  findById(id: string, includeRefreshHash = false): Promise<UserDocument | null> {
    const query = User.findById(id);
    if (includeRefreshHash) {
      query.select("+refreshTokenHash");
    }
    return query.exec();
  }

  findByVerificationToken(token: string): Promise<UserDocument | null> {
    return User.findOne({ emailVerificationToken: token }).select("+emailVerificationToken").exec();
  }

  findByResetToken(token: string): Promise<UserDocument | null> {
    return User.findOne({
      passwordResetToken: token,
      passwordResetExpiresAt: { $gt: new Date() },
    })
      .select("+passwordResetToken +passwordResetExpiresAt")
      .exec();
  }

  async createUserWithRoleProfile(data: {
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    emailVerificationToken: string;
  }): Promise<UserDocument> {
    const user = await User.create({
      name: data.name,
      email: data.email,
      passwordHash: data.passwordHash,
      role: data.role,
      status: "pending",
      emailVerificationToken: data.emailVerificationToken,
    });

    if (data.role === "freelancer") {
      await FreelancerProfile.create({ userId: user._id, fullName: data.name });
      await Wallet.create({ userId: user._id });
    } else if (data.role === "vendor") {
      await VendorProfile.create({ userId: user._id, companyName: data.name });
      await Wallet.create({ userId: user._id });
    } else if (data.role === "company") {
      await CompanyProfile.create({
        userId: user._id,
        companyName: data.name,
        contactPerson: data.name,
      });
    }

    return user;
  }
}
