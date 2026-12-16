import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArCardStage, type ArCardStageHandle } from "../components/ArCardStage";
import { DigitalGiftCover } from "../components/DigitalGiftCover";
import { DigitalGiftPreviewPhone } from "../components/DigitalGiftPreviewPhone";
import { Studio3dPreview } from "../components/Studio3dPreview";
import { api } from "../lib/api";
import { arAudio } from "../lib/ar-audio";
import { getSessionUser } from "../lib/auth";
import { getCardInteractionMeta } from "../lib/card-ornament";
import {
  DIGITAL_GIFTS,
  formatIdr,
  GIFT_FILTERS,
  type DigitalGiftItem,
  type DigitalGiftSlug,
  type GiftFilterKey,
} from "../lib/digital-gifts";
import { getPreset } from "../lib/presets";
import type { CatalogItem, DemoKey } from "../types";
import "../styles/digital-gifts.css";

type GiftModeTab = "biasa" | "ar";

type CatalogEntry =
  | { kind: "digital"; slug: string; gift: DigitalGiftItem }
  | { kind: "ar"; slug: string; item: CatalogItem; categories: GiftFilterKey[] };

function mapArCategories(item: CatalogItem): GiftFilterKey[] {
  const cats: GiftFilterKey[] = ["pakai-foto"];
  switch (item.demo_key) {
    case "birthday":
      cats.push("ulang-tahun", "seru-seruan", "pakai-lagu");
      break;
    case "graduation":
      cats.push("terima-kasih", "seru-seruan");
      break;
    case "festive":
      cats.push("terima-kasih", "anniversary", "pakai-lagu");
      break;
    case "sorry":
      cats.push("minta-maaf", "ungkapin-perasaan", "kangen", "pakai-lagu");
      break;
    case "songs":
      cats.push("anniversary", "ungkapin-perasaan", "kangen", "pakai-lagu");
      break;
    case "receipt":
      cats.push("anniversary", "seru-seruan");
      break;
    case "memory":
      cats.push("anniversary", "kangen");
      break;
    default:
      cats.push("ulang-tahun", "anniversary", "ungkapin-perasaan", "terima-kasih", "pakai-lagu");
      break;
  }
  return cats;
}

export function DigitalGiftsCatalogPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const sessionUser = getSessionUser();

  const initialType: GiftModeTab = searchParams.get("type") === "ar" ? "ar" : "biasa";
  const [giftMode, setGiftMode] = useState<GiftModeTab>(initialType);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth > 900 : true
  );
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<GiftFilterKey>("all");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // Real Bingkay AR products from existing catalog API
  const [arCatalog, setArCatalog] = useState<CatalogItem[]>([]);

  // Live 3D / AR state for real AR product preview
  const [arPreviewOpened, setArPreviewOpened] = useState(false);
  const [arCameraRunning, setArCameraRunning] = useState(false);
  const arStageRef = useRef<ArCardStageHandle>(null);

  useEffect(() => {
    const qType = searchParams.get("type");
    if (qType === "ar" || qType === "biasa") {
      setGiftMode(qType);
    }
  }, [searchParams]);

  useEffect(() => {
    document.title = "Pilih Tema Gift | Bingkay AR";
    api
      .getCatalog()
      .then((res) => setArCatalog(res.items))
      .catch(() => {});
  }, []);

  const digitalEntries = useMemo<CatalogEntry[]>(
    () => DIGITAL_GIFTS.map((gift) => ({ kind: "digital", slug: gift.slug, gift })),
    []
  );

  const arEntries = useMemo<CatalogEntry[]>(
    () =>
      arCatalog.map((item) => ({
        kind: "ar",
        slug: `ar-${item.slug}`,
        item,
        categories: mapArCategories(item),
      })),
    [arCatalog]
  );

  const activeList = giftMode === "biasa" ? digitalEntries : arEntries;
  const allEntries = useMemo(() => [...digitalEntries, ...arEntries], [digitalEntries, arEntries]);

  const previewSlug = searchParams.get("catalog");
  const previewEntry = useMemo(
    () => allEntries.find((e) => e.slug === previewSlug) || null,
    [allEntries, previewSlug]
  );

  useEffect(() => {
    setArPreviewOpened(false);
    arAudio.stopLoop();
  }, [previewSlug]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        setSidebarOpen((v) => !v);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setTimeout(() => searchInputRef.current?.focus(), 20);
      } else if (e.key === "Escape") {
        setSwitcherOpen(false);
        setGuideOpen(false);
        if (previewSlug) {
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
  }, [previewSlug, setSearchParams]);

  const occasionFilters = useMemo(
    () => GIFT_FILTERS.filter((f) => f.key !== "ar-gift"),
    []
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeList.filter((entry) => {
      const cats = entry.kind === "digital" ? entry.gift.categories : entry.categories;
      const matchFilter = activeFilter === "all" || cats.includes(activeFilter);
      const hay =
        entry.kind === "digital"
          ? `${entry.gift.title} ${entry.gift.description} ${entry.gift.keywords}`.toLowerCase()
          : `${entry.item.title} ${entry.item.kicker} ${entry.item.description} ${entry.item.features} ar 3d`.toLowerCase();
      const matchSearch = !q || hay.includes(q);
      return matchFilter && matchSearch;
    });
  }, [activeList, activeFilter, searchQuery]);

  const switchGiftMode = (nextMode: GiftModeTab) => {
    setGiftMode(nextMode);
    setActiveFilter("all");
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("type", nextMode);
      return next;
    });
  };

  const openPreview = (slug: string) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.set("catalog", slug);
      return next;
    });
  };

  const closePreview = () => {
    arAudio.stopLoop();
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      next.delete("catalog");
      return next;
    });
  };

  // Straight flow: Pilih Tema -> Login (if not logged in) -> Studio
  const goToStudio = (entry: CatalogEntry) => {
    closePreview();
    const studioPath =
      entry.kind === "digital"
        ? `/dashboard/buat/gift/${entry.gift.slug}`
        : `/dashboard/buat/ar/${getPreset(entry.item.demo_key).key}`;

    if (getSessionUser()) {
      navigate(studioPath);
    } else {
      navigate(`/masuk?redirect=${encodeURIComponent(studioPath)}`);
    }
  };

  const toggleArPreviewInteraction = (demoKey: DemoKey) => {
    if (arPreviewOpened) {
      setArPreviewOpened(false);
      arAudio.playResetTick();
    } else {
      setArPreviewOpened(true);
      arAudio.playThemeReveal(demoKey);
    }
  };

  const activeArDemoKey: DemoKey =
    previewEntry?.kind === "ar" ? getPreset(previewEntry.item.demo_key).key : "interactive";

  return (
    <div className="dg-shell">
      {/* Hidden WebAR Camera Launcher for real AR product previews */}
      <div style={{ position: "fixed", width: 0, height: 0, overflow: "hidden", pointerEvents: "none" }} aria-hidden="true">
        <ArCardStage
          ref={arStageRef}
          presetKey={activeArDemoKey}
          recipient="Sahabat Spesial"
          message={getPreset(activeArDemoKey).defaultMessage}
          footerText="bingkay.ar"
          previewActive={false}
          onSessionChange={setArCameraRunning}
        />
      </div>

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
              <span>Produk: Gift</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </button>

            {switcherOpen && (
              <div className="dg-switcher-menu" role="menu">
                <button
                  type="button"
                  className={`dg-switcher-item border-0 bg-transparent text-start w-100 ${giftMode === "biasa" ? "active" : ""}`}
                  onClick={() => {
                    switchGiftMode("biasa");
                    setSwitcherOpen(false);
                  }}
                >
                  <span>Gift Biasa (Layar HP)</span>
                  {giftMode === "biasa" && <span>✓</span>}
                </button>
                <button
                  type="button"
                  className={`dg-switcher-item border-0 bg-transparent text-start w-100 ${giftMode === "ar" ? "active" : ""}`}
                  onClick={() => {
                    switchGiftMode("ar");
                    setSwitcherOpen(false);
                  }}
                >
                  <span>Gift AR 3D (Kamera HP)</span>
                  {giftMode === "ar" && <span>✓</span>}
                </button>
                <a href="./reveal-date/" className="dg-switcher-item">
                  <span>Reveal Date (Video)</span>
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
            onClick={() => setTimeout(() => searchInputRef.current?.focus(), 20)}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>Cari tema gift…</span>
            <span className="dg-cmd-kbd">Ctrl K</span>
          </button>

          <button
            type="button"
            className="dg-icon-btn"
            aria-label="Panduan"
            title="Panduan"
            onClick={() => setGuideOpen(true)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
          </button>

          {sessionUser ? (
            <Link to="/dashboard" className="dg-avatar-link" title={`Dashboard ${sessionUser.name}`}>
              {sessionUser.name.slice(0, 2).toUpperCase()}
            </Link>
          ) : (
            <Link
              to="/masuk?redirect=/katalog"
              className="dg-btn-outline px-3 text-decoration-none"
              style={{ height: 34, fontSize: 12.5 }}
            >
              Masuk
            </Link>
          )}
        </div>
      </header>

      {/* BODY */}
      <div className="dg-body">
        {sidebarOpen && (
          <aside className="dg-sidebar" aria-label="Menu Layanan Bingkay AR">
            <div className="dg-sidebar-title">1. Layanan Gift</div>

            <button
              type="button"
              className={`dg-nav-item ${giftMode === "biasa" ? "active" : ""}`}
              onClick={() => switchGiftMode("biasa")}
            >
              <span className="dg-nav-left">
                <span>🎁</span>
                <span>Gift Biasa</span>
              </span>
              <span className="dg-nav-badge">{digitalEntries.length}</span>
            </button>

            <button
              type="button"
              className={`dg-nav-item ${giftMode === "ar" ? "active" : ""}`}
              onClick={() => switchGiftMode("ar")}
            >
              <span className="dg-nav-left">
                <span>✨</span>
                <span>Gift AR 3D</span>
              </span>
              <span className="dg-nav-badge">{arEntries.length}</span>
            </button>

            <div className="dg-sidebar-title mt-3">2. Layanan Reveal Date</div>
            <a href="./reveal-date/" className="dg-nav-item">
              <span className="dg-nav-left">
                <span>🎬</span>
                <span>Video Reveal Date</span>
              </span>
              <span style={{ fontSize: 12, opacity: 0.65 }}>↗</span>
            </a>

            <div className="dg-sidebar-title mt-3">Akun Saya</div>
            <Link to="/dashboard" className="dg-nav-item">
              <span className="dg-nav-left">
                <span>📦</span>
                <span>Gift Saya</span>
              </span>
            </Link>
            <Link to="/dashboard/pembayaran" className="dg-nav-item">
              <span className="dg-nav-left">
                <span>💳</span>
                <span>Pembayaran</span>
              </span>
            </Link>
          </aside>
        )}

        <main className="dg-main">
          {/* STEP HEADER + CLEAR 2-TYPE GIFT TOGGLE */}
          <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-3">
            <div>
              <div className="small fw-bold text-primary text-uppercase mb-1">
                Langkah 2 · Pilih Tipe &amp; Tema Gift
              </div>
              <h1 className="dg-heading mb-1">
                {giftMode === "biasa" ? "Pilih Tema Gift Biasa (Layar HP)" : "Pilih Tema Gift AR 3D (Kamera HP)"}
              </h1>
              <p className="dg-subtitle mb-0">
                {giftMode === "biasa"
                  ? "Kado interaktif seru yang langsung dimainkan di layar HP penerima. Coba preview dulu, lalu masuk ke Studio."
                  : "Kartu ucapan dengan objek 3D yang muncul nyata di kamera HP. Coba model 3D-nya dulu, lalu edit di Studio AR."}
              </p>
            </div>

            {/* Prominent 2-Type Gift Switcher */}
            <div
              className="d-inline-flex p-1 rounded-pill border"
              style={{ background: "#f5f8fc", borderColor: "#e2e8f0" }}
              role="tablist"
              aria-label="Pilih tipe Gift"
            >
              <button
                type="button"
                role="tab"
                aria-selected={giftMode === "biasa"}
                className="border-0 rounded-pill px-3 py-2 fw-semibold small"
                style={{
                  background: giftMode === "biasa" ? "#2563eb" : "transparent",
                  color: giftMode === "biasa" ? "#ffffff" : "#475569",
                }}
                onClick={() => switchGiftMode("biasa")}
              >
                Gift Biasa ({digitalEntries.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={giftMode === "ar"}
                className="border-0 rounded-pill px-3 py-2 fw-semibold small"
                style={{
                  background: giftMode === "ar" ? "#2563eb" : "transparent",
                  color: giftMode === "ar" ? "#ffffff" : "#475569",
                }}
                onClick={() => switchGiftMode("ar")}
              >
                Gift AR 3D ({arEntries.length})
              </button>
            </div>
          </div>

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
              placeholder={
                giftMode === "biasa"
                  ? "Cari Gift Biasa: ujian sayang, buket, scrapbook, lagu…"
                  : "Cari Gift AR 3D: ulang tahun, wisuda, hampers, maaf…"
              }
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

          {/* Occasion Filter Chips */}
          <nav className="dg-filters" aria-label="Saring momen">
            {occasionFilters.map((f) => {
              const active = activeFilter === f.key;
              return (
                <button
                  key={f.key}
                  type="button"
                  className={`dg-chip ${active ? "active" : ""}`}
                  onClick={() => setActiveFilter(f.key)}
                >
                  <span>{f.label}</span>
                  {f.key === "all" && <span className="dg-chip-count">{activeList.length}</span>}
                </button>
              );
            })}
          </nav>

          {/* Catalog Grid (Zero Overlap!) */}
          {filteredEntries.length === 0 ? (
            <div className="bg-white border rounded-4 p-5 text-center">
              <p className="mb-3 text-secondary">Tidak ada tema yang cocok dengan pencarianmu.</p>
              <button
                type="button"
                className="dg-btn-outline px-4"
                onClick={() => {
                  setSearchQuery("");
                  setActiveFilter("all");
                }}
              >
                Tampilkan semua tema
              </button>
            </div>
          ) : (
            <div className="gift-catalog-grid">
              {filteredEntries.map((entry) => {
                if (entry.kind === "digital") {
                  const gift = entry.gift;
                  return (
                    <article className="dg-card" key={entry.slug}>
                      <button
                        type="button"
                        className="dg-card-thumb"
                        aria-label={`Lihat contoh ${gift.title}`}
                        onClick={() => openPreview(entry.slug)}
                      >
                        <DigitalGiftCover slug={gift.slug as DigitalGiftSlug} />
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
                            onClick={() => openPreview(entry.slug)}
                          >
                            Contoh
                          </button>
                          <button
                            type="button"
                            className="dg-btn-primary"
                            onClick={() => goToStudio(entry)}
                          >
                            Pakai
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                }

                const item = entry.item;
                const preset = getPreset(item.demo_key);
                return (
                  <article className="dg-card" key={entry.slug}>
                    <button
                      type="button"
                      className="dg-card-thumb"
                      aria-label={`Lihat contoh 3D AR ${item.title}`}
                      onClick={() => openPreview(entry.slug)}
                    >
                      <span className="dg-ar-badge">AR 3D</span>
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.title}
                          className="dg-cover-svg"
                          loading="lazy"
                        />
                      ) : (
                        <div
                          className="w-100 h-100 d-flex flex-column align-items-center justify-content-center p-3 text-center"
                          style={{
                            background: `linear-gradient(150deg, ${preset.theme.paper}, #eff6ff)`,
                          }}
                        >
                          <div className="fw-bold" style={{ fontSize: 16, color: "#0f172a" }}>
                            {item.title}
                          </div>
                          <div className="small text-secondary mt-1" style={{ fontSize: 11.5 }}>
                            {item.features}
                          </div>
                        </div>
                      )}
                    </button>
                    <div className="dg-card-body">
                      <h3 className="dg-card-title">{item.title}</h3>
                      <p className="dg-card-desc">{item.description}</p>
                      <div className="dg-card-prices">
                        <span className="dg-price-now">{formatIdr(item.price)}</span>
                      </div>
                      <div className="dg-card-actions">
                        <button
                          type="button"
                          className="dg-btn-outline"
                          onClick={() => openPreview(entry.slug)}
                        >
                          Contoh
                        </button>
                        <button
                          type="button"
                          className="dg-btn-primary"
                          onClick={() => goToStudio(entry)}
                        >
                          Pakai
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>
      </div>

      {/* LIVE PREVIEW MODAL ("Contoh") */}
      {previewEntry && (
        <div
          className="dg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Contoh ${previewEntry.kind === "digital" ? previewEntry.gift.title : previewEntry.item.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) closePreview();
          }}
        >
          <div className="dg-modal">
            {previewEntry.kind === "digital" ? (
              <>
                <div className="dg-modal-head">
                  <div>
                    <h2 className="dg-modal-title">{previewEntry.gift.title}</h2>
                    <p className="dg-modal-sub">Gift Biasa · {previewEntry.gift.durationLabel}</p>
                  </div>
                  <button type="button" className="dg-modal-close" aria-label="Tutup" onClick={closePreview}>
                    ×
                  </button>
                </div>

                <div className="dg-modal-grid">
                  <div>
                    <DigitalGiftPreviewPhone gift={previewEntry.gift} />
                    <div className="dg-phone-caption">Contoh live, bisa diklik kayak penerima</div>
                  </div>

                  <div>
                    <h3 className="dg-feature-heading">Yang bisa kamu isi di Studio</h3>
                    <ul className="dg-feature-list">
                      {previewEntry.gift.customizableItems.map((feat) => (
                        <li key={feat}>{feat}</li>
                      ))}
                      <li><strong>{previewEntry.gift.templateSummary}</strong></li>
                    </ul>

                    <button
                      type="button"
                      className="dg-cta-full"
                      onClick={() => goToStudio(previewEntry)}
                    >
                      {sessionUser ? "Lanjut ke Studio →" : "Masuk & Mulai di Studio →"}
                    </button>
                    <p className="dg-cta-note">
                      Edit &amp; preview sepuasnya di Studio. Bayar {formatIdr(previewEntry.gift.price)} saat siap aktifkan.
                    </p>
                  </div>
                </div>
              </>
            ) : (
              (() => {
                const item = previewEntry.item;
                const preset = getPreset(item.demo_key);
                const meta = getCardInteractionMeta(preset.key);
                const featureList = item.features.split("·").map((s) => s.trim()).filter(Boolean);
                return (
                  <>
                    <div className="dg-modal-head">
                      <div>
                        <h2 className="dg-modal-title">{item.title}</h2>
                        <p className="dg-modal-sub">Gift AR 3D · {formatIdr(item.price)}</p>
                      </div>
                      <button type="button" className="dg-modal-close" aria-label="Tutup" onClick={closePreview}>
                        ×
                      </button>
                    </div>

                    <div className="dg-modal-grid">
                      <div>
                        <div className="dg-phone-frame p-0" style={{ background: "#0f172a", overflow: "hidden" }}>
                          <div style={{ width: "100%", height: 400, position: "relative" }}>
                            <Studio3dPreview
                              design={{
                                presetKey: preset.key,
                                ornamentKey: preset.key,
                                recipient: "Sahabat Spesial",
                                message: preset.defaultMessage,
                                footerText: "Dibuat dengan Bingkay AR",
                                paperColor: preset.theme.paper,
                                inkColor: preset.theme.ink,
                                revealLocked: true,
                              }}
                              opened={arPreviewOpened}
                              onToggleOpen={() => toggleArPreviewInteraction(preset.key)}
                              autoRotate={false}
                              backdrop="dark"
                              resetSignal={0}
                            />
                          </div>
                          <div className="p-2 bg-white border-top">
                            <button
                              type="button"
                              className="dg-btn-primary w-100"
                              style={{ height: 36, fontSize: 12.5 }}
                              onClick={() => toggleArPreviewInteraction(preset.key)}
                            >
                              {arPreviewOpened ? meta.resetLabel : meta.actionLabel}
                            </button>
                          </div>
                        </div>
                        <div className="dg-phone-caption">Model 3D GLB asli · seret untuk putar, klik untuk animasi</div>
                      </div>

                      <div>
                        <h3 className="dg-feature-heading">Yang ada di Gift AR 3D ini</h3>
                        <ul className="dg-feature-list">
                          <li>{preset.caption}</li>
                          <li>{preset.sub}</li>
                          {featureList.map((feat) => (
                            <li key={feat}>{feat}</li>
                          ))}
                          <li><strong>WebAR Kamera 3D + Link &amp; Stiker QR HD</strong></li>
                        </ul>

                        <button
                          type="button"
                          className="dg-cta-full"
                          onClick={() => goToStudio(previewEntry)}
                        >
                          {sessionUser ? "Lanjut ke Studio AR 3D →" : "Masuk & Edit di Studio AR 3D →"}
                        </button>
                        <button
                          type="button"
                          className="dg-btn-outline w-100 mt-2"
                          style={{ height: 42 }}
                          disabled={arCameraRunning}
                          onClick={() => void arStageRef.current?.start()}
                        >
                          {arCameraRunning ? "Kamera AR Aktif…" : "Coba di Kamera AR Langsung"}
                        </button>
                      </div>
                    </div>
                  </>
                );
              })()
            )}
          </div>
        </div>
      )}

      {/* PANDUAN MODAL */}
      {guideOpen && (
        <div
          className="dg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Panduan Alur Bingkay AR"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGuideOpen(false);
          }}
        >
          <div className="dg-modal" style={{ maxWidth: 500 }}>
            <div className="dg-modal-head">
              <div>
                <h2 className="dg-modal-title">Alur Buat Kado di Bingkay AR</h2>
                <p className="dg-modal-sub">Cukup 4 langkah mudah sampai siap dibagikan</p>
              </div>
              <button type="button" className="dg-modal-close" aria-label="Tutup" onClick={() => setGuideOpen(false)}>
                ×
              </button>
            </div>
            <ol className="dg-feature-list mb-3">
              <li><strong>Pilih Layanan &amp; Tema</strong>: Pilih <strong>Gift Biasa</strong>, <strong>Gift AR 3D</strong>, atau <strong>Video Reveal Date</strong>.</li>
              <li><strong>Masuk / Daftar</strong>: Simpan proyek ke akunmu.</li>
              <li><strong>Berkreasi di Studio</strong>: Edit nama, ucapan, warna, foto &amp; langsung lihat preview-nya.</li>
              <li><strong>Aktifkan (Bayar Mayar)</strong>: Selesaikan pembayaran lalu bagikan link / QR HD ke penerima.</li>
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
