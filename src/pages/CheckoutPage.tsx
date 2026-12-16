import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, formatRupiah } from "../lib/api";
import type { OrderItem } from "../types";

const PAYMENT_METHODS = [
  { id: "QRIS Mayar", label: "QRIS Mayar (Semua E-Wallet & Mobile Banking)", badge: "Instan" },
  { id: "Virtual Account BCA / Mandiri", label: "Virtual Account (BCA, BRI, BNI, Mandiri)", badge: "Otomatis" },
  { id: "E-Wallet OVO / DANA", label: "E-Wallet (OVO, DANA, ShopeePay, LinkAja)", badge: "Cepat" },
];

export function CheckoutPage() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState<OrderItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [method, setMethod] = useState("QRIS Mayar");
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Checkout Mayar | Bingkay AR";
    setLoading(true);
    api
      .getCardBySlug(slug, { preview: true })
      .then((res) => {
        setOrder(res.card);
        if (res.card.method) setMethod(res.card.method);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Pesanan tidak ditemukan."))
      .finally(() => setLoading(false));
  }, [slug]);

  const handleConfirmPayment = async () => {
    if (!order) return;
    setConfirming(true);
    setError(null);
    try {
      await api.updateOrder(order.id, { status: "active" });
      navigate(`/dashboard/proyek/${order.slug}/bagikan`, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal memverifikasi pembayaran.");
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: "#fbfcff", color: "#0f172a" }}>
      <header className="site-header sticky-top">
        <div className="container py-2 d-flex justify-content-between align-items-center">
          <Link to="/dashboard" className="brand-wordmark d-inline-flex align-items-center gap-2">
            <span
              className="d-inline-flex align-items-center justify-content-center fw-bold text-white"
              style={{ width: 28, height: 28, borderRadius: 9, background: "#2563eb", fontSize: 14 }}
            >
              B
            </span>
            <span>Bingkay AR</span>
          </Link>
          <Link to="/dashboard" className="btn btn-outline-clean btn-sm">
            ← Dashboard
          </Link>
        </div>
      </header>

      <main className="container py-4 py-md-5 flex-grow-1" style={{ maxWidth: 940 }}>
        {loading ? (
          <div className="text-center py-5 text-secondary">Memuat rincian pembayaran Mayar…</div>
        ) : error || !order ? (
          <div className="bg-white border rounded-4 p-5 text-center mx-auto" style={{ maxWidth: 460 }}>
            <h1 className="h5 fw-bold mb-2">Invoice Tidak Ditemukan</h1>
            <p className="small text-secondary mb-3">{error || "Pesanan tidak ditemukan."}</p>
            <Link to="/dashboard" className="btn btn-accent btn-sm">
              Kembali ke Dashboard
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-4">
              <span className="badge rounded-pill mb-2" style={{ background: "#eff6ff", color: "#2563eb" }}>
                Checkout Pembayaran · Mayar
              </span>
              <h1 className="h3 fw-bold mb-1">Selesaikan pembayaran untuk menerbitkan kado</h1>
              <p className="small text-secondary mb-0">
                Invoice <span className="font-mono-num fw-semibold">{order.invoice}</span> · Sekali bayar, tanpa langganan.
              </p>
            </div>

            <div className="row g-4 align-items-start">
              {/* Left: Payment Methods */}
              <div className="col-lg-7">
                <div className="panel-surface p-4">
                  <h2 className="h6 fw-bold mb-3">Pilih Metode Pembayaran Mayar</h2>
                  <div className="d-flex flex-column gap-2 mb-4">
                    {PAYMENT_METHODS.map((m) => {
                      const active = method === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setMethod(m.id)}
                          className="w-100 text-start p-3 rounded-3 border d-flex align-items-center justify-content-between gap-2"
                          style={{
                            background: active ? "#eff6ff" : "#ffffff",
                            borderColor: active ? "#2563eb" : "#e2e8f0",
                          }}
                        >
                          <div>
                            <div className="fw-semibold small text-dark">{m.id}</div>
                            <div className="text-secondary" style={{ fontSize: 12 }}>
                              {m.label}
                            </div>
                          </div>
                          <span
                            className="badge rounded-pill"
                            style={{
                              background: active ? "#2563eb" : "#f1f5f9",
                              color: active ? "#ffffff" : "#475569",
                            }}
                          >
                            {m.badge}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* QRIS / VA Box */}
                  <div className="p-3 rounded-4 border text-center" style={{ background: "#f5f8fc" }}>
                    <div className="small fw-semibold text-primary mb-2">
                      {method.includes("QRIS") ? "Scan QRIS Mayar di Bawah Ini" : `Instruksi ${method}`}
                    </div>
                    {method.includes("QRIS") ? (
                      <img
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=190x190&margin=10&data=${encodeURIComponent(
                          `https://mayar.id/bingkay/pay/${order.invoice}`
                        )}`}
                        alt="QRIS Pembayaran Mayar"
                        width={190}
                        height={190}
                        className="border rounded-3 bg-white p-2 mx-auto mb-2"
                      />
                    ) : (
                      <div className="bg-white border rounded-3 p-3 mb-2 font-mono-num fw-bold fs-5">
                        8801 {order.invoice.replace(/\D/g, "").slice(0, 8)}
                      </div>
                    )}
                    <div className="small text-secondary">
                      Total tagihan: <strong className="font-mono-num text-dark">{formatRupiah(order.price)}</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right: Summary & Confirm */}
              <div className="col-lg-5">
                <div className="panel-surface p-4">
                  <h2 className="h6 fw-bold mb-3">Ringkasan Kado</h2>
                  <div className="d-grid gap-2 small mb-3 pb-3 border-bottom">
                    <div className="d-flex justify-content-between">
                      <span className="text-secondary">Produk</span>
                      <span className="fw-semibold text-end">{order.title}</span>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-secondary">Penerima</span>
                      <span className="fw-semibold">{order.recipient}</span>
                    </div>
                    <div className="d-flex justify-content-between">
                      <span className="text-secondary">Status saat ini</span>
                      <span className={order.status === "active" ? "status-text-paid" : "status-text-pending"}>
                        {order.status === "active" ? "Lunas / Aktif" : "Menunggu Bayar"}
                      </span>
                    </div>
                    <div className="d-flex justify-content-between pt-2 border-top">
                      <span className="fw-bold">Total Pembayaran</span>
                      <span className="fw-bold font-mono-num fs-6 text-primary">
                        {formatRupiah(order.price)}
                      </span>
                    </div>
                  </div>

                  {error && <div className="alert alert-danger py-2 small mb-3">{error}</div>}

                  {order.status === "active" ? (
                    <Link
                      to={`/dashboard/proyek/${order.slug}/bagikan`}
                      className="btn btn-accent w-100"
                    >
                      Sudah Lunas · Buka Halaman Bagikan →
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="btn btn-accent w-100"
                      disabled={confirming}
                      onClick={() => void handleConfirmPayment()}
                    >
                      {confirming ? "Memverifikasi Pembayaran…" : "Saya Sudah Bayar · Aktifkan Sekarang"}
                    </button>
                  )}

                  <a
                    href={`https://mayar.id/bingkay`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline-clean w-100 mt-2"
                  >
                    Buka Portal Mayar ↗
                  </a>

                  <p className="text-center text-secondary mt-3 mb-0" style={{ fontSize: 12 }}>
                    Setelah aktif, kamu langsung mendapatkan tautan unik, stiker QR HD, dan tombol bagikan ke WhatsApp.
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
