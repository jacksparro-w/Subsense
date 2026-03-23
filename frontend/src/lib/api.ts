import type { SubscriptionCategory } from "@/types/subscription";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:8000";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  skipAuth = false
): Promise<T> {
  const token = skipAuth ? null : localStorage.getItem("access_token");
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    let detail = res.statusText;
    try {
      const body = await res.json();
      detail = body.detail || body.message || detail;
    } catch {}
    throw new ApiError(res.status, detail);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

// ── Auth ──────────────────────────────────────────────────────────────────────
export const authApi = {
  register: (email: string, password: string, display_name?: string) =>
    request<{ id: number; email: string; display_name: string | null }>(
      "/api/auth/register",
      { method: "POST", body: JSON.stringify({ email, password, display_name }) },
      true
    ),

  login: (email: string, password: string) =>
    request<{ access_token: string; token_type: string }>(
      "/api/auth/login/json",
      { method: "POST", body: JSON.stringify({ email, password }) },
      true
    ),

  getMe: () => request<UserProfile>("/api/auth/me"),

  updateMe: (data: Partial<UserProfile>) =>
    request<UserProfile>("/api/auth/me", { method: "PATCH", body: JSON.stringify(data) }),
};

// ── Subscriptions ─────────────────────────────────────────────────────────────
export const subscriptionApi = {
  list: () => request<Subscription[]>("/api/subscriptions/"),

  create: (data: Omit<Subscription, "id" | "created_at">) =>
    request<Subscription>("/api/subscriptions/", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  update: (id: number, data: Partial<Subscription>) =>
    request<Subscription>(`/api/subscriptions/${id}`, {
      method: "PATCH",
      body: JSON.stringify(data),
    }),

  delete: (id: number) =>
    request<void>(`/api/subscriptions/${id}`, { method: "DELETE" }),
};

// ── Notifications ─────────────────────────────────────────────────────────────
export const notificationApi = {
  list: () => request<Notification[]>("/api/notifications/"),

  markRead: (id: number) =>
    request<Notification>(`/api/notifications/${id}/read`, { method: "PATCH" }),

  markAllRead: () =>
    request<{ message: string }>("/api/notifications/read-all", { method: "PATCH" }),

  delete: (id: number) =>
    request<void>(`/api/notifications/${id}`, { method: "DELETE" }),
};

// ── Audit Logs ────────────────────────────────────────────────────────────────
export const auditApi = {
  list: () => request<AuditLog[]>("/api/audit-logs/"),

  create: (data: {
    action: string;
    entity_type: string;
    entity_id?: number;
    entity_name?: string;
    details?: Record<string, unknown>;
  }) => request<AuditLog>("/api/audit-logs/", { method: "POST", body: JSON.stringify(data) }),
};

// ── AI ────────────────────────────────────────────────────────────────────────
export const aiApi = {
  getInsights: () => request<AIInsight[]>("/api/ai/insights"),

  chat: async (messages: { role: string; content: string }[]): Promise<Response> => {
    const token = localStorage.getItem("access_token");
    return fetch(`${API_BASE}/api/ai/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ messages }),
    });
  },
};

// ── Types ─────────────────────────────────────────────────────────────────────
export interface UserProfile {
  id: number;
  email: string;
  display_name: string | null;
  avatar_url: string | null;
  plan: string;
  preferences: Record<string, unknown> | null;
  created_at: string;
}

export interface Subscription {
  id: number;
  name: string;
  cost: number;
  billing_cycle: "monthly" | "yearly" | "weekly" | "quarterly";
  renewal_date: string;
  category: SubscriptionCategory;
  notes?: string;
  logo?: string;
  is_active: boolean;
  usage_score?: number;
  created_at: string;
}

export interface Notification {
  id: number;
  type: string;
  title: string;
  message: string;
  is_read: boolean;
  subscription_id?: number;
  created_at: string;
}

export interface AuditLog {
  id: number;
  action: string;
  entity_type: string;
  entity_id?: number;
  entity_name?: string;
  details?: Record<string, unknown>;
  created_at: string;
}

export interface AIInsight {
  id: number;
  type: "saving" | "warning" | "info";
  title: string;
  description: string;
  potential_saving?: number;
}
