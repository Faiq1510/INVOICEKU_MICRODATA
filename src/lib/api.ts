/**
 * API Client for Next.js Full-Stack App Router APIs (SRS Bab 3 & 7)
 * Base URL: /api (Internal Next.js Route Handlers)
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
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

export async function apiClient<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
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

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(
      data.message || data.error || `API request failed with status ${res.status}`,
    );
  }

  return data as T;
}

export const AuthApi = {
  login: (payload: { email: string; password: string; rememberMe: boolean }) =>
    apiClient<AuthResponse>("/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  register: (payload: {
    companyName: string;
    ownerName: string;
    email: string;
    password: string;
  }) =>
    apiClient<AuthResponse>("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

// Invoices API
export const InvoiceApi = {
  list: (tenantId: string) => apiClient<any>("/invoices", { params: { tenant_id: tenantId } }),
  get: (id: string) => apiClient<any>(`/invoices/${id}`),
  getByToken: (token: string) => apiClient<any>(`/public/invoices/${token}`),
  create: (payload: any) => apiClient<any>("/invoices", { method: "POST", body: JSON.stringify(payload) }),
  updateStatus: (id: string, status: string) => apiClient<any>(`/invoices/${id}/status`, { method: "PATCH", body: JSON.stringify({ status }) }),
};

// Payments & Proof API
export const PaymentApi = {
  submitProof: (payload: any) => apiClient<any>("/public/payments/proof", { method: "POST", body: JSON.stringify(payload) }),
  pendingList: (tenantId: string) => apiClient<any>("/payments/pending", { params: { tenant_id: tenantId } }),
  reconcile: (id: string, payload: { status: "VERIFIED" | "REJECTED"; settlement_type?: "PAID" | "PARTIAL"; rejection_reason?: string }) =>
    apiClient<any>(`/payments/${id}/reconcile`, { method: "POST", body: JSON.stringify(payload) }),
};

// Clients API
export const ClientApi = {
  list: () => apiClient<ClientRecord[]>("/clients"),
  create: (payload: ClientPayload) =>
    apiClient<Omit<ClientRecord, "invoiceCount" | "totalBilled" | "unpaidAmount" | "status">>(
      "/clients",
      { method: "POST", body: JSON.stringify(payload) },
    ),
  update: (id: string, payload: ClientPayload) =>
    apiClient<Omit<ClientRecord, "invoiceCount" | "totalBilled" | "unpaidAmount" | "status">>(
      `/clients/${encodeURIComponent(id)}`,
      { method: "PATCH", body: JSON.stringify(payload) },
    ),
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
