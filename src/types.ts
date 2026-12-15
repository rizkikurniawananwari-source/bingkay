export type DemoKey =
  | "interactive"
  | "songs"
  | "receipt"
  | "memory"
  | "sorry"
  | "birthday"
  | "graduation"
  | "festive";

export interface CatalogItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  kicker: string;
  description: string;
  features: string;
  price: number;
  mayar_link: string;
  demo_key: DemoKey | string;
  image_url: string;
  is_active: number;
  created_at: string;
}

export interface OrderItem {
  id: number;
  invoice: string;
  slug: string;
  title: string;
  demo_key: DemoKey | string;
  price: number;
  buyer_name: string;
  buyer_whatsapp: string;
  buyer_email: string;
  recipient: string;
  message: string;
  music: string;
  method: string;
  status: "pending" | "active";
  views_count: number;
  created_at: string;
  updated_at: string;
}

export interface DashboardStats {
  total_orders: number;
  active_orders: number;
  pending_orders: number;
  revenue: number;
  total_views: number;
  catalog_count: number;
  top_design: string;
}

export interface StoreSettings {
  merchant_name: string;
  mayar_base_link: string;
  webhook_url: string;
  admin_whatsapp: string;
}
