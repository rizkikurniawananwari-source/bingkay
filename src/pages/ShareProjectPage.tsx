import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api, buildCardShareUrl } from "../lib/api";
import type { OrderItem } from "../types";

export function ShareProjectPage() {
  const { slug = "" } = useParams();
  const [order, setOrder] = useState<OrderItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    document.title = "Bagikan & QR Kado | Bingkay AR";
    setLoading(true);
    api
      .getCardBySlug(slug, { preview: true })
      .then((res) => setOrder(res.card))
      .catch(() => setOrder(null))
      .finally(() => setLoading(false));
  }, [slug]);

  const shareUrl = order ? buildCardShareUrl(order.slug) : "";
  const qrUrl = shareUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=14&data=${encodeURIComponent(shareUrl)}`
    : "";

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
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
          <div className="d-flex gap-2">
            <Link to="/dashboard/katalog" className="btn btn-outline-clean btn-sm">
              + Buat Gift Baru
            </Link>
            <Link to="/dashboard" className="btn btn-accent btn-sm">
              Dashboard Saya
            </Link>
          </div>
        </div>
      </header>

      <main className="container py-4 py-md-5 flex-grow-1" style={{ maxWidth: 860 }}>
        {loading ? (
          <div className="text-center py-5 text-secondary">Menyiapkan halaman bagikan…</div>
        ) : !order ? (
          <div className="panel-surface p-5 text-center mx-auto" style={{ maxWidth: 460 }}>
            <h1 className="h5 fw-bold mb-2">Proyek Tidak Ditemukan</h1>
            <Link to="/dashboard" className="btn btn-accent btn-sm mt-2">
              Kembali ke Dashboard
            </Link>
          </div>
        ) : (
          <div className="panel-surface p-4 p-md-5">
            <div className="text-center mb-4">
              <span
                className="badge rounded-pill mb-2"
                style={{ background: "#eff6ff", color: "#2563eb", fontWeight: 700 }}
              >
                {order.status === "active" ? "Aktif · Siap Dibagikan" : "Menunggu Pembayaran"}
              </span>
              <h1 className="h3 fw-bold mb-1">
                Kado untuk {order.recipient} siap dikirim!
              </h1>
              <p className="small text-secondary mb-0">
                {order.title} · Invoice <span className="font-mono-num">{order.invoice}</span>
              </p>
            </div>

            <div className="row g-4 align-items-center">
              <div className="col-md-5 text-center">
                <div className="p-3 rounded-4 border bg-white d-inline-block">
                  <img
                    src={qrUrl}
                    alt={`QR Code untuk ${order.recipient}`}
                    width={220}
                    height={220}
                    className="rounded-2"
                  />
                  <div className="small fw-semibold mt-2 text-dark">Scan untuk Buka Kado</div>
                  <div className="text-muted font-mono-num" style={{ fontSize: 11 }}>
                    bingkay.ar/c/{order.slug}
                  </div>
                </div>
                <div className="mt-2">
                  <a
                    href={qrUrl}
                    download={`qr-bingkay-${order.slug}.png`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-outline-clean btn-sm"
                  >
                    Unduh Stiker QR HD
                  </a>
                </div>
              </div>

              <div className="col-md-7 d-flex flex-column gap-3">
                <div>
                  <label className="form-label small fw-semibold mb-1">Tautan Unik Penerima</label>
                  <div className="input-group">
                    <input
                      type="text"
                      readOnly
                      className="form-control font-mono-num small"
                      value={shareUrl}
                    />
                    <button
                      type="button"
                      className="btn btn-outline-clean"
                      style={{ borderRadius: "0 12px 12px 0" }}
                      onClick={() => void handleCopy()}
                    >
                      {copied ? "Tersalin!" : "Salin"}
                    </button>
                  </div>
                </div>

                <div className="p-3 rounded-3 border" style={{ background: "#f5f8fc" }}>
                  <div className="small fw-semibold mb-1">Pesan Ucapan:</div>
                  <p className="small text-secondary mb-0">{order.message}</p>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(
                      `Hai ${order.recipient}! Ada kado spesial "${order.title}" buat kamu dari Bingkay AR. Buka di sini ya: ${shareUrl}`
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-accent flex-grow-1"
                  >
                    Bagikan ke WhatsApp
                  </a>
                  <Link to={`/c/${order.slug}`} className="btn btn-outline-clean flex-grow-1">
                    Buka Halaman Penerima ↗
                  </Link>
                </div>

                <div className="d-flex justify-content-between align-items-center pt-2 border-top small text-secondary">
                  <span>Dibuka: {order.views_count} kali</span>
                  <Link to="/dashboard" className="text-primary fw-semibold text-decoration-none">
                    Edit Ucapan di Dashboard →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
