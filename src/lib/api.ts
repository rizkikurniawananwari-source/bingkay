import type { CatalogItem, DashboardStats, OrderItem, StoreSettings } from "../types";

const API_BASE = "./api";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
    ...init,
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data.error || `Request gagal (${res.status})`);
  }
  return data;
}

export const api = {
  getCatalog: () => request<{ items: CatalogItem[] }>("/catalog"),
  createCatalog: (payload: {
    title: string;
    category: string;
    price: number;
    mayar_link: string;
    demo_key?: string;
    description?: string;
    features?: string;
  }) => request<{ item: CatalogItem }>("/catalog", { method: "POST", body: JSON.stringify(payload) }),

  getOrders: (status = "all") =>
    request<{ orders: OrderItem[] }>(`/orders?status=${encodeURIComponent(status)}`),

  createOrder: (payload: {
    title: string;
    demo_key: string;
    price: number;
    buyer_name: string;
    buyer_whatsapp: string;
    buyer_email: string;
    recipient: string;
    message: string;
    music?: string;
    method: string;
  }) => request<{ order: OrderItem }>("/orders", { method: "POST", body: JSON.stringify(payload) }),

  updateOrder: (
    id: number,
    payload: Partial<Pick<OrderItem, "status" | "recipient" | "message" | "music" | "title">>
  ) => request<{ order: OrderItem }>(`/orders/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),

  getCardBySlug: (slug: string) => request<{ card: OrderItem }>(`/cards/${encodeURIComponent(slug)}`),

  getStats: () => request<{ stats: DashboardStats }>("/stats"),

  getSettings: () => request<{ settings: StoreSettings }>("/settings"),
  saveSettings: (payload: StoreSettings) =>
    request<{ settings: StoreSettings }>("/settings", { method: "PUT", body: JSON.stringify(payload) }),
};

export function formatRupiah(amount: number): string {
  return "Rp " + Number(amount || 0).toLocaleString("id-ID");
}

export function buildCardShareUrl(slug: string): string {
  const base = window.location.href.split("#")[0].split("?")[0];
  return `${base}#/c/${encodeURIComponent(slug)}`;
}
