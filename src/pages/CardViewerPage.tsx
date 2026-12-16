import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArCardStage, type ArCardStageHandle } from "../components/ArCardStage";
import { DigitalGiftPreviewPhone } from "../components/DigitalGiftPreviewPhone";
import { GiftStoryChapters, type StoryChapter } from "../components/GiftStoryFlow";
import { api } from "../lib/api";
import { DIGITAL_GIFTS } from "../lib/digital-gifts";
import type { OrderItem } from "../types";
import "../styles/digital-gifts.css";

export function CardViewerPage() {
  const { slug = "" } = useParams();
  const [card, setCard] = useState<OrderItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const arStageRef = useRef<ArCardStageHandle>(null);
  const [arRunning, setArRunning] = useState(false);
  const [arStoryChapter, setArStoryChapter] = useState<StoryChapter | null>(null);

  useEffect(() => {
    document.body.className = "";
    setLoading(true);
    setError(null);
    const viewedKey = `bingkay.viewed.${slug}`;
    const alreadyViewed = typeof sessionStorage !== "undefined" && sessionStorage.getItem(viewedKey) === "1";
    api
      .getCardBySlug(slug, { preview: alreadyViewed })
      .then((res) => {
        setCard(res.card);
        document.title = `Untuk ${res.card.recipient} | Bingkay AR`;
        try {
          sessionStorage.setItem(viewedKey, "1");
        } catch {}
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Kartu tidak ditemukan"))
      .finally(() => setLoading(false));
  }, [slug]);

  // Detect if this order is a Digital Gift format (e.g. "Ujian Sayang · Digital Gift")
  const matchedDigitalGift = useMemo(() => {
    if (!card) return null;
    const lower = card.title.toLowerCase();
    if (!lower.includes("digital gift")) return null;
    return DIGITAL_GIFTS.find((g) => lower.startsWith(g.title.toLowerCase())) || null;
  }, [card]);

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: "#fbfcff", color: "#0f172a" }}>
      <header className="site-header sticky-top">
        <div className="container py-2 d-flex justify-content-between align-items-center">
          <Link to="/" className="brand-wordmark d-inline-flex align-items-center gap-2">
            <span
              className="d-inline-flex align-items-center justify-content-center fw-bold text-white"
              style={{ width: 28, height: 28, borderRadius: 9, background: "#2563eb", fontSize: 14 }}
            >
              B
            </span>
            <span>Bingkay AR</span>
          </Link>
          <div className="d-flex gap-2">
            <Link to="/katalog" className="btn btn-outline-clean btn-sm">Buat Kado Kamu</Link>
          </div>
        </div>
      </header>

      <main className="container py-4 py-md-5 flex-grow-1">
        {loading ? (
          <div className="text-center py-5 text-secondary">Memuat kado spesialmu…</div>
        ) : error || !card ? (
          <div className="panel-surface text-center py-5 p-4 mx-auto" style={{ maxWidth: 480 }}>
            <h1 className="h5 fw-bold mb-2">Kado Tidak Ditemukan</h1>
            <p className="text-secondary small mb-3">{error || "Pastikan tautan atau kode QR sudah benar."}</p>
            <Link to="/" className="btn btn-accent btn-sm">Kembali ke Beranda</Link>
          </div>
        ) : (
          <>
            {card.status === "pending" && (
              <div
                className="mb-4 p-3 rounded-4 border d-flex flex-wrap align-items-center justify-content-between gap-2"
                style={{ background: "#eff6ff", borderColor: "#bfdbfe" }}
              >
                <div className="small">
                  <strong className="text-primary">Mode Pratinjau (Belum Aktif)</strong> — Selesaikan pembayaran Mayar agar kado ini aktif penuh untuk penerima.
                </div>
                <Link to={`/dashboard/checkout/${card.slug}`} className="btn btn-accent btn-sm">
                  Selesaikan Pembayaran Mayar →
                </Link>
              </div>
            )}

            {matchedDigitalGift ? (
              <div className="row align-items-center justify-content-center g-4">
                <div className="col-lg-5">
                  <div className="panel-surface p-4">
                    <span
                      className="badge rounded-pill mb-2"
                      style={{ background: "#eff6ff", color: "#2563eb", fontWeight: 600 }}
                    >
                      Digital Gift · Bingkay AR
                    </span>
                    <h1 className="h3 fw-bold mb-2">Untuk {card.recipient}</h1>
                    <p className="text-secondary mb-3">{card.message}</p>
                    <div className="small text-muted mb-3">
                      <div>Dari: <strong>{card.buyer_name}</strong></div>
                      <div>Format: {matchedDigitalGift.title} · Dibuka {card.views_count} kali</div>
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      <Link to="/katalog" className="btn btn-accent btn-sm flex-grow-1">
                        Buat Kado Seperti Ini
                      </Link>
                      <Link to={`/dashboard/proyek/${card.slug}/bagikan`} className="btn btn-outline-clean btn-sm">
                        QR &amp; Bagikan
                      </Link>
                    </div>
                  </div>
                </div>
                <div className="col-lg-5 d-flex justify-content-center">
                  <div style={{ width: "100%", maxWidth: 320 }}>
                    <DigitalGiftPreviewPhone
                      gift={matchedDigitalGift}
                      recipient={card.recipient}
                      sender={card.buyer_name}
                      message={card.message}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="row align-items-center g-4">
                <div className="col-lg-5">
                  <div className="panel-surface p-4">
                    <div className="meta-line mb-1">{card.title}</div>
                    <h1 className="h3 fw-bold mb-2">Untuk {card.recipient}</h1>
                    <p className="text-secondary mb-3">{card.message}</p>
                    <div className="small text-muted mb-3">
                      <div>Audio: {card.music}</div>
                      <div>Dibuka: {card.views_count} kali · Status: {card.status === "active" ? "Aktif" : "Menunggu Pembayaran"}</div>
                    </div>
                    <div className="d-grid gap-2">
                      <button
                        type="button"
                        className="btn btn-accent w-100 py-2"
                        disabled={arRunning}
                        onClick={() => void arStageRef.current?.start()}
                      >
                        1. Buka Kado 3D di Kamera AR
                      </button>
                      <button
                        type="button"
                        className="btn btn-outline-clean w-100 py-2"
                        onClick={() => setArStoryChapter("letter")}
                      >
                        2. Baca Surat → Galeri Foto → Penutup
                      </button>
                    </div>
                  </div>
                </div>
                <div className="col-lg-7">
                  {arStoryChapter !== null ? (
                    <div className="panel-surface p-4">
                      <GiftStoryChapters
                        chapter={arStoryChapter}
                        recipient={card.recipient}
                        sender={card.buyer_name}
                        letter={card.message}
                        accent="#2563eb"
                        onNextChapter={(next) => setArStoryChapter(next)}
                        onRestart={() => setArStoryChapter(null)}
                        onClose={() => setArStoryChapter(null)}
                      />
                    </div>
                  ) : (
                    <ArCardStage
                      ref={arStageRef}
                      presetKey={card.demo_key}
                      recipient={card.recipient}
                      sender={card.buyer_name}
                      message={card.message}
                      footerText={`bingkay.ar/c/${card.slug}`}
                      onSessionChange={setArRunning}
                    />
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
