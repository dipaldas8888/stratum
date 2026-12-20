import env from "../../config/env";
import { User } from "../../models/user.model";
import { Project, Review, Submission, Task } from "../../models/work.model";
import { Dataset } from "../../models/dataset.model";
import { Inquiry, Order, Quote } from "../../models/commerce.model";
import { LedgerEntry, Payout, Wallet } from "../../models/finance.model";
import { AuditLog, Notification } from "../../models/system.model";
import { ApiError } from "../../utils/ApiError";
import { getPagination } from "../../utils/pagination";

export class AdminService {
  async getOverview() {
    const [
      totalUsers,
      activeProjects,
      reviewBacklog,
      pendingPayouts,
      paidOrders,
    ] = await Promise.all([
      User.countDocuments(),
      Project.countDocuments({ status: "active" }),
      Submission.countDocuments({ status: "pending_review" }),
      Payout.countDocuments({ status: "requested" }),
      Order.find({ status: { $in: ["paid", "delivered", "approved"] } }).select("amount").lean(),
    ]);

    const revenue = paidOrders.reduce((sum, o) => sum + (o.amount || 0), 0);
    return { totalUsers, activeProjects, reviewBacklog, pendingPayouts, revenue };
  }

  async listUsers(query: Record<string, unknown>) {
    const { page, limit, skip } = getPagination(query);
    const filter: Record<string, unknown> = {};
    if (query.role) filter.role = query.role;
    if (query.status) filter.status = query.status;

    const [items, total] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      User.countDocuments(filter),
    ]);

    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async updateUserStatus(
    actorId: string,
    targetUserId: string,
    status: "pending" | "active" | "suspended"
  ) {
    const user = await User.findByIdAndUpdate(
      targetUserId,
      { $set: { status } },
      { new: true }
    ).lean();

    if (!user) {
      throw new ApiError(404, "User not found", "USER_NOT_FOUND");
    }

    await AuditLog.create({
      actorId,
      action: "USER_STATUS_UPDATED",
      entity: "User",
      entityId: targetUserId,
      metadata: { status },
    });

    await Notification.create({
      userId: targetUserId,
      type: "account_status",
      title: `Account status: ${status}`,
      body: `Your account status has been updated to ${status}.`,
    });

    return user;
  }

  async createProject(actorId: string, input: Record<string, unknown>) {
    const project = await Project.create(input);
    await AuditLog.create({
      actorId,
      action: "PROJECT_CREATED",
      entity: "Project",
      entityId: project._id.toString(),
    });
    return project;
  }

  async bulkAddTasks(
    actorId: string,
    projectId: string,
    tasks: Array<{
      payload: Record<string, unknown>;
      isGoldStandard?: boolean;
      goldAnswer?: Record<string, unknown>;
    }>
  ) {
    const project = await Project.findById(projectId).lean();
    if (!project) {
      throw new ApiError(404, "Project not found", "PROJECT_NOT_FOUND");
    }

    const docs = tasks.map((t) => ({
      projectId: project._id,
      payload: t.payload,
      isGoldStandard: Boolean(t.isGoldStandard),
      goldAnswer: t.goldAnswer || null,
      status: "available" as const,
    }));

    const created = await Task.insertMany(docs);
    await AuditLog.create({
      actorId,
      action: "TASKS_BULK_CREATED",
      entity: "Project",
      entityId: projectId,
      metadata: { count: created.length },
    });
    return { insertedCount: created.length };
  }

  async createDataset(actorId: string, input: Record<string, unknown>) {
    const dataset = await Dataset.create({ ...input, status: "published" });
    await AuditLog.create({
      actorId,
      action: "DATASET_PUBLISHED",
      entity: "Dataset",
      entityId: dataset._id.toString(),
    });
    return dataset;
  }

  async listInquiries() {
    return Inquiry.find().sort({ createdAt: -1 }).limit(100).lean();
  }

  async sendQuote(
    actorId: string,
    inquiryId: string,
    input: { amount: number; terms: string; validUntil: string }
  ) {
    const inquiry = await Inquiry.findById(inquiryId);
    if (!inquiry) {
      throw new ApiError(404, "Inquiry not found", "INQUIRY_NOT_FOUND");
    }

    const quote = await Quote.create({
      inquiryId: inquiry._id,
      companyId: inquiry.companyId || null,
      amount: input.amount,
      terms: input.terms,
      validUntil: new Date(input.validUntil),
      status: "sent",
    });

    inquiry.status = "quoted";
    await inquiry.save();

    await AuditLog.create({
      actorId,
      action: "QUOTE_SENT",
      entity: "Quote",
      entityId: quote._id.toString(),
      metadata: { inquiryId, amount: input.amount },
    });

    return quote;
  }

  async listPendingSubmissions() {
    return Submission.find({ status: "pending_review" })
      .populate("projectId", "title rate")
      .populate("userId", "name email")
      .sort({ submittedAt: 1 })
      .limit(100)
      .lean();
  }

  async reviewSubmission(
    reviewerId: string,
    input: {
      submissionId: string;
      score: number;
      feedback?: string;
      decision: "approved" | "rejected";
    }
  ) {
    const submission = await Submission.findById(input.submissionId);
    if (!submission) {
      throw new ApiError(404, "Submission not found", "SUBMISSION_NOT_FOUND");
    }

    const review = await Review.create({
      submissionId: submission._id,
      reviewerId,
      score: input.score,
      feedback: input.feedback || "",
      decision: input.decision,
    });

    submission.status = input.decision;
    await submission.save();

    const task = await Task.findById(submission.taskId);
    if (task) {
      task.status = input.decision;
      await task.save();
    }

    const project = await Project.findById(submission.projectId).lean();
    const gross = project?.rate || 0;

    if (gross > 0) {
      if (input.decision === "approved") {
        const fee = Number(((gross * env.platformFeePercent) / 100).toFixed(2));
        const net = Number((gross - fee).toFixed(2));

        await Wallet.findOneAndUpdate(
          { userId: submission.userId },
          { $inc: { pendingBalance: -gross, approvedBalance: net } },
          { upsert: true }
        );

        await LedgerEntry.create({
          userId: submission.userId,
          type: "fee",
          amount: -fee,
          refType: "review",
          refId: review._id.toString(),
          note: `Platform fee (${env.platformFeePercent}%)`,
        });
      } else {
        await Wallet.findOneAndUpdate(
          { userId: submission.userId },
          { $inc: { pendingBalance: -gross } }
        );
        await LedgerEntry.create({
          userId: submission.userId,
          type: "adjustment",
          amount: -gross,
          refType: "review",
          refId: review._id.toString(),
          note: "Submission rejected reversal",
        });
      }
    }

    await Notification.create({
      userId: submission.userId,
      type: "submission_review",
      title: `Submission ${input.decision}`,
      body: input.feedback || `Your submission was ${input.decision} (score: ${input.score}).`,
    });

    return { review, submission };
  }

  async listPayouts() {
    return Payout.find()
      .populate("userId", "name email role")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();
  }

  async approvePayout(actorId: string, payoutId: string) {
    const payout = await Payout.findById(payoutId);
    if (!payout) {
      throw new ApiError(404, "Payout not found", "PAYOUT_NOT_FOUND");
    }
    if (payout.status !== "requested") {
      throw new ApiError(400, "Payout already processed", "PAYOUT_ALREADY_PROCESSED");
    }

    payout.status = "paid";
    payout.processedAt = new Date();
    await payout.save();

    await Wallet.findOneAndUpdate(
      { userId: payout.userId },
      { $inc: { paidBalance: payout.amount } },
      { upsert: true }
    );

    await AuditLog.create({
      actorId,
      action: "PAYOUT_APPROVED",
      entity: "Payout",
      entityId: payoutId,
      metadata: { amount: payout.amount },
    });

    await Notification.create({
      userId: payout.userId,
      type: "payout",
      title: "Payout approved",
      body: `Your payout of $${payout.amount} has been approved and processed.`,
    });

    return payout;
  }
}
