import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, buildCardShareUrl, formatRupiah } from "../lib/api";
import type { DashboardStats, OrderItem } from "../types";

type CustomerTab = "orders" | "editor" | "billing";

const MUSIC_OPTIONS = [
  "Akustik Hangat (Default)",
  "Piano Lembut Keluarga",
  "Instrumen Ceria Ulang Tahun",
  "Tanpa Musik (Hanya Suara Pengirim)",
];

export function CustomerDashboardPage() {
  const [tab, setTab] = useState<CustomerTab>("orders");
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Editor state
  const [editingOrderId, setEditingOrderId] = useState<number | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editRecipient, setEditRecipient] = useState("");
  const [editMessage, setEditMessage] = useState("");
  const [editMusic, setEditMusic] = useState(MUSIC_OPTIONS[0]);
  const [saveStatus, setSaveStatus] = useState("Pilih kartu dari daftar untuk diedit");
  const [saving, setSaving] = useState(false);

  // QR Modal state
  const [qrOrder, setQrOrder] = useState<OrderItem | null>(null);
  const [copyFeedback, setCopyFeedback] = useState("Siap dibagikan ke WhatsApp atau ditempel di kotak kado.");

  const loadData = async (filter = statusFilter) => {
    setLoading(true);
    try {
      const [ordersRes, statsRes] = await Promise.all([api.getOrders(filter), api.getStats()]);
      setOrders(ordersRes.orders);
      setStats(statsRes.stats);
      if (editingOrderId === null && ordersRes.orders.length > 0) {
        const first = ordersRes.orders[0];
        setEditingOrderId(first.id);
        setEditTitle(first.title);
        setEditRecipient(first.recipient);
        setEditMessage(first.message);
        setEditMusic(first.music || MUSIC_OPTIONS[0]);
        setSaveStatus("Siap disimpan ke database");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData(statusFilter);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [statusFilter]);

  const openEditor = (order: OrderItem) => {
    setEditingOrderId(order.id);
    setEditTitle(order.title);
    setEditRecipient(order.recipient);
    setEditMessage(order.message);
    setEditMusic(order.music || MUSIC_OPTIONS[0]);
    setSaveStatus("Siap disimpan ke database");
    setTab("editor");
  };

  const handleSaveEditor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingOrderId) return;
    setSaving(true);
    try {
      await api.updateOrder(editingOrderId, {
        title: editTitle,
        recipient: editRecipient,
        message: editMessage,
        music: editMusic,
      });
      setSaveStatus("Tersimpan ke database!");
      await loadData(statusFilter);
    } catch (err) {
      setSaveStatus(err instanceof Error ? err.message : "Gagal menyimpan");
    } finally {
      setSaving(false);
    }
  };

  const tabTitle =
    tab === "orders" ? "Kartu Ucapan Saya" : tab === "editor" ? "Edit Ucapan Mandiri" : "Riwayat Tagihan Mayar";

  return (
    <div className="app-shell">
      <aside className="sidebar d-none d-lg-flex p-3">
        <div className="px-2 py-2 mb-3 border-bottom">
          <Link to="/" className="font-display fw-bold fs-4 text-decoration-none text-dark">
            Bingkay AR
          </Link>
          <div className="meta-line mt-1">Panel Pelanggan (Dinamis)</div>
        </div>
        <nav className="d-flex flex-column gap-1 flex-grow-1" aria-label="Menu pelanggan">
          <button type="button" className={`sidebar-link ${tab === "orders" ? "active" : ""}`} onClick={() => setTab("orders")}>
            <span>Kartu Ucapan Saya</span>
            <span className="font-mono-num small">{stats?.total_orders ?? orders.length}</span>
          </button>
          <button type="button" className={`sidebar-link ${tab === "editor" ? "active" : ""}`} onClick={() => setTab("editor")}>
            <span>Edit Ucapan Mandiri</span>
          </button>
          <button type="button" className={`sidebar-link ${tab === "billing" ? "active" : ""}`} onClick={() => setTab("billing")}>
            <span>Riwayat Tagihan Mayar</span>
          </button>
        </nav>
        <div className="pt-3 border-top d-flex flex-column gap-1">
          <Link to="/digital-gifts" className="sidebar-link">Katalog Digital Gift</Link>
          <Link to="/studio" className="sidebar-link">Studio AR 3D</Link>
          <Link to="/" className="sidebar-link">Kembali ke Landing Page</Link>
          <Link to="/admin" className="sidebar-link">Buka Panel Admin</Link>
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
                <span className="meta-line d-none d-sm-inline">Bingkay AR / </span>
                <span className="fw-semibold">{tabTitle}</span>
              </div>
            </div>
            <Link to="/" className="btn btn-accent btn-sm flex-shrink-0">Pesan Kartu</Link>
          </div>

          {mobileNavOpen && (
            <div className="d-lg-none mt-3 pt-3 border-top d-flex flex-column gap-2">
              <Link to="/" className="sidebar-link" onClick={() => setMobileNavOpen(false)}>Kembali ke Landing Page</Link>
              <Link to="/admin" className="sidebar-link" onClick={() => setMobileNavOpen(false)}>Buka Panel Admin</Link>
            </div>
          )}
        </header>

        <div className="mobile-tab-strip d-lg-none">
          <button type="button" className={`btn btn-sm ${tab === "orders" ? "btn-accent" : "btn-outline-clean"}`} onClick={() => setTab("orders")}>
            Kartu Saya ({stats?.total_orders ?? orders.length})
          </button>
          <button type="button" className={`btn btn-sm ${tab === "editor" ? "btn-accent" : "btn-outline-clean"}`} onClick={() => setTab("editor")}>
            Edit Ucapan
          </button>
          <button type="button" className={`btn btn-sm ${tab === "billing" ? "btn-accent" : "btn-outline-clean"}`} onClick={() => setTab("billing")}>
            Riwayat Mayar
          </button>
        </div>

        <main className="p-3 p-md-4 flex-grow-1">
          <div className="row g-3 mb-4">
            <div className="col-sm-4">
              <div className="panel-surface p-3">
                <div className="meta-line">Total Kartu Ucapan</div>
                <div className="font-mono-num fs-3 fw-bold mt-1">{stats?.total_orders ?? orders.length} Kartu</div>
              </div>
            </div>
            <div className="col-sm-4">
              <div className="panel-surface p-3">
                <div className="meta-line">Status Aktif Siap Bagikan</div>
                <div className="font-mono-num fs-3 fw-bold mt-1">{stats?.active_orders ?? 0} Aktif</div>
              </div>
            </div>
            <div className="col-sm-4">
              <div className="panel-surface p-3">
                <div className="meta-line">Total Penerima Membuka AR</div>
                <div className="font-mono-num fs-3 fw-bold mt-1">{stats?.total_views ?? 0} Kali</div>
              </div>
            </div>
          </div>

          {tab === "orders" && (
            <section className="panel-surface overflow-hidden">
              <div className="p-3 border-bottom d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <h1 className="h6 fw-bold mb-0">Daftar Pesanan Kartu Ucapan AR</h1>
                  <div className="meta-line">Data tersinkronisasi langsung dengan database</div>
                </div>
                <select
                  className="form-select form-select-sm"
                  style={{ width: "auto" }}
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">Semua Status</option>
                  <option value="active">Aktif</option>
                  <option value="pending">Menunggu Pembayaran</option>
                </select>
              </div>

              <div className="table-responsive">
                <table className="table mb-0">
                  <thead>
                    <tr>
                      <th>Invoice Mayar</th>
                      <th>Desain &amp; Penerima</th>
                      <th>Link Kartu AR</th>
                      <th>Status</th>
                      <th className="text-end">Dibuka</th>
                      <th className="text-end">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {loading ? (
                      <tr><td colSpan={6} className="text-center py-4">Memuat data…</td></tr>
                    ) : orders.length === 0 ? (
                      <tr><td colSpan={6} className="text-center py-4">Belum ada pesanan pada filter ini.</td></tr>
                    ) : (
                      orders.map((order) => (
                        <tr key={order.id}>
                          <td className="font-mono-num">{order.invoice}</td>
                          <td>
                            <div className="fw-semibold">{order.title}</div>
                            <div className="meta-line">Untuk {order.recipient} · {formatRupiah(order.price)}</div>
                          </td>
                          <td className="font-mono-num small">
                            <Link to={`/c/${order.slug}`}>#/c/{order.slug}</Link>
                          </td>
                          <td>
                            <span className={order.status === "active" ? "status-text-paid" : "status-text-pending"}>
                              {order.status === "active" ? "Aktif" : "Menunggu Pembayaran"}
                            </span>
                          </td>
                          <td className="text-end font-mono-num">{order.views_count}</td>
                          <td className="text-end">
                            <div className="d-inline-flex gap-1">
                              <button type="button" className="btn btn-outline-clean btn-sm" onClick={() => openEditor(order)}>
                                Edit
                              </button>
                              <button
                                type="button"
                                className="btn btn-outline-clean btn-sm"
                                onClick={() => {
                                  setQrOrder(order);
                                  setCopyFeedback("Siap dibagikan ke WhatsApp atau ditempel di kotak kado.");
                                }}
                              >
                                QR &amp; Share
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {tab === "editor" && (
            <section className="row g-4">
              <div className="col-lg-6">
                <div className="panel-surface p-4">
                  <h2 className="h6 fw-bold mb-1">Edit Isi Ucapan Mandiri</h2>
                  <div className="meta-line mb-3">Perubahan langsung tersimpan ke database untuk link `/c/:slug`.</div>
                  <form onSubmit={handleSaveEditor} className="d-flex flex-column gap-3">
                    <div>
                      <label className="form-label fw-semibold small">Kartu yang Diedit</label>
                      <select
                        className="form-select"
                        value={editingOrderId ?? ""}
                        onChange={(e) => {
                          const found = orders.find((o) => o.id === Number(e.target.value));
                          if (found) openEditor(found);
                        }}
                      >
                        {orders.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.invoice} — {o.title} ({o.recipient})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="form-label fw-semibold small">Nama Penerima</label>
                      <input
                        type="text"
                        className="form-control"
                        required
                        value={editRecipient}
                        onChange={(e) => {
                          setEditRecipient(e.target.value);
                          setSaveStatus("Perubahan belum disimpan");
                        }}
                      />
                    </div>
                    <div>
                      <label className="form-label fw-semibold small">Teks Ucapan / Doa</label>
                      <textarea
                        className="form-control"
                        rows={3}
                        required
                        value={editMessage}
                        onChange={(e) => {
                          setEditMessage(e.target.value);
                          setSaveStatus("Perubahan belum disimpan");
                        }}
                      />
                    </div>
                    <div>
                      <label className="form-label fw-semibold small">Musik Latar AR</label>
                      <select
                        className="form-select"
                        value={editMusic}
                        onChange={(e) => {
                          setEditMusic(e.target.value);
                          setSaveStatus("Perubahan belum disimpan");
                        }}
                      >
                        {MUSIC_OPTIONS.map((m) => (
                          <option key={m} value={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                    <div className="d-flex align-items-center justify-content-between pt-2">
                      <span className="meta-line">{saveStatus}</span>
                      <button type="submit" className="btn btn-accent" disabled={saving || !editingOrderId}>
                        {saving ? "Menyimpan..." : "Simpan Perubahan"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>

              <div className="col-lg-6">
                <div className="panel-surface p-4 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="meta-line mb-2">Preview Tampilan Kartu AR di HP Penerima</div>
                    <div className="p-4 border rounded text-center bg-light">
                      <div className="meta-line mb-1">{editTitle}</div>
                      <h3 className="font-display h4 fw-bold mb-2">Untuk {editRecipient || "Penerima Spesial"}</h3>
                      <p className="text-secondary small mb-3">{editMessage}</p>
                      <div className="font-mono-num small text-muted">Audio: {editMusic}</div>
                    </div>
                  </div>
                  {editingOrderId && (
                    <div className="mt-3 pt-3 border-top d-flex justify-content-between align-items-center">
                      <span className="meta-line">Uji langsung kartu yang sudah disimpan</span>
                      <Link
                        to={`/c/${orders.find((o) => o.id === editingOrderId)?.slug || ""}`}
                        className="btn btn-outline-clean btn-sm"
                      >
                        Buka Kartu AR
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          {tab === "billing" && (
            <section className="panel-surface overflow-hidden">
              <div className="p-3 border-bottom">
                <h2 className="h6 fw-bold mb-0">Riwayat Tagihan &amp; Pembayaran Mayar</h2>
                <div className="meta-line">Tersinkronisasi otomatis dengan daftar pesanan</div>
              </div>
              <div className="table-responsive">
                <table className="table mb-0">
                  <thead>
                    <tr>
                      <th>No. Invoice Mayar</th>
                      <th>Produk</th>
                      <th>Metode Mayar</th>
                      <th className="text-end">Nominal</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id}>
                        <td className="font-mono-num">{o.invoice}</td>
                        <td>{o.title} · Untuk {o.recipient}</td>
                        <td>{o.method}</td>
                        <td className="text-end font-mono-num">{formatRupiah(o.price)}</td>
                        <td>
                          <span className={o.status === "active" ? "status-text-paid" : "status-text-pending"}>
                            {o.status === "active" ? "Lunas" : "Menunggu Pembayaran"}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>

      {qrOrder && (
        <div className="modal d-block" style={{ background: "rgba(15,23,42,.55)" }} role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow">
              <div className="modal-header border-bottom">
                <h3 className="h6 fw-bold mb-0">{qrOrder.title}</h3>
                <button type="button" className="btn-close" onClick={() => setQrOrder(null)} aria-label="Tutup" />
              </div>
              <div className="modal-body p-4 text-center">
                <div className="border rounded p-3 bg-white mb-3 d-inline-block">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(
                      buildCardShareUrl(qrOrder.slug)
                    )}`}
                    alt="QR tautan kartu"
                    width={180}
                    height={180}
                    className="d-block"
                  />
                </div>
                <div className="input-group input-group-sm mb-3">
                  <input type="text" className="form-control font-mono-num" readOnly value={buildCardShareUrl(qrOrder.slug)} />
                  <button
                    type="button"
                    className="btn btn-outline-clean"
                    onClick={() => {
                      navigator.clipboard?.writeText(buildCardShareUrl(qrOrder.slug));
                      setCopyFeedback("Link berhasil disalin ke clipboard.");
                    }}
                  >
                    Salin Link
                  </button>
                </div>
                <div className="meta-line mb-3">{copyFeedback}</div>
                <div className="d-flex gap-2">
                  <Link to={`/c/${qrOrder.slug}`} className="btn btn-outline-clean w-50">
                    Buka Kartu AR
                  </Link>
                  <button
                    type="button"
                    className="btn btn-accent w-50"
                    onClick={() => {
                      const url = buildCardShareUrl(qrOrder.slug);
                      window.open(`https://wa.me/?text=${encodeURIComponent("Lihat kartu ucapan AR ini: " + url)}`, "_blank", "noopener");
                    }}
                  >
                    Kirim WhatsApp
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
