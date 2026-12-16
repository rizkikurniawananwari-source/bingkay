import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { DigitalGiftCover } from "../components/DigitalGiftCover";
import { DigitalGiftPreviewPhone } from "../components/DigitalGiftPreviewPhone";
import { api, buildCardShareUrl } from "../lib/api";
import {
  DIGITAL_GIFTS,
  formatIdr,
  GIFT_FILTERS,
  type DigitalGiftItem,
  type DigitalGiftSlug,
  type GiftFilterKey,
} from "../lib/digital-gifts";
import type { OrderItem } from "../types";
import "../styles/digital-gifts.css";

type SidebarSection = "katalog" | "gift-saya" | "pembayaran";

interface SavedDigitalGift {
  id: string;
  slug: DigitalGiftSlug;
  title: string;
  recipient: string;
  sender: string;
  message: string;
  price: number;
  status: "draft" | "active";
  shareSlug?: string;
  createdAt: string;
}

const MY_GIFTS_KEY = "bingkay.digital_gifts.v1";

function loadMyGifts(): SavedDigitalGift[] {
  try {
    const raw = localStorage.getItem(MY_GIFTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function DigitalGiftsCatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth > 900 : true
  );
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [section, setSection] = useState<SidebarSection>("katalog");

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<GiftFilterKey>("all");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Saved gifts & orders
  const [myGifts, setMyGifts] = useState<SavedDigitalGift[]>(loadMyGifts);
  const [orders, setOrders] = useState<OrderItem[]>([]);

  // Builder / Checkout modal state
  const [builderGift, setBuilderGift] = useState<DigitalGiftItem | null>(null);
  const [bRecipient, setBRecipient] = useState("");
  const [bSender, setBSender] = useState("");
  const [bMessage, setBMessage] = useState("");
  const [bThemeIdx, setBThemeIdx] = useState(0);
  const [bBuyerWa, setBBuyerWa] = useState("");
  const [bBuyerEmail, setBBuyerEmail] = useState("");
  const [bMethod, setBMethod] = useState("QRIS Mayar");
  const [bSubmitting, setBSubmitting] = useState(false);
  const [bCreatedOrder, setBCreatedOrder] = useState<OrderItem | null>(null);
  const [bError, setBError] = useState<string | null>(null);

  const previewSlug = searchParams.get("catalog") as DigitalGiftSlug | null;
  const previewGift = useMemo(
    () => DIGITAL_GIFTS.find((g) => g.slug === previewSlug) || null,
    [previewSlug]
  );

  useEffect(() => {
    document.title = "Mau ngasih kado apa? | Bingkay AR";
    api
      .getOrders()
      .then((res) => setOrders(res.orders))
      .catch(() => {});
  }, []);

  // Keyboard shortcuts: Ctrl+B (sidebar), Ctrl+K (search), Escape (close modals)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebarOpen((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSection("katalog");
        setTimeout(() => searchInputRef.current?.focus(), 20);
      } else if (e.key === "Escape") {
        setSwitcherOpen(false);
        setGuideOpen(false);
        if (builderGift) {
          setBuilderGift(null);
        } else if (previewSlug) {
          setSearchParams((prev) => {
            const next = new URLSearchParams(prev);
            next.delete("catalog");
            return next;
          });
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [builderGift, previewSlug, setSearchParams]);

  const filteredGifts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return DIGITAL_GIFTS.filter((item) => {
      const matchFilter = activeFilter === "all" || item.categories.includes(activeFilter);
      const hay = `${item.title} ${item.description} ${item.keywords}`.toLowerCase();
      const matchSearch = !q || hay.includes(q);
      return matchFilter && matchSearch;
    });
  }, [activeFilter, searchQuery]);

  const openPreview = (slug: DigitalGiftSlug) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("catalog", slug);
      return next;
    });
  };

  const closePreview = () => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("catalog");
      return next;
    });
  };

  const openBuilder = (gift: DigitalGiftItem) => {
    closePreview();
    setBuilderGift(gift);
    setBRecipient(gift.defaultRecipient);
    setBSender(gift.defaultSender);
    setBMessage(gift.defaultMessage);
    setBThemeIdx(0);
    setBCreatedOrder(null);
    setBError(null);
  };

  const handleSaveAndOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!builderGift) return;
    setBSubmitting(true);
    setBError(null);
    try {
      const res = await api.createOrder({
        title: `${builderGift.title} · Digital Gift`,
        demo_key: builderGift.demoKey,
        price: builderGift.price,
        buyer_name: bSender.trim() || "Pengirim Bingkay",
        buyer_whatsapp: bBuyerWa.trim() || "-",
        buyer_email: bBuyerEmail.trim() || "gift@bingkay.ar",
        recipient: bRecipient.trim() || builderGift.defaultRecipient,
        message: bMessage.trim() || builderGift.defaultMessage,
        music: "Audio Bawaan Digital Gift",
        method: bMethod,
      });

      const saved: SavedDigitalGift = {
        id: `dg-${Date.now()}`,
        slug: builderGift.slug,
        title: builderGift.title,
        recipient: bRecipient.trim() || builderGift.defaultRecipient,
        sender: bSender.trim() || builderGift.defaultSender,
        message: bMessage.trim() || builderGift.defaultMessage,
        price: builderGift.price,
        status: "active",
        shareSlug: res.order.slug,
        createdAt: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
      };
      const nextGifts = [saved, ...myGifts].slice(0, 20);
      setMyGifts(nextGifts);
      try {
        localStorage.setItem(MY_GIFTS_KEY, JSON.stringify(nextGifts));
      } catch {}

      setOrders((prev) => [res.order, ...prev]);
      setBCreatedOrder(res.order);
    } catch (err) {
      setBError(err instanceof Error ? err.message : "Gagal membuat kado digital.");
    } finally {
      setBSubmitting(false);
    }
  };

  const activeTheme = builderGift?.themes[bThemeIdx] || builderGift?.themes[0];

  return (
    <div className="dg-shell">
      {/* TOP BAR */}
      <header className="dg-topbar">
        <div className="dg-topbar-left">
          <button
            type="button"
            className="dg-icon-btn"
            aria-label="Ciutkan sidebar"
            title="Ciutkan sidebar (Ctrl+B)"
            onClick={() => setSidebarOpen((v) => !v)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <line x1="9" y1="3" x2="9" y2="21" />
            </svg>
          </button>

          <Link to="/" className="dg-brand">
            <span className="dg-brand-dot" aria-hidden="true" />
            <span>Bingkay AR</span>
          </Link>

          <div className="dg-switcher-wrap">
            <button
              type="button"
              className="dg-switcher-btn"
              aria-expanded={switcherOpen}
              onClick={() => setSwitcherOpen((v) => !v)}
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="20 12 20 22 4 22 4 12" />
                <rect x="2" y="7" width="20" height="5" />
                <line x1="12" y1="22" x2="12" y2="7" />
                <path d="M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z" />
                <path d="M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z" />
              </svg>
              <span>Digital Gift</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {switcherOpen && (
              <div className="dg-switcher-menu" role="menu">
                <Link to="/digital-gifts" className="dg-switcher-item active" onClick={() => setSwitcherOpen(false)}>
                  <span>Digital Gift</span>
                  <span>✓</span>
                </Link>
                <Link to="/" className="dg-switcher-item" onClick={() => setSwitcherOpen(false)}>
                  <span>Kartu Ucapan AR</span>
                </Link>
                <Link to="/studio" className="dg-switcher-item" onClick={() => setSwitcherOpen(false)}>
                  <span>Studio AR 3D</span>
                </Link>
                <a href="./reveal-date/" className="dg-switcher-item">
                  <span>Reveal Date Video</span>
                  <span>↗</span>
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="dg-topbar-right">
          <button
            type="button"
            className="dg-cmd-btn"
            onClick={() => {
              setSection("katalog");
              setTimeout(() => searchInputRef.current?.focus(), 20);
            }}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>Cari kado, menu, panduan…</span>
            <span className="dg-cmd-kbd">Ctrl K</span>
          </button>

          <button
            type="button"
            className="dg-icon-btn"
            aria-label="Panduan Digital Gift"
            title="Panduan"
            onClick={() => setGuideOpen(true)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </button>

          <Link to="/customer" className="dg-avatar-link" title="Panel Pelanggan Bingkay AR">
            BA
          </Link>
        </div>
      </header>

      {/* BODY: SIDEBAR + MAIN */}
      <div className="dg-body">
        {sidebarOpen && (
          <aside className="dg-sidebar" aria-label="Menu Digital Gift">
            <div className="dg-sidebar-title">Digital Gift</div>

            <button
              type="button"
              className={`dg-nav-item ${section === "gift-saya" ? "active" : ""}`}
              onClick={() => setSection("gift-saya")}
            >
              <span className="dg-nav-left">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 12 20 22 4 22 4 12" />
                  <rect x="2" y="7" width="20" height="5" />
                  <line x1="12" y1="22" x2="12" y2="7" />
                </svg>
                <span>Gift saya</span>
              </span>
              {myGifts.length > 0 && <span className="dg-nav-badge">{myGifts.length}</span>}
            </button>

            <button
              type="button"
              className={`dg-nav-item ${section === "katalog" ? "active" : ""}`}
              onClick={() => setSection("katalog")}
            >
              <span className="dg-nav-left">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="3" y="4" width="18" height="16" rx="2" />
                  <path d="M7 8h10M7 12h6" />
                </svg>
                <span>Buat gift</span>
              </span>
            </button>

            <button
              type="button"
              className={`dg-nav-item ${section === "pembayaran" ? "active" : ""}`}
              onClick={() => setSection("pembayaran")}
            >
              <span className="dg-nav-left">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
                <span>Pembayaran</span>
              </span>
            </button>

            <button
              type="button"
              className="dg-nav-item"
              onClick={() => setGuideOpen(true)}
            >
              <span className="dg-nav-left">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
                  <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
                </svg>
                <span>Panduan</span>
              </span>
              <span style={{ fontSize: 12, opacity: 0.65 }}>↗</span>
            </button>
          </aside>
        )}

        <main className="dg-main">
          {section === "katalog" && (
            <>
              <h1 className="dg-heading">Mau ngasih kado apa?</h1>
              <p className="dg-subtitle">
                Bayar sekali per gift · aktif 3 bulan · bisa diedit kapan aja selama aktif.
              </p>

              {/* Search Bar */}
              <div className="dg-search-wrap">
                <svg
                  className="dg-search-icon"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="search"
                  className="dg-search-input"
                  placeholder="Cari kado: ulang tahun, lagu, maaf…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="dg-search-clear"
                    aria-label="Hapus pencarian"
                    onClick={() => setSearchQuery("")}
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Filter Chips */}
              <nav className="dg-filters" aria-label="Saring kado">
                {GIFT_FILTERS.map((f) => {
                  const active = activeFilter === f.key;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      className={`dg-chip ${active ? "active" : ""}`}
                      onClick={() => setActiveFilter(f.key)}
                    >
                      <span>{f.label}</span>
                      {f.key === "all" && <span className="dg-chip-count">{DIGITAL_GIFTS.length}</span>}
                    </button>
                  );
                })}
              </nav>

              {/* Catalog Grid */}
              {filteredGifts.length === 0 ? (
                <div className="bg-white border rounded-4 p-5 text-center">
                  <p className="mb-3 text-secondary">Tidak ada template kado digital yang cocok dengan pencarianmu.</p>
                  <button
                    type="button"
                    className="dg-btn-outline px-4"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveFilter("all");
                    }}
                  >
                    Tampilkan semua 8 kado
                  </button>
                </div>
              ) : (
                <div className="gift-catalog-grid">
                  {filteredGifts.map((gift) => (
                    <article className="dg-card" key={gift.slug}>
                      <button
                        type="button"
                        className="dg-card-thumb"
                        aria-label={`Lihat contoh ${gift.title}`}
                        onClick={() => openPreview(gift.slug)}
                      >
                        {gift.isAr && <span className="dg-ar-badge">AR 3D</span>}
                        <DigitalGiftCover slug={gift.slug} />
                      </button>

                      <div className="dg-card-body">
                        <h3 className="dg-card-title">{gift.title}</h3>
                        <p className="dg-card-desc">{gift.description}</p>
                        <div className="dg-card-prices">
                          <span className="dg-price-old">{formatIdr(gift.originalPrice)}</span>
                          <span className="dg-price-now">{formatIdr(gift.price)}</span>
                        </div>
                        <div className="dg-card-actions">
                          <button
                            type="button"
                            className="dg-btn-outline"
                            onClick={() => openPreview(gift.slug)}
                          >
                            Contoh
                          </button>
                          <button
                            type="button"
                            className="dg-btn-primary"
                            onClick={() => openBuilder(gift)}
                          >
                            Pakai
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}

          {section === "gift-saya" && (
            <>
              <h1 className="dg-heading">Gift saya</h1>
              <p className="dg-subtitle">Daftar kado digital yang sudah kamu buat di Bingkay AR.</p>
              {myGifts.length === 0 ? (
                <div className="bg-white border rounded-4 p-5 text-center">
                  <p className="text-secondary mb-3">Belum ada Digital Gift yang kamu buat. Pilih template dulu yuk!</p>
                  <button type="button" className="dg-btn-primary px-4" onClick={() => setSection("katalog")}>
                    Jelajahi Katalog Kado
                  </button>
                </div>
              ) : (
                <div className="row g-3">
                  {myGifts.map((g) => (
                    <div className="col-md-6 col-xl-4" key={g.id}>
                      <div className="bg-white border rounded-4 p-3 h-100 d-flex flex-column justify-content-between">
                        <div>
                          <div className="d-flex justify-content-between align-items-center mb-1">
                            <span className="fw-bold">{g.title}</span>
                            <span className="badge rounded-pill text-bg-success">Aktif</span>
                          </div>
                          <div className="small text-secondary mb-2">
                            Untuk <strong>{g.recipient}</strong> · dari {g.sender} · {g.createdAt}
                          </div>
                          <p className="small text-secondary mb-3">{g.message}</p>
                        </div>
                        <div className="d-flex gap-2">
                          {g.shareSlug && (
                            <Link to={`/c/${g.shareSlug}`} className="dg-btn-primary flex-grow-1 text-decoration-none">
                              Buka Kartu
                            </Link>
                          )}
                          <button
                            type="button"
                            className="dg-btn-outline px-3"
                            onClick={() => openPreview(g.slug)}
                          >
                            Preview
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {section === "pembayaran" && (
            <>
              <h1 className="dg-heading">Pembayaran</h1>
              <p className="dg-subtitle">Riwayat transaksi Digital Gift &amp; Kartu AR melalui Mayar.</p>
              <div className="bg-white border rounded-4 overflow-hidden">
                <div className="table-responsive">
                  <table className="table align-middle mb-0 small">
                    <thead className="table-light">
                      <tr>
                        <th>Invoice</th>
                        <th>Produk</th>
                        <th>Penerima</th>
                        <th>Metode</th>
                        <th>Nominal</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {orders.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-4 text-secondary">
                            Belum ada transaksi tercatat.
                          </td>
                        </tr>
                      ) : (
                        orders.map((o) => (
                          <tr key={o.id}>
                            <td className="font-mono-num">{o.invoice}</td>
                            <td className="fw-semibold">{o.title}</td>
                            <td>{o.recipient}</td>
                            <td>{o.method}</td>
                            <td className="font-mono-num">{formatIdr(o.price)}</td>
                            <td>
                              <span className={`badge rounded-pill ${o.status === "active" ? "text-bg-success" : "text-bg-warning"}`}>
                                {o.status === "active" ? "Lunas" : "Menunggu"}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </main>
      </div>

      {/* LIVE PREVIEW MODAL ("Contoh") */}
      {previewGift && (
        <div
          className="dg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Contoh ${previewGift.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closePreview();
          }}
        >
          <div className="dg-modal">
            <div className="dg-modal-head">
              <div>
                <h2 className="dg-modal-title">{previewGift.title}</h2>
                <p className="dg-modal-sub">{previewGift.durationLabel}</p>
              </div>
              <button type="button" className="dg-modal-close" aria-label="Tutup" onClick={closePreview}>
                ×
              </button>
            </div>

            <div className="dg-modal-grid">
              <div>
                <DigitalGiftPreviewPhone gift={previewGift} />
                <div className="dg-phone-caption">Contoh live, bisa diklik kayak penerima</div>
              </div>

              <div>
                <h3 className="dg-feature-heading">Yang bisa kamu isi</h3>
                <ul className="dg-feature-list">
                  {previewGift.customizableItems.map((feat) => (
                    <li key={feat}>{feat}</li>
                  ))}
                  <li><strong>{previewGift.templateSummary}</strong></li>
                </ul>

                <button
                  type="button"
                  className="dg-cta-full"
                  onClick={() => openBuilder(previewGift)}
                >
                  Mulai bikin · gratis sampai kirim
                </button>
                {previewGift.isAr && (
                  <Link
                    to="/studio"
                    className="dg-btn-outline w-100 mt-2 text-decoration-none"
                    style={{ height: 42 }}
                  >
                    Coba di Studio AR 3D ↗
                  </Link>
                )}
                <p className="dg-cta-note">Bikin &amp; preview gratis. Bayarnya nanti pas kirim.</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BUILDER & MAYAR CHECKOUT MODAL ("Pakai") */}
      {builderGift && (
        <div
          className="dg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Buat ${builderGift.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget && !bSubmitting) setBuilderGift(null);
          }}
        >
          <div className="dg-modal" style={{ maxWidth: 840 }}>
            <div className="dg-modal-head">
              <div>
                <h2 className="dg-modal-title">Buat {builderGift.title}</h2>
                <p className="dg-modal-sub">
                  {formatIdr(builderGift.price)} · {builderGift.durationLabel}
                </p>
              </div>
              <button
                type="button"
                className="dg-modal-close"
                aria-label="Tutup"
                onClick={() => setBuilderGift(null)}
              >
                ×
              </button>
            </div>

            <div className="dg-modal-grid">
              <div>
                <DigitalGiftPreviewPhone
                  gift={builderGift}
                  recipient={bRecipient}
                  sender={bSender}
                  message={bMessage}
                  themeBg={activeTheme?.bg}
                  themeAccent={activeTheme?.accent}
                />
                <div className="dg-phone-caption">Pratinjau langsung berubah saat kamu edit</div>
              </div>

              <div>
                {bCreatedOrder ? (
                  <div className="bg-light border rounded-4 p-4">
                    <div className="badge text-bg-success mb-2">Kado Digital Siap Dibagikan</div>
                    <h3 className="h5 fw-bold mb-1">{builderGift.title} untuk {bCreatedOrder.recipient}</h3>
                    <p className="small text-secondary mb-3">
                      Invoice <span className="font-mono-num">{bCreatedOrder.invoice}</span> berhasil dibuat via {bCreatedOrder.method}.
                    </p>
                    <div className="mb-3">
                      <label className="form-label small fw-semibold mb-1">Tautan Kado</label>
                      <input
                        type="text"
                        readOnly
                        className="form-control form-control-sm font-mono-num"
                        value={buildCardShareUrl(bCreatedOrder.slug)}
                      />
                    </div>
                    <div className="d-flex flex-wrap gap-2">
                      <Link
                        to={`/c/${bCreatedOrder.slug}`}
                        className="dg-btn-primary px-4 text-decoration-none"
                      >
                        Buka Halaman Kado
                      </Link>
                      <button
                        type="button"
                        className="dg-btn-outline px-4"
                        onClick={() => {
                          setBuilderGift(null);
                          setSection("gift-saya");
                        }}
                      >
                        Lihat di Gift Saya
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSaveAndOrder} className="d-flex flex-column gap-3">
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">Nama Penerima</label>
                        <input
                          type="text"
                          required
                          className="form-control form-control-sm"
                          value={bRecipient}
                          onChange={(e) => setBRecipient(e.target.value)}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">Nama Pengirim</label>
                        <input
                          type="text"
                          required
                          className="form-control form-control-sm"
                          value={bSender}
                          onChange={(e) => setBSender(e.target.value)}
                        />
                      </div>
                    </div>

                    <div>
                      <label className="form-label small fw-semibold mb-1">Tema Warna</label>
                      <div className="dg-swatches">
                        {builderGift.themes.map((t, idx) => (
                          <button
                            key={t.id}
                            type="button"
                            className={`dg-swatch ${bThemeIdx === idx ? "active" : ""}`}
                            onClick={() => setBThemeIdx(idx)}
                          >
                            <span className="dg-swatch-dot" style={{ background: t.accent }} />
                            <span>{t.name}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="form-label small fw-semibold mb-1">Pesan / Surat Personal</label>
                      <textarea
                        rows={3}
                        required
                        className="form-control form-control-sm"
                        value={bMessage}
                        onChange={(e) => setBMessage(e.target.value)}
                      />
                    </div>

                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">WhatsApp (Opsional)</label>
                        <input
                          type="tel"
                          className="form-control form-control-sm"
                          placeholder="0812..."
                          value={bBuyerWa}
                          onChange={(e) => setBBuyerWa(e.target.value)}
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">Metode Pembayaran Mayar</label>
                        <select
                          className="form-select form-select-sm"
                          value={bMethod}
                          onChange={(e) => setBMethod(e.target.value)}
                        >
                          <option value="QRIS Mayar">QRIS Mayar</option>
                          <option value="E-Wallet OVO / DANA">E-Wallet OVO / DANA</option>
                          <option value="Virtual Account BCA / Mandiri">Virtual Account</option>
                        </select>
                      </div>
                    </div>

                    {bError && <div className="alert alert-danger py-2 small mb-0">{bError}</div>}

                    <button type="submit" className="dg-cta-full" disabled={bSubmitting}>
                      {bSubmitting
                        ? "Menyimpan kado…"
                        : `Simpan & Lanjut Mayar · ${formatIdr(builderGift.price)}`}
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PANDUAN MODAL */}
      {guideOpen && (
        <div
          className="dg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Panduan Digital Gift"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGuideOpen(false);
          }}
        >
          <div className="dg-modal" style={{ maxWidth: 520 }}>
            <div className="dg-modal-head">
              <div>
                <h2 className="dg-modal-title">Panduan Digital Gift</h2>
                <p className="dg-modal-sub">Cara bikin &amp; kirim kado digital di Bingkay AR</p>
              </div>
              <button type="button" className="dg-modal-close" aria-label="Tutup" onClick={() => setGuideOpen(false)}>
                ×
              </button>
            </div>
            <ol className="dg-feature-list mb-3">
              <li>Pilih salah satu dari 8 format kado digital di katalog (bisa klik <strong>Contoh</strong> untuk mencoba interaksi live-nya).</li>
              <li>Klik <strong>Pakai</strong> untuk mengisi nama penerima, pesan, dan tema warna sesuai keinginanmu.</li>
              <li>Selesaikan pembayaran sekali bayar via Mayar untuk mendapatkan tautan unik yang aktif hingga 3–6 bulan dan bisa diedit kapan saja.</li>
            </ol>
            <button type="button" className="dg-cta-full" onClick={() => setGuideOpen(false)}>
              Siap, Mengerti
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
