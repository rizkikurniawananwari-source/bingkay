import type { CatalogItem, DashboardStats, OrderItem, StoreSettings } from "../types";

const API_BASE = "./api";
const FALLBACK_KEY = "bingkay.static_fallback.v1";

interface FallbackDb {
  catalog_items: CatalogItem[];
  orders: OrderItem[];
  settings: StoreSettings;
}

function getDefaultFallbackDb(): FallbackDb {
  const now = new Date().toISOString();
  return {
    catalog_items: [
      { id: 1, slug: "interactive-gift", title: "Interactive Gift AR", category: "interactive", kicker: "Interactive Gift · PIN & Kejutan Berlapis", description: "Buka kartu dengan PIN rahasia, lalu munculkan konfeti 3D, galeri foto, dan pesan spesial.", features: "PIN Rahasia · Konfeti 3D · Musik", price: 38000, mayar_link: "mayar.id/bingkay/interactive-gift", demo_key: "interactive", image_url: "", is_active: 1, created_at: now },
      { id: 2, slug: "songs-for-you", title: "Songs For You AR", category: "music", kicker: "Musik & Cerita · Vinyl & Polaroid", description: "Piringan hitam 3D berputar dengan lagu kenangan dan deretan polaroid cerita berdua.", features: "Vinyl 3D · Polaroid · Audio", price: 38000, mayar_link: "mayar.id/bingkay/songs-for-you", demo_key: "songs", image_url: "", is_active: 1, created_at: now },
      { id: 3, slug: "couple-receipt", title: "Couple Receipt AR", category: "music", kicker: "Musik & Cerita · Struk Cinta Unik", description: "Struk momen berharga dalam tampilan 3D melayang untuk kado santai dan berkesan.", features: "Struk 3D · Custom Item · QR", price: 29000, mayar_link: "mayar.id/bingkay/couple-receipt", demo_key: "receipt", image_url: "", is_active: 1, created_at: now },
      { id: 4, slug: "memory-map", title: "Memory Map AR", category: "music", kicker: "Musik & Cerita · Timeline Perjalanan", description: "Jejak kenangan dari pertemuan pertama hingga hari ini dengan catatan suara.", features: "Timeline 3D · Catatan Suara", price: 45000, mayar_link: "mayar.id/bingkay/memory-map", demo_key: "memory", image_url: "", is_active: 1, created_at: now },
      { id: 5, slug: "sorry-note", title: "Sorry Note AR", category: "interactive", kicker: "Interactive Gift · Surat Permintaan Maaf", description: "Sampaikan maaf yang tulus dengan animasi kelopak bunga 3D dan musik tenang.", features: "Kelopak Bunga 3D · Musik Tenang", price: 29000, mayar_link: "mayar.id/bingkay/sorry-note", demo_key: "sorry", image_url: "", is_active: 1, created_at: now },
      { id: 6, slug: "narra-birthday", title: "Narra — Birthday Gift AR", category: "narra", kicker: "Narra Series · Ulang Tahun", description: "Kue ulang tahun 3D dengan lilin menyala dan lagu ceria di ruang nyata.", features: "Kue 3D · Lilin · Konfeti", price: 35000, mayar_link: "mayar.id/bingkay/narra-birthday", demo_key: "birthday", image_url: "./assets/images/catalog_birthday_ar_1796746422779.jpg", is_active: 1, created_at: now },
      { id: 7, slug: "narra-graduation", title: "Narra — Graduation AR", category: "narra", kicker: "Narra Series · Wisuda & Pencapaian", description: "Topi toga 3D dan bingkai ucapan kelulusan yang pas ditempel di buket bunga.", features: "Toga 3D · Buket Ready · QR", price: 35000, mayar_link: "mayar.id/bingkay/narra-graduation", demo_key: "graduation", image_url: "./assets/images/catalog_graduation_ar_1796746421208.jpg", is_active: 1, created_at: now },
      { id: 8, slug: "narra-festive", title: "Narra — Klasik & Festive AR", category: "hampers", kicker: "Narra Series · Hampers & Hari Raya", description: "Lentera dan bunga 3D hangat untuk pelengkap hampers, Lebaran, Natal, atau terima kasih.", features: "Lentera 3D · Siap Cetak QR", price: 38000, mayar_link: "mayar.id/bingkay/narra-festive", demo_key: "festive", image_url: "./assets/images/catalog_thankyou_ar_1796746778149.jpg", is_active: 1, created_at: now },
    ],
    orders: [
      { id: 1, invoice: "MYR-KRT-840192", slug: "lagu-kita-yuliana", title: "Songs For You AR", demo_key: "songs", price: 38000, buyer_name: "Rania Putri", buyer_whatsapp: "0812-3456-7890", buyer_email: "rania@example.com", recipient: "Yuliana", message: "Setiap lagu di album ini selalu mengingatkan aku sama cerita kita berdua.", music: "Akustik Hangat (Default)", method: "QRIS Mayar", status: "active", views_count: 16, created_at: now, updated_at: now },
      { id: 2, invoice: "MYR-KRT-840215", slug: "ultah-ibu", title: "Interactive Gift AR", demo_key: "interactive", price: 38000, buyer_name: "Nadia Kusuma", buyer_whatsapp: "0813-9988-1122", buyer_email: "nadia@example.com", recipient: "Ibu Tersayang", message: "Selamat ulang tahun Ibu! Masukkan PIN tanggal lahir Ibu untuk membuka kejutan 3D ini.", music: "Piano Lembut Keluarga", method: "E-Wallet OVO", status: "active", views_count: 42, created_at: now, updated_at: now },
      { id: 3, invoice: "MYR-KRT-840288", slug: "dapur-kue-hampers", title: "Narra — Klasik & Festive AR", demo_key: "festive", price: 199000, buyer_name: "Hendra Wijaya", buyer_whatsapp: "0856-7711-2233", buyer_email: "hendra@example.com", recipient: "Pelanggan Dapur Kue", message: "Terima kasih telah mempercayakan momen spesial Anda bersama hampers kami.", music: "Akustik Hangat (Default)", method: "Virtual Account BCA", status: "active", views_count: 11, created_at: now, updated_at: now },
      { id: 4, invoice: "MYR-KRT-840310", slug: "wisuda-pratama", title: "Narra — Graduation AR", demo_key: "graduation", price: 35000, buyer_name: "Budi Santoso", buyer_whatsapp: "0819-3344-5566", buyer_email: "budi@example.com", recipient: "Adik Pratama", message: "Selamat atas kelulusannya! Semoga ilmunya membawa manfaat dan sukses selalu.", music: "Instrumen Ceria Ulang Tahun", method: "QRIS Mayar", status: "pending", views_count: 0, created_at: now, updated_at: now },
    ],
    settings: {
      merchant_name: "Bingkay AR Studio",
      mayar_base_link: "https://mayar.id/bingkay",
      webhook_url: "https://bingkay.id/api/webhooks/mayar",
      admin_whatsapp: "6281234567890",
    },
  };
}

function readFallback(): FallbackDb {
  try {
    const raw = localStorage.getItem(FALLBACK_KEY);
    if (raw) return JSON.parse(raw) as FallbackDb;
  } catch {}
  const initial = getDefaultFallbackDb();
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(initial));
  } catch {}
  return initial;
}

function writeFallback(db: FallbackDb): void {
  try {
    localStorage.setItem(FALLBACK_KEY, JSON.stringify(db));
  } catch {}
}

function slugify(text: string): string {
  return text.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "kartu";
}

async function requestWithFallback<T>(path: string, init: RequestInit | undefined, fallback: () => T): Promise<T> {
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { "Content-Type": "application/json", ...(init?.headers || {}) },
      ...init,
    });
    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("application/json")) {
      return fallback();
    }
    return (await res.json()) as T;
  } catch {
    return fallback();
  }
}

export const api = {
  getCatalog: () =>
    requestWithFallback<{ items: CatalogItem[] }>("/catalog", undefined, () => ({
      items: readFallback().catalog_items.filter((i) => i.is_active === 1),
    })),

  createCatalog: (payload: {
    title: string;
    category: string;
    price: number;
    mayar_link: string;
    demo_key?: string;
    description?: string;
    features?: string;
  }) =>
    requestWithFallback<{ item: CatalogItem }>(
      "/catalog",
      { method: "POST", body: JSON.stringify(payload) },
      () => {
        const db = readFallback();
        const slug = `${slugify(payload.title)}-${Math.random().toString(36).slice(2, 6)}`;
        const item: CatalogItem = {
          id: Math.max(0, ...db.catalog_items.map((i) => i.id)) + 1,
          slug,
          title: payload.title,
          category: payload.category,
          kicker: `Katalog · ${payload.category}`,
          description: payload.description || "Kartu ucapan AR interaktif siap pakai.",
          features: payload.features || "QR + Link · Efek 3D AR",
          price: payload.price,
          mayar_link: payload.mayar_link || `mayar.id/bingkay/${slug}`,
          demo_key: payload.demo_key || "interactive",
          image_url: "",
          is_active: 1,
          created_at: new Date().toISOString(),
        };
        db.catalog_items.push(item);
        writeFallback(db);
        return { item };
      }
    ),

  getOrders: (status = "all") =>
    requestWithFallback<{ orders: OrderItem[] }>(
      `/orders?status=${encodeURIComponent(status)}`,
      undefined,
      () => {
        const all = readFallback().orders;
        const filtered = status === "active" || status === "pending" ? all.filter((o) => o.status === status) : all;
        return { orders: [...filtered].sort((a, b) => b.id - a.id) };
      }
    ),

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
  }) =>
    requestWithFallback<{ order: OrderItem }>(
      "/orders",
      { method: "POST", body: JSON.stringify(payload) },
      () => {
        const db = readFallback();
        const invoice = "MYR-KRT-" + Math.floor(100000 + Math.random() * 900000);
        const now = new Date().toISOString();
        const order: OrderItem = {
          id: Math.max(0, ...db.orders.map((o) => o.id)) + 1,
          invoice,
          slug: slugify(`${payload.recipient}-${invoice.slice(-4)}`),
          title: payload.title,
          demo_key: payload.demo_key,
          price: payload.price,
          buyer_name: payload.buyer_name,
          buyer_whatsapp: payload.buyer_whatsapp,
          buyer_email: payload.buyer_email,
          recipient: payload.recipient,
          message: payload.message,
          music: payload.music || "Akustik Hangat (Default)",
          method: payload.method,
          status: "pending",
          views_count: 0,
          created_at: now,
          updated_at: now,
        };
        db.orders.push(order);
        writeFallback(db);
        return { order };
      }
    ),

  updateOrder: (
    id: number,
    payload: Partial<Pick<OrderItem, "status" | "recipient" | "message" | "music" | "title">>
  ) =>
    requestWithFallback<{ order: OrderItem }>(
      `/orders/${id}`,
      { method: "PATCH", body: JSON.stringify(payload) },
      () => {
        const db = readFallback();
        const order = db.orders.find((o) => o.id === id);
        if (!order) throw new Error("Pesanan tidak ditemukan");
        Object.assign(order, payload, { updated_at: new Date().toISOString() });
        writeFallback(db);
        return { order };
      }
    ),

  getCardBySlug: (slug: string, options?: { preview?: boolean }) =>
    requestWithFallback<{ card: OrderItem }>(
      `/cards/${encodeURIComponent(slug)}${options?.preview ? "?preview=1" : ""}`,
      undefined,
      () => {
        const db = readFallback();
        const card = db.orders.find((o) => o.slug === slug);
        if (!card) throw new Error("Kartu AR tidak ditemukan");
        if (!options?.preview) {
          card.views_count += 1;
          writeFallback(db);
        }
        return { card };
      }
    ),

  getStats: () =>
    requestWithFallback<{ stats: DashboardStats }>("/stats", undefined, () => {
      const db = readFallback();
      const active = db.orders.filter((o) => o.status === "active");
      const pending = db.orders.filter((o) => o.status === "pending");
      const counts = new Map<string, number>();
      db.orders.forEach((o) => counts.set(o.title, (counts.get(o.title) || 0) + 1));
      let top_design = "Interactive Gift AR";
      let maxCount = -1;
      counts.forEach((c, t) => {
        if (c > maxCount) {
          maxCount = c;
          top_design = t;
        }
      });
      return {
        stats: {
          total_orders: db.orders.length,
          active_orders: active.length,
          pending_orders: pending.length,
          revenue: active.reduce((acc, o) => acc + o.price, 0),
          total_views: db.orders.reduce((acc, o) => acc + o.views_count, 0),
          catalog_count: db.catalog_items.filter((i) => i.is_active === 1).length,
          top_design,
        },
      };
    }),

  getSettings: () =>
    requestWithFallback<{ settings: StoreSettings }>("/settings", undefined, () => ({
      settings: readFallback().settings,
    })),

  saveSettings: (payload: StoreSettings) =>
    requestWithFallback<{ settings: StoreSettings }>(
      "/settings",
      { method: "PUT", body: JSON.stringify(payload) },
      () => {
        const db = readFallback();
        db.settings = { ...payload };
        writeFallback(db);
        return { settings: db.settings };
      }
    ),
};

export function formatRupiah(amount: number): string {
  return "Rp " + Number(amount || 0).toLocaleString("id-ID");
}

export function buildCardShareUrl(slug: string): string {
  const base = window.location.href.split("#")[0].split("?")[0];
  return `${base}#/c/${encodeURIComponent(slug)}`;
}
