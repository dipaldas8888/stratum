import { VendorMember } from "../../models/profile.model";
import { User } from "../../models/user.model";
import { Submission } from "../../models/work.model";
import { Wallet } from "../../models/finance.model";
import { ApiError } from "../../utils/ApiError";

export class VendorService {
  async getTeam(vendorId: string) {
    return VendorMember.find({ vendorId })
      .populate("freelancerId", "name email status")
      .sort({ createdAt: -1 })
      .lean();
  }

  async inviteMember(vendorId: string, email: string) {
    const existing = await VendorMember.findOne({ vendorId, inviteEmail: email.toLowerCase() });
    if (existing) {
      throw new ApiError(409, "Member already invited", "ALREADY_INVITED");
    }

    const freelancer = await User.findOne({
      email: email.toLowerCase(),
      role: "freelancer",
    }).lean();

    return VendorMember.create({
      vendorId,
      freelancerId: freelancer?._id,
      inviteEmail: email.toLowerCase(),
      status: freelancer ? "active" : "invited",
    });
  }

  async getStats(vendorId: string) {
    const members = await VendorMember.find({ vendorId, status: "active" }).lean();
    const memberIds = members
      .map((m) => m.freelancerId?.toString())
      .filter((id): id is string => Boolean(id));
    const userIds = [vendorId, ...memberIds];
    const [totalSubmissions, approvedSubmissions, wallet] = await Promise.all([
      Submission.countDocuments({ userId: { $in: userIds } }),
      Submission.countDocuments({ userId: { $in: userIds }, status: "approved" }),
      Wallet.findOne({ userId: vendorId }).lean(),
    ]);

    return {
      teamCount: members.length,
      totalSubmissions,
      approvedSubmissions,
      approvalRate: totalSubmissions > 0 ? Math.round((approvedSubmissions / totalSubmissions) * 100) : 0,
      wallet: wallet || { pendingBalance: 0, approvedBalance: 0, paidBalance: 0 },
    };
  }
}
