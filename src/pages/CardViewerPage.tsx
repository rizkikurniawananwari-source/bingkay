import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArCardStage, type ArCardStageHandle } from "../components/ArCardStage";
import { api } from "../lib/api";
import type { OrderItem } from "../types";

export function CardViewerPage() {
  const { slug = "" } = useParams();
  const [card, setCard] = useState<OrderItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const arStageRef = useRef<ArCardStageHandle>(null);
  const [arRunning, setArRunning] = useState(false);

  useEffect(() => {
    document.body.className = "";
    setLoading(true);
    setError(null);
    api
      .getCardBySlug(slug)
      .then((res) => setCard(res.card))
      .catch((err) => setError(err instanceof Error ? err.message : "Kartu tidak ditemukan"))
      .finally(() => setLoading(false));
  }, [slug]);

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: "#fbf9f5" }}>
      <header className="site-header sticky-top">
        <div className="container py-2 d-flex justify-content-between align-items-center">
          <Link to="/" className="brand-wordmark">Bingkay AR</Link>
          <div className="d-flex gap-2">
            <Link to="/digital-gifts" className="btn btn-outline-clean btn-sm">Digital Gift</Link>
            <Link to="/customer" className="btn btn-outline-clean btn-sm">Panel Pelanggan</Link>
          </div>
        </div>
      </header>

      <main className="container py-4 py-md-5 flex-grow-1">
        {loading ? (
          <div className="text-center py-5">Memuat kartu ucapan AR…</div>
        ) : error || !card ? (
          <div className="text-center py-5 border rounded bg-white p-4 mx-auto" style={{ maxWidth: 480 }}>
            <h1 className="h5 fw-bold mb-2">Kartu AR Tidak Ditemukan</h1>
            <p className="text-secondary small mb-3">{error || "Pastikan tautan atau kode QR sudah benar."}</p>
            <Link to="/" className="btn btn-accent btn-sm">Kembali ke Beranda</Link>
          </div>
        ) : (
          <div className="row align-items-center g-4">
            <div className="col-lg-5">
              <div className="panel-surface p-4 bg-white border rounded-4">
                <div className="meta-line mb-1">{card.title}</div>
                <h1 className="font-display h3 fw-bold mb-2">Untuk {card.recipient}</h1>
                <p className="text-secondary mb-3">{card.message}</p>
                <div className="small text-muted mb-3">
                  <div>Audio: {card.music}</div>
                  <div>Dibuka: {card.views_count} kali · Status: {card.status === "active" ? "Aktif" : "Menunggu Pembayaran"}</div>
                </div>
                <button
                  type="button"
                  className="btn btn-accent w-100 py-2"
                  disabled={arRunning}
                  onClick={() => void arStageRef.current?.start()}
                >
                  Buka Kartu dalam Kamera AR
                </button>
              </div>
            </div>
            <div className="col-lg-7">
              <ArCardStage
                ref={arStageRef}
                presetKey={card.demo_key}
                recipient={card.recipient}
                message={card.message}
                footerText={`bingkay.ar/c/${card.slug}`}
                onSessionChange={setArRunning}
              />
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
