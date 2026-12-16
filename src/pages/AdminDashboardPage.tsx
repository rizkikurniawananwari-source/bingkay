import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { api, buildCardShareUrl, formatRupiah } from "../lib/api";
import { getSessionUser, listRegisteredCustomers, logoutUser } from "../lib/auth";
import type { CatalogItem, DashboardStats, OrderItem, StoreSettings } from "../types";

type AdminTab = "overview" | "catalog" | "customers" | "mayar-settings";

interface AdminDashboardPageProps {
  initialTab?: AdminTab;
}

export function AdminDashboardPage({ initialTab = "overview" }: AdminDashboardPageProps) {
  const navigate = useNavigate();
  const session = getSessionUser();
  const isAdmin = session?.role === "admin";
  const [tab, setTab] = useState<AdminTab>(initialTab);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [settings, setSettings] = useState<StoreSettings>({
    merchant_name: "Bingkay AR Studio",
    mayar_base_link: "https://mayar.id/bingkay",
    webhook_url: "https://bingkay.id/api/webhooks/mayar",
    admin_whatsapp: "6281234567890",
  });
  const [search, setSearch] = useState("");
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [settingsFeedback, setSettingsFeedback] = useState("Tersinkronisasi dengan database");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Add catalog modal
  const [modalOpen, setModalOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState("interactive");
  const [newPrice, setNewPrice] = useState(35000);
  const [newMayarLink, setNewMayarLink] = useState("");

  const loadAll = async () => {
    const [oRes, cRes, sRes, stRes] = await Promise.all([
      api.getOrders(),
      api.getCatalog(),
      api.getStats(),
      api.getSettings(),
    ]);
    setOrders(oRes.orders);
    setCatalog(cRes.items);
    setStats(sRes.stats);
    setSettings((prev) => ({ ...prev, ...stRes.settings }));
  };

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    if (!isAdmin) {
      navigate("/admin/masuk?redirect=/admin", { replace: true });
      return;
    }
    loadAll().catch(() => {});
  }, [isAdmin, navigate]);

  const customerRows = useMemo(() => {
    const map = new Map<
      string,
      { name: string; email: string; whatsapp: string; totalOrders: number; totalSpend: number }
    >();
    for (const acc of listRegisteredCustomers()) {
      map.set(acc.email.toLowerCase(), {
        name: acc.name,
        email: acc.email,
        whatsapp: acc.whatsapp,
        totalOrders: 0,
        totalSpend: 0,
      });
    }
    for (const o of orders) {
      const key = (o.buyer_email || o.buyer_name).toLowerCase();
      const prev = map.get(key) || {
        name: o.buyer_name,
        email: o.buyer_email || "-",
        whatsapp: o.buyer_whatsapp || "-",
        totalOrders: 0,
        totalSpend: 0,
      };
      prev.totalOrders += 1;
      if (o.status === "active") prev.totalSpend += o.price;
      map.set(key, prev);
    }
    return Array.from(map.values());
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter((o) =>
      `${o.invoice} ${o.buyer_name} ${o.recipient} ${o.title} ${o.method}`.toLowerCase().includes(q)
    );
  }, [orders, search]);

  const handleActivate = async (id: number) => {
    await api.updateOrder(id, { status: "active" });
    await loadAll();
  };

  const handleCreateCatalog = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.createCatalog({
      title: newTitle,
      category: newCategory,
      price: newPrice,
      mayar_link: newMayarLink,
    });
    setNewTitle("");
    setNewMayarLink("");
    setModalOpen(false);
    setTab("catalog");
    await loadAll();
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.saveSettings(settings);
    setSettingsFeedback("Pengaturan Mayar berhasil disimpan ke database.");
  };

  const tabTitle =
    tab === "overview"
      ? "Ringkasan & Pesanan"
      : tab === "catalog"
        ? "Katalog Kartu & Link Mayar"
        : tab === "customers"
          ? "Data Pelanggan"
          : "Pengaturan Mayar & Toko";

  if (!isAdmin) return null;

  return (
    <div className="app-shell">
      <aside className="sidebar d-none d-lg-flex p-3">
        <div className="px-2 py-2 mb-3 border-bottom">
          <Link to="/" className="font-display fw-bold fs-4 text-decoration-none text-dark">
            Bingkay AR
          </Link>
          <div className="meta-line mt-1">Panel Admin Toko (Dinamis)</div>
        </div>
        <nav className="d-flex flex-column gap-1 flex-grow-1" aria-label="Menu admin">
          <button type="button" className={`sidebar-link ${tab === "overview" ? "active" : ""}`} onClick={() => setTab("overview")}>
            <span>Ringkasan &amp; Pesanan</span>
            <span className="font-mono-num small">{stats?.total_orders ?? orders.length}</span>
          </button>
          <button type="button" className={`sidebar-link ${tab === "catalog" ? "active" : ""}`} onClick={() => setTab("catalog")}>
            <span>Katalog Kartu &amp; Link Mayar</span>
            <span className="font-mono-num small">{stats?.catalog_count ?? catalog.length}</span>
          </button>
          <button type="button" className={`sidebar-link ${tab === "customers" ? "active" : ""}`} onClick={() => setTab("customers")}>
            <span>Data Pelanggan</span>
            <span className="font-mono-num small">{customerRows.length}</span>
          </button>
          <button type="button" className={`sidebar-link ${tab === "mayar-settings" ? "active" : ""}`} onClick={() => setTab("mayar-settings")}>
            <span>Pengaturan Mayar &amp; Toko</span>
          </button>
        </nav>
        <div className="pt-3 border-top d-flex flex-column gap-1">
          <Link to="/dashboard/katalog" className="sidebar-link">Katalog Digital Gift</Link>
          <Link to="/dashboard/buat/ar/interactive" className="sidebar-link">Studio AR 3D</Link>
          <Link to="/" className="sidebar-link">Lihat Landing Page</Link>
          <button
            type="button"
            className="sidebar-link text-danger"
            onClick={() => {
              logoutUser();
              navigate("/admin/masuk");
            }}
          >
            <span>Keluar Admin</span>
          </button>
        </div>
      </aside>

      <div className="flex-grow-1 d-flex flex-column min-w-0">
        <header className="topbar px-3 px-md-4 py-3">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <div className="d-flex align-items-center gap-2 min-w-0">
              <button
                type="button"
                className="btn btn-outline-clean btn-sm d-lg-none px-2"
                onClick={() => setMobileNavOpen((v) => !v)}
                aria-expanded={mobileNavOpen}
              >
                Menu
              </button>
              <div className="text-truncate">
                <span className="meta-line d-none d-sm-inline">Bingkay AR Admin / </span>
                <span className="fw-semibold">{tabTitle}</span>
              </div>
            </div>
            <button type="button" className="btn btn-accent btn-sm flex-shrink-0" onClick={() => setModalOpen(true)}>
              + Desain
            </button>
          </div>

          {mobileNavOpen && (
            <div className="d-lg-none mt-3 pt-3 border-top d-flex flex-column gap-2">
              <Link to="/" className="sidebar-link" onClick={() => setMobileNavOpen(false)}>Lihat Landing Page</Link>
              <Link to="/customer" className="sidebar-link" onClick={() => setMobileNavOpen(false)}>Lihat Panel Pelanggan</Link>
            </div>
          )}
        </header>

        <div className="mobile-tab-strip d-lg-none">
          <button type="button" className={`btn btn-sm ${tab === "overview" ? "btn-accent" : "btn-outline-clean"}`} onClick={() => setTab("overview")}>
            Pesanan ({stats?.total_orders ?? orders.length})
          </button>
          <button type="button" className={`btn btn-sm ${tab === "catalog" ? "btn-accent" : "btn-outline-clean"}`} onClick={() => setTab("catalog")}>
            Katalog ({stats?.catalog_count ?? catalog.length})
          </button>
          <button type="button" className={`btn btn-sm ${tab === "customers" ? "btn-accent" : "btn-outline-clean"}`} onClick={() => setTab("customers")}>
            Pelanggan ({customerRows.length})
          </button>
          <button type="button" className={`btn btn-sm ${tab === "mayar-settings" ? "btn-accent" : "btn-outline-clean"}`} onClick={() => setTab("mayar-settings")}>
            Pengaturan Mayar
          </button>
        </div>

        <main className="p-3 p-md-4 flex-grow-1">
          <div className="row g-3 mb-4">
            <div className="col-6 col-xl-3">
              <div className="panel-surface p-3">
                <div className="meta-line">Omzet Aktif via Mayar</div>
                <div className="font-mono-num fs-4 fw-bold mt-1">{formatRupiah(stats?.revenue ?? 0)}</div>
              </div>
            </div>
            <div className="col-6 col-xl-3">
              <div className="panel-surface p-3">
                <div className="meta-line">Total Pesanan Kartu</div>
                <div className="font-mono-num fs-4 fw-bold mt-1">{stats?.total_orders ?? orders.length} Kartu</div>
              </div>
            </div>
            <div className="col-6 col-xl-3">
              <div className="panel-surface p-3">
                <div className="meta-line">Menunggu Pembayaran</div>
                <div className="font-mono-num fs-4 fw-bold mt-1">{stats?.pending_orders ?? 0} Pesanan</div>
              </div>
            </div>
            <div className="col-6 col-xl-3">
              <div className="panel-surface p-3">
                <div className="meta-line">Desain Terlaris</div>
                <div className="fw-bold fs-6 mt-2 text-truncate">{stats?.top_design ?? "-"}</div>
              </div>
            </div>
          </div>

          {tab === "overview" && (
            <section className="panel-surface overflow-hidden">
              <div className="p-3 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <h1 className="h6 fw-bold mb-0">Pesanan Masuk &amp; Status Invoice Mayar</h1>
                  <div className="meta-line">Kelola aktivasi pesanan langsung ke database</div>
                </div>
                <input
                  type="search"
                  className="form-control form-control-sm"
                  style={{ maxWidth: 260 }}
                  placeholder="Cari nama atau kode Mayar..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="table-responsive">
                <table className="table mb-0">
                  <thead>
                    <tr>
                      <th>Invoice Mayar</th>
                      <th>Pembeli</th>
                      <th>Desain Kartu</th>
                      <th>Metode Mayar</th>
                      <th className="text-end">Nominal</th>
                      <th>Status</th>
                      <th className="text-end">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.map((o) => (
                      <tr key={o.id}>
                        <td className="font-mono-num">{o.invoice}</td>
                        <td>
                          <div className="fw-semibold">{o.buyer_name}</div>
                          <div className="meta-line">{o.buyer_whatsapp}</div>
                        </td>
                        <td>{o.title}</td>
                        <td>{o.method}</td>
                        <td className="text-end font-mono-num">{formatRupiah(o.price)}</td>
                        <td>
                          <span className={o.status === "active" ? "status-text-paid" : "status-text-pending"}>
                            {o.status === "active" ? "Lunas · Kartu Aktif" : "Menunggu Bayar"}
                          </span>
                        </td>
                        <td className="text-end">
                          {o.status === "active" ? (
                            <button
                              type="button"
                              className="btn btn-outline-clean btn-sm"
                              onClick={() => {
                                navigator.clipboard?.writeText(buildCardShareUrl(o.slug));
                                setCopiedId(o.id);
                                setTimeout(() => setCopiedId(null), 1500);
                              }}
                            >
                              {copiedId === o.id ? "Tersalin" : "Salin Link AR"}
                            </button>
                          ) : (
                            <button type="button" className="btn btn-accent btn-sm" onClick={() => handleActivate(o.id)}>
                              Aktifkan
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "catalog" && (
            <section className="panel-surface overflow-hidden">
              <div className="p-3 border-bottom d-flex justify-content-between align-items-center flex-wrap gap-2">
                <div>
                  <h2 className="h6 fw-bold mb-0">Katalog Kartu Ucapan &amp; Payment Link Mayar</h2>
                  <div className="meta-line">Desain yang ditambahkan di sini langsung tampil di Landing Page</div>
                </div>
                <button type="button" className="btn btn-outline-clean btn-sm" onClick={() => setModalOpen(true)}>
                  + Produk Baru
                </button>
              </div>
              <div className="table-responsive">
                <table className="table mb-0">
                  <thead>
                    <tr>
                      <th>Nama Desain Kartu</th>
                      <th>Kategori</th>
                      <th>Tautan Checkout Mayar</th>
                      <th className="text-end">Harga</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {catalog.map((c) => (
                      <tr key={c.id}>
                        <td className="fw-semibold">{c.title}</td>
                        <td className="meta-line">{c.category}</td>
                        <td className="font-mono-num small">{c.mayar_link}</td>
                        <td className="text-end font-mono-num">{formatRupiah(c.price)}</td>
                        <td><span className="status-text-paid">Aktif</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "customers" && (
            <section className="panel-surface overflow-hidden">
              <div className="p-3 border-bottom d-flex justify-content-between align-items-center">
                <div>
                  <h2 className="h6 fw-bold mb-0">Direktori Pelanggan Bingkay AR</h2>
                  <div className="meta-line">Gabungan akun terdaftar &amp; riwayat pembeli Mayar</div>
                </div>
                <span className="badge rounded-pill" style={{ background: "#eff6ff", color: "#2563eb" }}>
                  {customerRows.length} Pelanggan
                </span>
              </div>
              <div className="table-responsive">
                <table className="table mb-0 small">
                  <thead>
                    <tr>
                      <th>Nama</th>
                      <th>Email</th>
                      <th>WhatsApp</th>
                      <th className="text-end">Pesanan</th>
                      <th className="text-end">Total Belanja</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customerRows.map((c) => (
                      <tr key={c.email + c.name}>
                        <td className="fw-semibold">{c.name}</td>
                        <td>{c.email}</td>
                        <td className="font-mono-num">{c.whatsapp}</td>
                        <td className="text-end font-mono-num">{c.totalOrders}</td>
                        <td className="text-end font-mono-num fw-semibold">{formatRupiah(c.totalSpend)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "mayar-settings" && (
            <section className="row g-4">
              <div className="col-lg-7">
                <div className="panel-surface p-4">
                  <h2 className="h6 fw-bold mb-1">Konfigurasi Payment Gateway Mayar</h2>
                  <div className="meta-line mb-4">Pengaturan tersimpan di database server.</div>
                  <form onSubmit={handleSaveSettings} className="d-flex flex-column gap-3">
                    <div>
                      <label className="form-label fw-semibold small">Nama Toko di Checkout Mayar</label>
                      <input
                        type="text"
                        className="form-control"
                        value={settings.merchant_name}
                        onChange={(e) => setSettings({ ...settings, merchant_name: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="form-label fw-semibold small">URL Profil / Payment Link Mayar</label>
                      <input
                        type="url"
                        className="form-control font-mono-num"
                        value={settings.mayar_base_link}
                        onChange={(e) => setSettings({ ...settings, mayar_base_link: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="form-label fw-semibold small">Endpoint Webhook Otomatis</label>
                      <input
                        type="text"
                        className="form-control font-mono-num"
                        value={settings.webhook_url}
                        onChange={(e) => setSettings({ ...settings, webhook_url: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="form-label fw-semibold small">Nomor WhatsApp Bantuan</label>
                      <input
                        type="tel"
                        className="form-control font-mono-num"
                        value={settings.admin_whatsapp}
                        onChange={(e) => setSettings({ ...settings, admin_whatsapp: e.target.value })}
                      />
                    </div>
                    <div className="d-flex justify-content-between align-items-center pt-2">
                      <span className="meta-line">{settingsFeedback}</span>
                      <button type="submit" className="btn btn-accent">Simpan Pengaturan</button>
                    </div>
                  </form>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>

      {modalOpen && (
        <div className="modal d-block" style={{ background: "rgba(15,23,42,.55)" }} role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header border-bottom">
                <h3 className="h6 fw-bold mb-0">Tambah Desain Kartu Ucapan Baru</h3>
                <button type="button" className="btn-close" onClick={() => setModalOpen(false)} aria-label="Tutup" />
              </div>
              <form onSubmit={handleCreateCatalog}>
                <div className="modal-body p-4 d-flex flex-column gap-3">
                  <div>
                    <label className="form-label fw-semibold small">Nama Desain</label>
                    <input
                      type="text"
                      className="form-control"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Contoh: Kartu Ucapan Hari Ibu Floral"
                    />
                  </div>
                  <div className="row g-2">
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Kategori</label>
                      <select className="form-select" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}>
                        <option value="interactive">Interactive Gift</option>
                        <option value="music">Musik &amp; Cerita</option>
                        <option value="narra">Narra Series</option>
                        <option value="hampers">Hampers &amp; Apresiasi</option>
                      </select>
                    </div>
                    <div className="col-6">
                      <label className="form-label fw-semibold small">Harga (Rp)</label>
                      <input
                        type="number"
                        className="form-control font-mono-num"
                        min={10000}
                        required
                        value={newPrice}
                        onChange={(e) => setNewPrice(Number(e.target.value))}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label fw-semibold small">Slug Link Mayar</label>
                    <input
                      type="text"
                      className="form-control font-mono-num"
                      value={newMayarLink}
                      onChange={(e) => setNewMayarLink(e.target.value)}
                      placeholder="mayar.id/bingkay/hari-ibu"
                    />
                  </div>
                </div>
                <div className="modal-footer border-top">
                  <button type="button" className="btn btn-outline-clean" onClick={() => setModalOpen(false)}>Batal</button>
                  <button type="submit" className="btn btn-accent">Tambahkan ke Katalog</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
