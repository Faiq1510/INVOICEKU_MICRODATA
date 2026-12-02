/**
 * API Client for Next.js Full-Stack App Router APIs (SRS Bab 3 & 7)
 * Base URL: /api (Internal Next.js Route Handlers)
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "/api";

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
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
    throw new Error(data.message || `API request failed with status ${res.status}`);
  }

  return data as T;
}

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
  list: (tenantId: string) => apiClient<any>("/clients", { params: { tenant_id: tenantId } }),
  create: (payload: any) => apiClient<any>("/clients", { method: "POST", body: JSON.stringify(payload) }),
};
