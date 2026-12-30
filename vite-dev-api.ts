import fs from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

interface CatalogItem {
  id: number;
  slug: string;
  title: string;
  category: string;
  kicker: string;
  description: string;
  features: string;
  price: number;
  mayar_link: string;
  demo_key: string;
  image_url: string;
  is_active: number;
  created_at: string;
}

interface OrderItem {
  id: number;
  invoice: string;
  slug: string;
  title: string;
  demo_key: string;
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

interface DbShape {
  catalog_items: CatalogItem[];
  orders: OrderItem[];
  settings: Record<string, string>;
}

const nowIso = () => new Date().toISOString();

function seedDb(): DbShape {
  const now = nowIso();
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

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "kartu"
  );
}

export function bingkayDevApiPlugin(): Plugin {
  const dataDir = path.resolve(process.cwd(), ".local-data");
  const dbFile = path.join(dataDir, "db.json");

  const readDb = (): DbShape => {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    if (!fs.existsSync(dbFile)) {
      const initial = seedDb();
      fs.writeFileSync(dbFile, JSON.stringify(initial, null, 2));
      return initial;
    }
    return JSON.parse(fs.readFileSync(dbFile, "utf-8")) as DbShape;
  };

  const writeDb = (db: DbShape) => {
    if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
    fs.writeFileSync(dbFile, JSON.stringify(db, null, 2));
  };

  return {
    name: "bingkay-dev-api",
    configureServer(server) {
      server.middlewares.use((req, _res, next) => {
        const rawUrl = req.url || "/";
        const qIdx = rawUrl.indexOf("?");
        const pathname = qIdx >= 0 ? rawUrl.slice(0, qIdx) : rawUrl;
        const qs = qIdx >= 0 ? rawUrl.slice(qIdx) : "";
        if (pathname === "/reveal-date" || pathname === "/reveal-date/") {
          req.url = `/reveal-date/index.html${qs}`;
        } else if (pathname === "/reveal-date/buat" || pathname === "/reveal-date/buat/") {
          req.url = `/reveal-date/buat/index.html${qs}`;
        }
        next();
      });

      server.middlewares.use("/api", async (req, res) => {
        const url = new URL(req.url || "/", "http://localhost");
        const route = url.pathname.replace(/\/+$/, "") || "/";
        const method = req.method || "GET";

        const chunks: Buffer[] = [];
        for await (const chunk of req) chunks.push(chunk as Buffer);
        const raw = Buffer.concat(chunks).toString("utf-8");
        const body = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};

        const send = (data: unknown, status = 200) => {
          res.statusCode = status;
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.end(JSON.stringify(data));
        };

        const db = readDb();

        if (route === "/health" && method === "GET") {
          return send({ ok: true, driver: "vite-dev-json" });
        }

        if (route === "/catalog" && method === "GET") {
          return send({ items: db.catalog_items.filter((i) => i.is_active === 1) });
        }

        if (route === "/catalog" && method === "POST") {
          const title = String(body.title || "").trim();
          if (!title) return send({ error: "Nama desain wajib diisi" }, 400);
          const category = String(body.category || "Ulang Tahun").trim();
          const price = Math.max(1000, Number(body.price || 35000));
          const slug = `${slugify(title)}-${Math.random().toString(36).slice(2, 6)}`;
          const nextId = Math.max(0, ...db.catalog_items.map((i) => i.id)) + 1;
          const item: CatalogItem = {
            id: nextId,
            slug,
            title,
            category,
            kicker: `Katalog · ${category}`,
            description: String(body.description || "Kartu ucapan AR interaktif siap pakai."),
            features: String(body.features || "QR + Link · Efek 3D AR"),
            price,
            mayar_link: String(body.mayar_link || `mayar.id/bingkay/${slug}`).trim(),
            demo_key: String(body.demo_key || "interactive"),
            image_url: String(body.image_url || ""),
            is_active: 1,
            created_at: nowIso(),
          };
          db.catalog_items.push(item);
          writeDb(db);
          return send({ item }, 201);
        }

        if (route === "/orders" && method === "GET") {
          const status = url.searchParams.get("status") || "all";
          const orders =
            status === "active" || status === "pending"
              ? db.orders.filter((o) => o.status === status)
              : db.orders;
          return send({ orders: [...orders].sort((a, b) => b.id - a.id) });
        }

        if (route === "/orders" && method === "POST") {
          const buyer_name = String(body.buyer_name || "").trim();
          const recipient = String(body.recipient || "").trim();
          if (!buyer_name || !recipient) {
            return send({ error: "Nama pembeli dan penerima wajib diisi" }, 400);
          }
          const invoice = "MYR-KRT-" + Math.floor(100000 + Math.random() * 900000);
          const slug = slugify(`${recipient}-${invoice.slice(-4)}`);
          const nextId = Math.max(0, ...db.orders.map((o) => o.id)) + 1;
          const now = nowIso();
          const order: OrderItem = {
            id: nextId,
            invoice,
            slug,
            title: String(body.title || "Interactive Gift AR"),
            demo_key: String(body.demo_key || "interactive"),
            price: Math.max(1000, Number(body.price || 38000)),
            buyer_name,
            buyer_whatsapp: String(body.buyer_whatsapp || "").trim(),
            buyer_email: String(body.buyer_email || "").trim(),
            recipient,
            message: String(body.message || "").trim(),
            music: String(body.music || "Akustik Hangat (Default)").trim(),
            method: String(body.method || "QRIS Mayar").trim(),
            status: "pending",
            views_count: 0,
            created_at: now,
            updated_at: now,
          };
          db.orders.push(order);
          writeDb(db);
          return send({ order }, 201);
        }

        const orderMatch = route.match(/^\/orders\/(\d+)$/);
        if (orderMatch && method === "PATCH") {
          const id = Number(orderMatch[1]);
          const order = db.orders.find((o) => o.id === id);
          if (!order) return send({ error: "Pesanan tidak ditemukan" }, 404);
          if (body.status === "active" || body.status === "pending") order.status = body.status;
          if (typeof body.recipient === "string") order.recipient = body.recipient.trim();
          if (typeof body.message === "string") order.message = body.message.trim();
          if (typeof body.music === "string") order.music = body.music.trim();
          if (typeof body.title === "string") order.title = body.title.trim();
          order.updated_at = nowIso();
          writeDb(db);
          return send({ order });
        }

        const cardMatch = route.match(/^\/cards\/([a-zA-Z0-9_-]+)$/);
        if (cardMatch && method === "GET") {
          const card = db.orders.find((o) => o.slug === cardMatch[1]);
          if (!card) return send({ error: "Kartu AR tidak ditemukan" }, 404);
          if (url.searchParams.get("preview") !== "1") {
            card.views_count += 1;
            writeDb(db);
          }
          return send({ card });
        }

        if (route === "/settings" && method === "GET") {
          return send({ settings: db.settings });
        }

        if (route === "/settings" && method === "PUT") {
          for (const k of ["merchant_name", "mayar_base_link", "webhook_url", "admin_whatsapp"]) {
            if (typeof body[k] === "string") db.settings[k] = String(body[k]).trim();
          }
          writeDb(db);
          return send({ settings: db.settings });
        }

        if (route === "/stats" && method === "GET") {
          const active = db.orders.filter((o) => o.status === "active");
          const pending = db.orders.filter((o) => o.status === "pending");
          const revenue = active.reduce((acc, o) => acc + o.price, 0);
          const total_views = db.orders.reduce((acc, o) => acc + o.views_count, 0);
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
          return send({
            stats: {
              total_orders: db.orders.length,
              active_orders: active.length,
              pending_orders: pending.length,
              revenue,
              total_views,
              catalog_count: db.catalog_items.filter((i) => i.is_active === 1).length,
              top_design,
            },
          });
        }

        return send({ error: `Endpoint tidak ditemukan: ${route}` }, 404);
      });
    },
  };
}
