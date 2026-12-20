import {
  Project,
  QualificationTest,
  Submission,
  Task,
  TestAttempt,
} from "../../models/work.model";
import { Wallet, LedgerEntry } from "../../models/finance.model";
import { ApiError } from "../../utils/ApiError";
import { getPagination } from "../../utils/pagination";

export class WorkService {
  async listProjects(query: Record<string, unknown>) {
    const { page, limit, skip } = getPagination(query);
    const filter: Record<string, unknown> = { status: "active" };
    if (query.dataType) filter.dataType = query.dataType;

    const [items, total] = await Promise.all([
      Project.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
      Project.countDocuments(filter),
    ]);

    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async applyToProject(projectId: string, userId: string) {
    const project = await Project.findById(projectId).lean();
    if (!project) {
      throw new ApiError(404, "Project not found", "PROJECT_NOT_FOUND");
    }

    const test = await QualificationTest.findOne({ projectId }).lean();
    if (project.requiresQualification && test) {
      const passed = await TestAttempt.findOne({ userId, projectId, passed: true }).lean();
      if (!passed) {
        return {
          unlocked: false,
          requiresTest: true,
          testId: test._id.toString(),
          questions: test.questions.map((q) => ({ prompt: q.prompt, options: q.options })),
          passMark: test.passMark,
        };
      }
    }

    return { unlocked: true, requiresTest: false };
  }

  async attemptTest(testId: string, userId: string, answers: number[]) {
    const test = await QualificationTest.findById(testId).lean();
    if (!test) {
      throw new ApiError(404, "Qualification test not found", "TEST_NOT_FOUND");
    }

    const total = test.questions.length || 1;
    let correct = 0;
    test.questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct += 1;
    });

    const score = Math.round((correct / total) * 100);
    const passed = score >= test.passMark;

    const attempt = await TestAttempt.create({
      userId,
      testId: test._id,
      projectId: test.projectId,
      answers,
      score,
      passed,
    });

    return { attemptId: attempt._id.toString(), score, passed, passMark: test.passMark };
  }

  async listAvailableTasks(query: Record<string, unknown>) {
    const { page, limit, skip } = getPagination(query);
    const filter: Record<string, unknown> = { status: "available" };
    if (query.projectId) filter.projectId = query.projectId;

    const [items, total] = await Promise.all([
      Task.find(filter)
        .populate("projectId", "title dataType payModel rate")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Task.countDocuments(filter),
    ]);

    return { items, meta: { page, limit, total, totalPages: Math.ceil(total / limit) } };
  }

  async listMyTasks(userId: string) {
    return Task.find({ assignedTo: userId })
      .populate("projectId", "title dataType payModel rate")
      .sort({ updatedAt: -1 })
      .limit(50)
      .lean();
  }

  async claimTask(taskId: string, userId: string) {
    const dueAt = new Date(Date.now() + 2 * 60 * 60 * 1000);
    const task = await Task.findOneAndUpdate(
      { _id: taskId, status: "available" },
      { $set: { status: "claimed", assignedTo: userId, dueAt } },
      { new: true }
    ).lean();

    if (!task) {
      throw new ApiError(409, "Task is no longer available", "TASK_UNAVAILABLE");
    }
    return task;
  }

  async submitTask(taskId: string, userId: string, answer: Record<string, unknown>) {
    const task = await Task.findOne({ _id: taskId, assignedTo: userId, status: "claimed" });
    if (!task) {
      throw new ApiError(404, "Claimed task not found for this user", "TASK_NOT_CLAIMED");
    }

    const project = await Project.findById(task.projectId).lean();
    const submission = await Submission.create({
      taskId: task._id,
      projectId: task.projectId,
      userId,
      answer,
      status: "pending_review",
    });

    task.status = "submitted";
    await task.save();

    if (project && project.rate > 0) {
      await Wallet.findOneAndUpdate(
        { userId },
        { $inc: { pendingBalance: project.rate } },
        { upsert: true }
      );
      await LedgerEntry.create({
        userId,
        type: "earning",
        amount: project.rate,
        refType: "submission",
        refId: submission._id.toString(),
        note: "Pending review credit",
      });
    }

    return submission;
  }
}
