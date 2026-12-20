export type UserRole = "freelancer" | "vendor" | "company" | "admin";
export type UserStatus = "pending" | "active" | "suspended";

export interface ApiMeta {
  page?: number;
  limit?: number;
  total?: number;
  totalPages?: number;
}

export interface ApiErrorBody {
  code: string;
  message: string;
  details?: unknown;
}

export interface ApiEnvelope<T> {
  data: T | null;
  error: ApiErrorBody | null;
  meta: ApiMeta | null;
}

export interface AuthUser {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
}

export interface ProjectItem {
  _id: string;
  title: string;
  instructions: string;
  dataType: string;
  payModel: string;
  rate: number;
  requiredSkills: string[];
  status: string;
  requiresQualification: boolean;
}

export interface TaskItem {
  _id: string;
  projectId: string | { _id: string; title: string; dataType: string; rate: number };
  payload: Record<string, unknown>;
  status: string;
  dueAt?: string;
}

export interface DatasetItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  format: string;
  size: string;
  license: string;
  provenance: string;
  price: number;
  status: string;
}

export interface InquiryItem {
  _id: string;
  contactName: string;
  contactEmail: string;
  companyName: string;
  type: string;
  message: string;
  budget?: string;
  status: string;
  createdAt: string;
}

export interface QuoteItem {
  _id: string;
  inquiryId: string | InquiryItem;
  amount: number;
  terms: string;
  validUntil: string;
  status: string;
}

export interface OrderItem {
  _id: string;
  datasetId?: { _id: string; title: string; category: string; format: string } | null;
  quoteId?: { _id: string; amount: number; terms: string } | null;
  amount: number;
  status: string;
  createdAt: string;
}

export interface WalletSummary {
  pendingBalance: number;
  approvedBalance: number;
  paidBalance: number;
}

export interface EarningsResponse {
  wallet: WalletSummary;
  ledger: Array<{
    _id: string;
    type: string;
    amount: number;
    note?: string;
    createdAt: string;
  }>;
  payouts: Array<{
    _id: string;
    amount: number;
    method: string;
    status: string;
    createdAt: string;
  }>;
}
