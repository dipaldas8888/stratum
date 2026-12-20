import mongoose, { type Types } from "mongoose";

export interface INotification {
  userId: Types.ObjectId;
  type: string;
  title: string;
  body: string;
  readAt?: Date | null;
}

const notificationSchema = new mongoose.Schema<INotification>(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    type: { type: String, required: true },
    title: { type: String, required: true },
    body: { type: String, required: true },
    readAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Notification = mongoose.model<INotification>("Notification", notificationSchema);

export interface IAuditLog {
  actorId: Types.ObjectId;
  action: string;
  entity: string;
  entityId: string;
  metadata?: Record<string, unknown>;
}

const auditLogSchema = new mongoose.Schema<IAuditLog>(
  {
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    action: { type: String, required: true },
    entity: { type: String, required: true },
    entityId: { type: String, required: true },
    metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

export const AuditLog = mongoose.model<IAuditLog>("AuditLog", auditLogSchema);
