import crypto from "crypto";
import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";
import env from "../../config/env";
import { ApiError } from "../../utils/ApiError";
import type { AuthTokenPayload, UserRole } from "../../middlewares/auth.middleware";
import { AuthRepository } from "./auth.repository";

const authRepo = new AuthRepository();

function signAccessToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.jwtAccessSecret, {
    expiresIn: env.jwtAccessExpiresIn as SignOptions["expiresIn"],
  });
}

function signRefreshToken(payload: AuthTokenPayload): string {
  return jwt.sign(payload, env.jwtRefreshSecret, {
    expiresIn: env.jwtRefreshExpiresIn as SignOptions["expiresIn"],
  });
}

export class AuthService {
  async register(input: { name: string; email: string; password: string; role: Exclude<UserRole, "admin"> }) {
    const existing = await authRepo.findByEmail(input.email);
    if (existing) {
      throw new ApiError(409, "An account with this email already exists", "EMAIL_EXISTS");
    }

    const emailVerificationToken = crypto.randomBytes(24).toString("hex");
    const user = await authRepo.createUserWithRoleProfile({
      name: input.name,
      email: input.email,
      passwordHash: input.password,
      role: input.role,
      emailVerificationToken,
    });

    return {
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
      // Returned in dev so verification can be tested without an external SMTP server
      ...(env.nodeEnv !== "production" && { verificationToken: emailVerificationToken }),
    };
  }

  async login(input: { email: string; password: string }) {
    const user = await authRepo.findByEmail(input.email, true);
    if (!user || !(await user.comparePassword(input.password))) {
      throw new ApiError(401, "Invalid email or password", "INVALID_CREDENTIALS");
    }

    if (!user.emailVerifiedAt) {
      throw new ApiError(403, "Please verify your email before logging in", "EMAIL_NOT_VERIFIED");
    }

    if (user.status === "suspended") {
      throw new ApiError(403, "Your account has been suspended", "ACCOUNT_SUSPENDED");
    }

    const payload: AuthTokenPayload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      status: user.status,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await user.save();

    return {
      accessToken,
      refreshToken,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    };
  }

  async refresh(rawRefreshToken?: string) {
    if (!rawRefreshToken) {
      throw new ApiError(401, "Refresh token missing", "NO_REFRESH_TOKEN");
    }

    let decoded: AuthTokenPayload;
    try {
      decoded = jwt.verify(rawRefreshToken, env.jwtRefreshSecret) as AuthTokenPayload;
    } catch {
      throw new ApiError(401, "Invalid or expired refresh token", "INVALID_REFRESH_TOKEN");
    }

    const user = await authRepo.findById(decoded.sub, true);
    if (!user || !user.refreshTokenHash) {
      throw new ApiError(401, "Session revoked", "SESSION_REVOKED");
    }

    const matches = await bcrypt.compare(rawRefreshToken, user.refreshTokenHash);
    if (!matches) {
      throw new ApiError(401, "Refresh token mismatch", "REFRESH_MISMATCH");
    }

    const payload: AuthTokenPayload = {
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
      status: user.status,
    };

    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);
    user.refreshTokenHash = await bcrypt.hash(refreshToken, 10);
    await user.save();

    return {
      accessToken,
      refreshToken,
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role,
        status: user.status,
      },
    };
  }

  async logout(userId?: string) {
    if (userId) {
      const user = await authRepo.findById(userId, true);
      if (user) {
        user.refreshTokenHash = null;
        await user.save();
      }
    }
    return { loggedOut: true };
  }

  async verifyEmail(token: string) {
    const user = await authRepo.findByVerificationToken(token);
    if (!user) {
      throw new ApiError(400, "Invalid or expired verification token", "INVALID_TOKEN");
    }
    user.emailVerifiedAt = new Date();
    user.emailVerificationToken = null;
    await user.save();
    return { verified: true };
  }

  async forgotPassword(email: string) {
    const user = await authRepo.findByEmail(email, true);
    if (!user) {
      return { sent: true };
    }
    const resetToken = crypto.randomBytes(24).toString("hex");
    user.passwordResetToken = resetToken;
    user.passwordResetExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();
    return {
      sent: true,
      ...(env.nodeEnv !== "production" && { resetToken }),
    };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await authRepo.findByResetToken(token);
    if (!user) {
      throw new ApiError(400, "Invalid or expired reset token", "INVALID_TOKEN");
    }
    user.passwordHash = newPassword;
    user.passwordResetToken = null;
    user.passwordResetExpiresAt = null;
    user.refreshTokenHash = null;
    await user.save();
    return { reset: true };
  }
}
