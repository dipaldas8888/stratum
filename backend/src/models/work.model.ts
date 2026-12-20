import mongoose, { type Types } from "mongoose";

export interface IProject {
  title: string;
  instructions: string;
  dataType: "text_classification" | "image_labeling" | "transcription" | "ranking" | "evaluation";
  payModel: "per_task" | "hourly" | "fixed";
  rate: number;
  requiredSkills: string[];
  status: "draft" | "active" | "paused" | "completed";
  companyId?: Types.ObjectId;
  requiresQualification: boolean;
}

const projectSchema = new mongoose.Schema<IProject>(
  {
    title: { type: String, required: true, trim: true },
    instructions: { type: String, required: true },
    dataType: {
      type: String,
      enum: ["text_classification", "image_labeling", "transcription", "ranking", "evaluation"],
      required: true,
    },
    payModel: { type: String, enum: ["per_task", "hourly", "fixed"], default: "per_task" },
    rate: { type: Number, required: true, min: 0 },
    requiredSkills: { type: [String], default: [] },
    status: { type: String, enum: ["draft", "active", "paused", "completed"], default: "active" },
    companyId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    requiresQualification: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Project = mongoose.model<IProject>("Project", projectSchema);

export interface IQualificationTest {
  projectId: Types.ObjectId;
  questions: Array<{
    prompt: string;
    options: string[];
    correctIndex: number;
  }>;
  passMark: number;
}

const qualificationTestSchema = new mongoose.Schema<IQualificationTest>(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    questions: [
      {
        prompt: { type: String, required: true },
        options: { type: [String], required: true },
        correctIndex: { type: Number, required: true },
      },
    ],
    passMark: { type: Number, required: true, min: 0, max: 100 },
  },
  { timestamps: true }
);

export const QualificationTest = mongoose.model<IQualificationTest>(
  "QualificationTest",
  qualificationTestSchema
);

export interface ITestAttempt {
  userId: Types.ObjectId;
  testId: Types.ObjectId;
  projectId: Types.ObjectId;
  answers: number[];
  score: number;
  passed: boolean;
}

const testAttemptSchema = new mongoose.Schema<ITestAttempt>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    testId: { type: mongoose.Schema.Types.ObjectId, ref: "QualificationTest", required: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    answers: { type: [Number], default: [] },
    score: { type: Number, required: true },
    passed: { type: Boolean, required: true },
  },
  { timestamps: true }
);

export const TestAttempt = mongoose.model<ITestAttempt>("TestAttempt", testAttemptSchema);

export interface ITask {
  projectId: Types.ObjectId;
  payload: Record<string, unknown>;
  status: "available" | "claimed" | "submitted" | "approved" | "rejected";
  assignedTo?: Types.ObjectId | null;
  dueAt?: Date | null;
  isGoldStandard: boolean;
  goldAnswer?: Record<string, unknown> | null;
}

const taskSchema = new mongoose.Schema<ITask>(
  {
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    status: {
      type: String,
      enum: ["available", "claimed", "submitted", "approved", "rejected"],
      default: "available",
      index: true,
    },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
    dueAt: { type: Date, default: null },
    isGoldStandard: { type: Boolean, default: false },
    goldAnswer: { type: mongoose.Schema.Types.Mixed, default: null, select: false },
  },
  { timestamps: true }
);

export const Task = mongoose.model<ITask>("Task", taskSchema);

export interface ISubmission {
  taskId: Types.ObjectId;
  projectId: Types.ObjectId;
  userId: Types.ObjectId;
  answer: Record<string, unknown>;
  status: "pending_review" | "approved" | "rejected" | "rework";
  reworkCount: number;
  submittedAt: Date;
}

const submissionSchema = new mongoose.Schema<ISubmission>(
  {
    taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task", required: true, index: true },
    projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    answer: { type: mongoose.Schema.Types.Mixed, required: true },
    status: {
      type: String,
      enum: ["pending_review", "approved", "rejected", "rework"],
      default: "pending_review",
    },
    reworkCount: { type: Number, default: 0 },
    submittedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export const Submission = mongoose.model<ISubmission>("Submission", submissionSchema);

export interface IReview {
  submissionId: Types.ObjectId;
  reviewerId: Types.ObjectId;
  score: number;
  feedback?: string;
  decision: "approved" | "rejected";
}

const reviewSchema = new mongoose.Schema<IReview>(
  {
    submissionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Submission",
      required: true,
      index: true,
    },
    reviewerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    score: { type: Number, required: true, min: 0, max: 100 },
    feedback: { type: String, default: "" },
    decision: { type: String, enum: ["approved", "rejected"], required: true },
  },
  { timestamps: true }
);

export const Review = mongoose.model<IReview>("Review", reviewSchema);
