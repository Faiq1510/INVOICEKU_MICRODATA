/**
- API Client for Next.js Full-Stack App Router APIs (SRS Bab 3 & 7)
- Base URL: /api (Internal Next.js Route Handlers)
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

export interface UserSessionProfile {
  userId: string;
  tenantId: string;
  email: string;
  name: string;
  role: string;
  tenantName?: string;
  tenantSlug?: string;
  logoUrl?: string | null;
  businessType?: string | null;
  address?: string | null;
  phone?: string | null;
  invoicePrefix?: string;
  isActive?: boolean;
}

export interface AuthResponse {
  success: boolean;
  message?: string;
  user?: { name: string; email: string; role: string };
}

export interface ClientRecord {
  id: string;
  name: string;
  companyName: string | null;
  email: string;
  phone: string;
  address: string | null;
  invoiceCount: number;
  totalBilled: number;
  unpaidAmount: number;
  status: "OVERDUE" | "ACTIVE" | "PAID";
}

export interface ClientPayload {
  name: string;
  companyName?: string | null;
  email: string;
  phone: string;
  address?: string | null;
}

export interface BankAccountRecord {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  qrisImageUrl: string | null;
  isActive: boolean;
  linkedInvoices: number;
}

export interface BankAccountPayload {
  bankName?: string;
  accountNumber?: string;
  accountHolder?: string;
  qrisImageUrl?: string | null;
  isActive?: boolean;
}

export interface CatalogItemRecord {
  id: string;
  title: string;
  description: string | null;
  invoiceMode: string;
  unit: string;
  unitPrice: number;
}

export interface ProjectRecord {
  id: string;
  tenantId: string;
  clientId: string;
  name: string;
  contractTotal: number;
  invoicedAmount: number;
  remainingContract: number;
  createdAt: string;
  updatedAt: string;
  client?: {
    id: string;
    name: string;
    companyName: string | null;
  };
}

export interface InvoiceItemRecord {
  id: string;
  title: string;
  description: string | null;
  quantity: number | string;
  unit: string;
  unitPrice: number | string;
  discountPercent: number | string;
  amount: number | string;
}

export interface PaymentRecord {
  id: string;
  invoiceId: string;
  amount: number | string;
  paymentDate: string;
  senderBankName: string | null;
  senderAccountName: string | null;
  proofMinioPath: string;
  verificationStatus: string;
  rejectionReason: string | null;
  verifiedAt: string | null;
  notes: string | null;
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  action: string;
  description: string;
  createdAt: string;
}

export interface InvoiceRecord {
  id: string;
  tenantId: string;
  clientId: string;
  bankAccountId: string | null;
  projectId: string | null;
  invoiceNumber: string;
  publicToken: string;
  invoiceMode: string;
  status: string;
  issueDate: string;
  dueDate: string;
  subtotal: number | string;
  discountAmount: number | string;
  taxEnabled: boolean;
  taxRate: number | string;
  taxAmount: number | string;
  totalAmount: number | string;
  paidAmount: number | string;
  projectName: string | null;
  contractTotal: number | string | null;
  pdfMinioPath: string | null;
  viewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  tenant?: {
    id: string;
    name: string;
    slug: string;
    logoUrl: string | null;
    address?: string | null;
    phone?: string | null;
  };
  client: {
    id: string;
    name: string;
    companyName: string | null;
    email: string;
    phone: string;
    address: string | null;
  };
  bankAccount: {
    id: string;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    qrisImageUrl: string | null;
  } | null;
  project?: {
    id: string;
    name: string;
    contractTotal: number | string;
  } | null;
  items: InvoiceItemRecord[];
  payments?: PaymentRecord[];
  auditLogs?: AuditLogRecord[];
}

export interface CreateInvoicePayload {
  clientId: string;
  bankAccountId?: string | null;
  projectId?: string | null;
  invoiceNumber?: string;
  invoiceMode: string;
  status?: "DRAFT" | "SENT";
  issueDate: string;
  dueDate: string;
  taxEnabled: boolean;
  taxRate: number;
  discountAmount: number;
  projectName?: string;
  contractTotal?: number;
  items: Array<{
    title: string;
    description?: string;
    quantity: number;
    unit: string;
    unitPrice: number;
    discountPercent?: number;
  }>;
}

export interface StatsResponse {
  activeInvoices: number;
  totalAR: number;
  verifiedRevenue: number;
  totalClients: number;
  overdueCount: number;
  pendingVerificationCount: number;
}

export interface ReportsResponse {
  range: { start: string; end: string };
  summary: {
    verifiedRevenue: number;
    paidInvoicesCount: number;
    activeReceivables: number;
    activeInvoicesCount: number;
    pendingVerificationCount: number;
    overdueAmount: number;
    overdueCount: number;
    avgMonthlyRevenue: number;
  };
  monthlyRevenue: Array<{
    id: string;
    month: string;
    year: number;
    amount: number;
    shortLabel: string;
    heightPct: number;
  }>;
  monthlyReceivables: Array<{
    id: string;
    amount: number;
  }>;
  bankBreakdown: Array<{
    id: string;
    bank: string;
    account: string;
    amount: number;
    share: number;
  }>;
  agingBuckets: Array<{
    id: "current" | "1_30" | "31_60" | "gt_60";
    label: string;
    note: string;
    amount: number;
    count: number;
    percent: number;
  }>;
  pendingInvoices: Array<{
    id: string;
    invoiceNumber: string;
    clientName: string;
    mode: string;
    modeLabel: string;
    bankId: string;
    bankLabel: string;
    status: string;
    statusText: string;
    amount: number;
    dueDate: string;
    bucket: "current" | "1_30" | "31_60" | "gt_60";
    phone: string;
  }>;
}

export interface SettingsPayload {
  name: string;
  ownerName?: string;
  businessType?: string | null;
  address?: string | null;
  phone?: string | null;
  invoicePrefix: string;
  logoUrl?: string | null;
}

export interface TenantSettingsRecord extends SettingsPayload {
  id: string;
  slug: string;
  email: string;
  role: string;
}

export interface ProofSubmitPayload {
  invoiceId: string;
  publicToken: string;
  amount: number;
  paymentDate: string;
  senderBankName?: string;
  senderAccountName?: string;
  proofMinioPath: string;
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestOptions = {},
): Promise<T> {
  const { params, headers, ...rest } = options;

  let url = `${API_BASE_URL}${endpoint.startsWith("/") ? endpoint : `/${endpoint}`}`;

  if (params) {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined) searchParams.append(key, String(val));
    });
    const queryString = searchParams.toString();
    if (queryString) {
      url += `?${queryString}`;
    }
  }

  const res = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...headers,
    },
    ...rest,
  });

  const data = (await res.json().catch(() => ({}))) as {
    message?: string;
    error?: string;
  };

  if (!res.ok) {
    throw new Error(
      data.message ||
        data.error ||
        `API request failed with status ${res.status}`,
    );
  }

  return data as T;
}

export const AuthApi = {
  me: () => apiClient<{ user: UserSessionProfile }>("/auth/me"),
  login: (payload: { email: string; password: string; rememberMe: boolean }) =>
    apiClient<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  register: (payload: {
    companyName: string;
    ownerName: string;
    businessType?: string;
    email: string;
    password: string;
  }) =>
    apiClient<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  logout: () =>
    apiClient<{ success: boolean }>("/auth/logout", { method: "POST" }),
};

export const InvoiceApi = {
  list: (status?: string) =>
    apiClient<InvoiceRecord[]>("/invoices", {
      params: status && status !== "ALL" ? { status } : undefined,
    }),
  nextNumber: () =>
    apiClient<{ invoiceNumber: string }>("/invoices/next-number"),
  get: (id: string) =>
    apiClient<InvoiceRecord>(`/invoices/${encodeURIComponent(id)}`),
  getByToken: (token: string) =>
    apiClient<InvoiceRecord>(`/public/invoices/${encodeURIComponent(token)}`),
  create: (payload: CreateInvoicePayload) =>
    apiClient<InvoiceRecord>("/invoices", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateStatus: (id: string, status: string) =>
    apiClient<InvoiceRecord>(`/invoices/${encodeURIComponent(id)}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  sendEmail: (id: string) =>
    apiClient<{
      success: boolean;
      message: string;
      sentTo: string;
      publicUrl: string;
    }>(`/invoices/${encodeURIComponent(id)}/send-email`, { method: "POST" }),
  recordManualPayment: (
    id: string,
    payload: {
      amount: number;
      paymentDate?: string;
      senderBankName?: string;
      senderAccountName?: string;
      notes?: string;
      settlementType?: "PAID" | "PARTIAL";
    },
  ) =>
    apiClient<{
      success: boolean;
      payment: PaymentRecord;
      invoice: InvoiceRecord;
    }>(`/invoices/${encodeURIComponent(id)}/payments`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const PaymentApi = {
  submitProof: (payload: ProofSubmitPayload) =>
    apiClient<{ success: boolean; payment: PaymentRecord }>(
      "/public/payments/proof",
      {
        method: "POST",
        body: JSON.stringify(payload),
      },
    ),
  pendingList: () =>
    apiClient<Array<PaymentRecord & { invoice: InvoiceRecord }>>(
      "/payments/pending",
    ),
  viewUrl: (path: string) =>
    apiClient<{ viewUrl: string }>("/files/view-url", { params: { path } }),
  reconcile: (
    id: string,
    payload: {
      status: "VERIFIED" | "REJECTED";
      settlementType?: "PAID" | "PARTIAL";
      rejectionReason?: string;
    },
  ) =>
    apiClient<{ success: boolean; status: string; paidAmount?: number }>(
      `/payments/${encodeURIComponent(id)}/reconcile`,
      { method: "POST", body: JSON.stringify(payload) },
    ),
};

export const ClientApi = {
  list: () => apiClient<ClientRecord[]>("/clients"),
  create: (payload: ClientPayload) =>
    apiClient<
      Omit<
        ClientRecord,
        "invoiceCount" | "totalBilled" | "unpaidAmount" | "status"
      >
    >("/clients", { method: "POST", body: JSON.stringify(payload) }),
  update: (id: string, payload: ClientPayload) =>
    apiClient<
      Omit<
        ClientRecord,
        "invoiceCount" | "totalBilled" | "unpaidAmount" | "status"
      >
    >(`/clients/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  remove: (id: string) =>
    apiClient<{ success: boolean }>(`/clients/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

export const BankApi = {
  list: (includeInactive = false) =>
    apiClient<BankAccountRecord[]>("/banks", {
      params: includeInactive ? { includeInactive: true } : undefined,
    }),
  create: (payload: BankAccountPayload) =>
    apiClient<BankAccountRecord>("/banks", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: string, payload: BankAccountPayload) =>
    apiClient<BankAccountRecord>(`/banks/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  remove: (id: string) =>
    apiClient<{ success: boolean }>(`/banks/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

export const CatalogApi = {
  list: () => apiClient<CatalogItemRecord[]>("/catalog"),
  create: (payload: Omit<CatalogItemRecord, "id">) =>
    apiClient<CatalogItemRecord>("/catalog", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  remove: (id: string) =>
    apiClient<{ success: boolean }>(`/catalog/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
};

export const ProjectApi = {
  list: (clientId?: string) =>
    apiClient<ProjectRecord[]>("/projects", {
      params: clientId ? { clientId } : undefined,
    }),
  create: (payload: {
    clientId: string;
    name: string;
    contractTotal: number;
  }) =>
    apiClient<ProjectRecord>("/projects", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

export const SettingsApi = {
  get: () => apiClient<TenantSettingsRecord>("/settings"),
  update: (payload: SettingsPayload) =>
    apiClient<TenantSettingsRecord>("/settings", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
};

export const ReportsApi = {
  stats: () => apiClient<StatsResponse>("/stats"),
  overview: (params?: { period?: string; from?: string; to?: string }) =>
    apiClient<ReportsResponse>("/reports", { params }),
};

export interface AdminTenantUserSummary {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: string;
}

export interface AdminTenantRecord {
  id: string;
  name: string;
  slug: string;
  businessType: string | null;
  phone: string | null;
  address: string | null;
  isActive: boolean;
  isPlatformAdmin: boolean;
  createdAt: string;
  lastActivityAt: string;
  users: AdminTenantUserSummary[];
  _count: { users: number; clients: number; invoices: number };
  invoiceStats: {
    draft: number;
    activeSent: number;
    overdue: number;
    paid: number;
    void: number;
    pendingVerifications: number;
  };
  needsAttention: boolean;
}

export interface AdminActivityRecord {
  id: string;
  tenantId: string;
  tenantName: string;
  tenantSlug: string;
  action: string;
  label: string;
  invoiceNumber: string | null;
  isWarning: boolean;
  createdAt: string;
}

export interface AdminMonitoringResponse {
  tenants: AdminTenantRecord[];
  recentActivities: AdminActivityRecord[];
}

export const AdminApi = {
  getMonitoring: () => apiClient<AdminMonitoringResponse>("/admin/tenants"),
  toggleTenantStatus: (tenantId: string, isActive: boolean) =>
    apiClient<{
      id: string;
      name: string;
      slug: string;
      isActive: boolean;
    }>("/admin/tenants", {
      method: "PATCH",
      body: JSON.stringify({ tenantId, isActive }),
    }),
};
