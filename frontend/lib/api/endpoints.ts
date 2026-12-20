import { apiRequest } from "./client";
import type {
  AuthUser,
  DatasetItem,
  EarningsResponse,
  InquiryItem,
  OrderItem,
  ProjectItem,
  QuoteItem,
  TaskItem,
  UserRole,
  UserStatus,
} from "@/types/api";

export const authApi = {
  register: (body: {
    name: string;
    email: string;
    password: string;
    role: Exclude<UserRole, "admin">;
  }) =>
    apiRequest<{ user: AuthUser; verificationToken?: string }>("/auth/register", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  login: (body: { email: string; password: string }) =>
    apiRequest<{ user: AuthUser; accessToken: string }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),

  logout: () => apiRequest<{ loggedOut: boolean }>("/auth/logout", { method: "POST" }),

  verifyEmail: (token: string) =>
    apiRequest<{ verified: boolean }>("/auth/verify-email", {
      method: "POST",
      body: JSON.stringify({ token }),
    }),

  forgotPassword: (email: string) =>
    apiRequest<{ sent: boolean; resetToken?: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
};

export const profileApi = {
  getMe: () =>
    apiRequest<{
      user: AuthUser & { _id: string };
      profile: Record<string, unknown> | null;
      documents: Array<Record<string, unknown>>;
    }>("/me"),

  updateProfile: (body: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>("/me/profile", {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  addDocument: (body: { type: string; fileKey: string }) =>
    apiRequest<Record<string, unknown>>("/me/documents", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};

export const workApi = {
  listProjects: () => apiRequest<ProjectItem[]>("/projects"),
  listAvailableTasks: () => apiRequest<TaskItem[]>("/tasks/available"),
  listMyTasks: () => apiRequest<TaskItem[]>("/tasks/mine"),
  claimTask: (taskId: string) =>
    apiRequest<TaskItem>(`/tasks/${taskId}/claim`, { method: "POST" }),
  submitTask: (taskId: string, answer: Record<string, unknown>) =>
    apiRequest<Record<string, unknown>>(`/tasks/${taskId}/submit`, {
      method: "POST",
      body: JSON.stringify({ answer }),
    }),
};

export const vendorApi = {
  getTeam: () => apiRequest<Array<Record<string, unknown>>>("/vendor/team"),
  inviteMember: (email: string) =>
    apiRequest<Record<string, unknown>>("/vendor/team/invite", {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  getStats: () =>
    apiRequest<{
      teamCount: number;
      totalSubmissions: number;
      approvedSubmissions: number;
      approvalRate: number;
      wallet: { pendingBalance: number; approvedBalance: number; paidBalance: number };
    }>("/vendor/stats"),
};

export const datasetsApi = {
  listPublic: (params?: { q?: string; category?: string; format?: string }) => {
    const sp = new URLSearchParams();
    if (params?.q) sp.set("q", params.q);
    if (params?.category) sp.set("category", params.category);
    if (params?.format) sp.set("format", params.format);
    const qs = sp.toString();
    return apiRequest<DatasetItem[]>(`/datasets${qs ? `?${qs}` : ""}`);
  },
  orderDataset: (datasetId: string) =>
    apiRequest<OrderItem>(`/datasets/${datasetId}/order`, { method: "POST" }),
};

export const companyApi = {
  submitInquiry: (body: {
    contactName: string;
    contactEmail: string;
    companyName: string;
    type: string;
    message: string;
    budget?: string;
  }) =>
    apiRequest<InquiryItem>("/inquiries", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  getInquiries: () => apiRequest<InquiryItem[]>("/company/inquiries"),
  getQuotes: () => apiRequest<QuoteItem[]>("/company/quotes"),
  acceptQuote: (quoteId: string) =>
    apiRequest<{ quote: QuoteItem; order: OrderItem }>(`/quotes/${quoteId}/accept`, {
      method: "POST",
    }),
  getOrders: () => apiRequest<OrderItem[]>("/company/orders"),
};

export const paymentsApi = {
  getEarnings: () => apiRequest<EarningsResponse>("/me/earnings"),
  requestPayout: (amount: number, method?: string) =>
    apiRequest<Record<string, unknown>>("/me/payouts", {
      method: "POST",
      body: JSON.stringify({ amount, method }),
    }),
};

export const adminApi = {
  getOverview: () =>
    apiRequest<{
      totalUsers: number;
      activeProjects: number;
      reviewBacklog: number;
      pendingPayouts: number;
      revenue: number;
    }>("/admin/overview"),
  listUsers: () => apiRequest<Array<AuthUser & { _id: string }>>("/admin/users"),
  updateUserStatus: (userId: string, status: UserStatus) =>
    apiRequest<AuthUser>(`/admin/users/${userId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  createProject: (body: Record<string, unknown>) =>
    apiRequest<ProjectItem>("/admin/projects", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  listInquiries: () => apiRequest<InquiryItem[]>("/admin/inquiries"),
  listPayouts: () => apiRequest<Array<Record<string, unknown>>>("/admin/payouts"),
  approvePayout: (payoutId: string) =>
    apiRequest<Record<string, unknown>>(`/admin/payouts/${payoutId}/approve`, {
      method: "POST",
    }),
};
