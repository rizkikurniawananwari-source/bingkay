import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArCardStage, type ArCardStageHandle } from "../components/ArCardStage";
import { DigitalGiftCover } from "../components/DigitalGiftCover";
import { DigitalGiftPreviewPhone } from "../components/DigitalGiftPreviewPhone";
import { Studio3dPreview } from "../components/Studio3dPreview";
import { api, buildCardShareUrl } from "../lib/api";
import { arAudio } from "../lib/ar-audio";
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
import type { CatalogItem, DemoKey, OrderItem } from "../types";
import "../styles/digital-gifts.css";

type SidebarSection = "katalog" | "gift-saya" | "pembayaran";

interface SavedDigitalGift {
  id: string;
  slug: string;
  title: string;
  recipient: string;
  sender: string;
  message: string;
  price: number;
  status: "draft" | "active";
  shareSlug?: string;
  createdAt: string;
}

type UnifiedCatalogEntry =
  | { kind: "digital"; slug: string; gift: DigitalGiftItem }
  | { kind: "ar"; slug: string; item: CatalogItem; categories: GiftFilterKey[] };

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

function mapArCategories(item: CatalogItem): GiftFilterKey[] {
  const cats: GiftFilterKey[] = ["ar-gift", "pakai-foto"];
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

  // Real Bingkay AR products from existing catalog API
  const [arCatalog, setArCatalog] = useState<CatalogItem[]>([]);
  const [myGifts, setMyGifts] = useState<SavedDigitalGift[]>(loadMyGifts);
  const [orders, setOrders] = useState<OrderItem[]>([]);

  // Live 3D / AR state for real AR product preview & builder
  const [arPreviewOpened, setArPreviewOpened] = useState(false);
  const [arCameraRunning, setArCameraRunning] = useState(false);
  const arStageRef = useRef<ArCardStageHandle>(null);

  // Builder / Checkout modal state (supports both Digital Gift & real AR product)
  const [builderEntry, setBuilderEntry] = useState<UnifiedCatalogEntry | null>(null);
  const [bRecipient, setBRecipient] = useState("");
  const [bSender, setBSender] = useState("");
  const [bMessage, setBMessage] = useState("");
  const [bThemeIdx, setBThemeIdx] = useState(0);
  const [bBuyerWa, setBBuyerWa] = useState("");
  const [bMethod, setBMethod] = useState("QRIS Mayar");
  const [bSubmitting, setBSubmitting] = useState(false);
  const [bCreatedOrder, setBCreatedOrder] = useState<OrderItem | null>(null);
  const [bError, setBError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Mau ngasih kado apa? | Bingkay AR";
    api
      .getCatalog()
      .then((res) => setArCatalog(res.items))
      .catch(() => {});
    api
      .getOrders()
      .then((res) => setOrders(res.orders))
      .catch(() => {});
  }, []);

  const allEntries = useMemo<UnifiedCatalogEntry[]>(() => {
    const digitalEntries: UnifiedCatalogEntry[] = DIGITAL_GIFTS.map((gift) => ({
      kind: "digital",
      slug: gift.slug,
      gift,
    }));
    const arEntries: UnifiedCatalogEntry[] = arCatalog.map((item) => ({
      kind: "ar",
      slug: `ar-${item.slug}`,
      item,
      categories: mapArCategories(item),
    }));
    return [...digitalEntries, ...arEntries];
  }, [arCatalog]);

  const previewSlug = searchParams.get("catalog");
  const previewEntry = useMemo(
    () => allEntries.find((e) => e.slug === previewSlug) || null,
    [allEntries, previewSlug]
  );

  useEffect(() => {
    setArPreviewOpened(false);
    arAudio.stopLoop();
  }, [previewSlug, builderEntry]);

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
        if (builderEntry) {
          setBuilderEntry(null);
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
  }, [builderEntry, previewSlug, setSearchParams]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allEntries.filter((entry) => {
      const cats = entry.kind === "digital" ? entry.gift.categories : entry.categories;
      const matchFilter = activeFilter === "all" || cats.includes(activeFilter);
      const hay =
        entry.kind === "digital"
          ? `${entry.gift.title} ${entry.gift.description} ${entry.gift.keywords}`.toLowerCase()
          : `${entry.item.title} ${entry.item.kicker} ${entry.item.description} ${entry.item.features} ar 3d`.toLowerCase();
      const matchSearch = !q || hay.includes(q);
      return matchFilter && matchSearch;
    });
  }, [allEntries, activeFilter, searchQuery]);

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

  const openBuilder = (entry: UnifiedCatalogEntry) => {
    closePreview();
    setBuilderEntry(entry);
    if (entry.kind === "digital") {
      setBRecipient(entry.gift.defaultRecipient);
      setBSender(entry.gift.defaultSender);
      setBMessage(entry.gift.defaultMessage);
    } else {
      const preset = getPreset(entry.item.demo_key);
      setBRecipient("Sahabat Spesial");
      setBSender("Pengirim Bingkay");
      setBMessage(preset.defaultMessage);
    }
    setBThemeIdx(0);
    setBCreatedOrder(null);
    setBError(null);
  };

  const handleSaveAndOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!builderEntry) return;
    setBSubmitting(true);
    setBError(null);
    try {
      const title =
        builderEntry.kind === "digital"
          ? `${builderEntry.gift.title} · Digital Gift`
          : builderEntry.item.title;
      const demoKey =
        builderEntry.kind === "digital" ? builderEntry.gift.demoKey : builderEntry.item.demo_key;
      const price =
        builderEntry.kind === "digital" ? builderEntry.gift.price : builderEntry.item.price;

      const res = await api.createOrder({
        title,
        demo_key: demoKey,
        price,
        buyer_name: bSender.trim() || "Pengirim Bingkay",
        buyer_whatsapp: bBuyerWa.trim() || "-",
        buyer_email: "gift@bingkay.ar",
        recipient: bRecipient.trim() || "Sahabat Spesial",
        message: bMessage.trim(),
        music: "Audio Bawaan Tema",
        method: bMethod,
      });

      const saved: SavedDigitalGift = {
        id: `dg-${Date.now()}`,
        slug: builderEntry.slug,
        title,
        recipient: bRecipient.trim() || "Sahabat Spesial",
        sender: bSender.trim() || "Pengirim Bingkay",
        message: bMessage.trim(),
        price,
        status: "active",
        shareSlug: res.order.slug,
        createdAt: new Date().toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        }),
      };
      const nextGifts = [saved, ...myGifts].slice(0, 20);
      setMyGifts(nextGifts);
      try {
        localStorage.setItem(MY_GIFTS_KEY, JSON.stringify(nextGifts));
      } catch {}

      setOrders((prev) => [res.order, ...prev]);
      setBCreatedOrder(res.order);
    } catch (err) {
      setBError(err instanceof Error ? err.message : "Gagal membuat kado.");
    } finally {
      setBSubmitting(false);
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

  const activeDigitalTheme =
    builderEntry?.kind === "digital"
      ? builderEntry.gift.themes[bThemeIdx] || builderEntry.gift.themes[0]
      : null;

  const activeArDemoKey: DemoKey =
    previewEntry?.kind === "ar"
      ? getPreset(previewEntry.item.demo_key).key
      : builderEntry?.kind === "ar"
        ? getPreset(builderEntry.item.demo_key).key
        : "interactive";

  return (
    <div className="dg-shell">
      {/* Hidden WebAR Camera Launcher for real AR product previews */}
      <div style={{ position: "fixed", width: 0, height: 0, overflow: "hidden", pointerEvents: "none" }} aria-hidden="true">
        <ArCardStage
          ref={arStageRef}
          presetKey={activeArDemoKey}
          recipient={bRecipient || "Sahabat Spesial"}
          message={bMessage || getPreset(activeArDemoKey).defaultMessage}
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
                  <span>Digital Gift &amp; AR</span>
                  <span>✓</span>
                </Link>
                <Link to="/" className="dg-switcher-item" onClick={() => setSwitcherOpen(false)}>
                  <span>Beranda Bingkay AR</span>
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
            <span>Cari kado, AR 3D, panduan…</span>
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
            <div className="dg-sidebar-title">Digital Gift &amp; AR</div>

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
                Bayar sekali per gift · aktif 3 bulan · bisa diedit kapan aja selama aktif. Termasuk produk AR 3D Bingkay AR.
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
                  placeholder="Cari kado: ulang tahun, AR 3D, wisuda, lagu, maaf…"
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
                  const count =
                    f.key === "all"
                      ? allEntries.length
                      : f.key === "ar-gift"
                        ? arCatalog.length
                        : null;
                  return (
                    <button
                      key={f.key}
                      type="button"
                      className={`dg-chip ${active ? "active" : ""}`}
                      onClick={() => setActiveFilter(f.key)}
                    >
                      <span>{f.label}</span>
                      {count !== null && <span className="dg-chip-count">{count}</span>}
                    </button>
                  );
                })}
              </nav>

              {/* Catalog Grid */}
              {filteredEntries.length === 0 ? (
                <div className="bg-white border rounded-4 p-5 text-center">
                  <p className="mb-3 text-secondary">Tidak ada template kado yang cocok dengan pencarianmu.</p>
                  <button
                    type="button"
                    className="dg-btn-outline px-4"
                    onClick={() => {
                      setSearchQuery("");
                      setActiveFilter("all");
                    }}
                  >
                    Tampilkan semua ({allEntries.length})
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
                                onClick={() => openBuilder(entry)}
                              >
                                Pakai
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    }

                    // Real existing Bingkay AR catalog product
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
                                background: `linear-gradient(150deg, ${preset.theme.paper}, #f3efe7)`,
                              }}
                            >
                              <div
                                className="font-display fw-bold"
                                style={{ fontSize: 17, color: preset.theme.ink }}
                              >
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
                              onClick={() => openBuilder(entry)}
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
            </>
          )}

          {section === "gift-saya" && (
            <>
              <h1 className="dg-heading">Gift saya</h1>
              <p className="dg-subtitle">Daftar kado digital &amp; kartu AR yang sudah kamu buat di Bingkay AR.</p>
              {myGifts.length === 0 ? (
                <div className="bg-white border rounded-4 p-5 text-center">
                  <p className="text-secondary mb-3">Belum ada gift yang kamu buat. Pilih template dulu yuk!</p>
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
                    <p className="dg-modal-sub">{previewEntry.gift.durationLabel}</p>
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
                    <h3 className="dg-feature-heading">Yang bisa kamu isi</h3>
                    <ul className="dg-feature-list">
                      {previewEntry.gift.customizableItems.map((feat) => (
                        <li key={feat}>{feat}</li>
                      ))}
                      <li><strong>{previewEntry.gift.templateSummary}</strong></li>
                    </ul>

                    <button
                      type="button"
                      className="dg-cta-full"
                      onClick={() => openBuilder(previewEntry)}
                    >
                      Mulai bikin · gratis sampai kirim
                    </button>
                    <p className="dg-cta-note">Bikin &amp; preview gratis. Bayarnya nanti pas kirim.</p>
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
                        <p className="dg-modal-sub">{preset.tag} · {formatIdr(item.price)}</p>
                      </div>
                      <button type="button" className="dg-modal-close" aria-label="Tutup" onClick={closePreview}>
                        ×
                      </button>
                    </div>

                    <div className="dg-modal-grid">
                      <div>
                        <div
                          className="dg-phone-frame p-0"
                          style={{ background: "#16221e", overflow: "hidden" }}
                        >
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
                          <div className="p-2 bg-white border-top d-flex gap-2">
                            <button
                              type="button"
                              className="dg-btn-primary flex-grow-1"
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
                        <h3 className="dg-feature-heading">Yang ada di produk AR ini</h3>
                        <ul className="dg-feature-list">
                          <li>{preset.caption}</li>
                          <li>{preset.sub}</li>
                          {featureList.map((feat) => (
                            <li key={feat}>{feat}</li>
                          ))}
                          <li><strong>WebAR Kamera 3D + Link &amp; QR Siap Cetak</strong></li>
                        </ul>

                        <button
                          type="button"
                          className="dg-cta-full"
                          onClick={() => openBuilder(previewEntry)}
                        >
                          Mulai bikin · {formatIdr(item.price)}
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
                        <Link
                          to="/studio"
                          className="dg-btn-outline w-100 mt-2 text-decoration-none"
                          style={{ height: 42 }}
                        >
                          Edit Lanjut di Studio AR 3D ↗
                        </Link>
                      </div>
                    </div>
                  </>
                );
              })()
            )}
          </div>
        </div>
      )}

      {/* BUILDER & MAYAR CHECKOUT MODAL ("Pakai") */}
      {builderEntry && (
        <div
          className="dg-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label={`Buat ${builderEntry.kind === "digital" ? builderEntry.gift.title : builderEntry.item.title}`}
          onClick={(e) => {
            if (e.target === e.currentTarget && !bSubmitting) setBuilderEntry(null);
          }}
        >
          <div className="dg-modal" style={{ maxWidth: 840 }}>
            <div className="dg-modal-head">
              <div>
                <h2 className="dg-modal-title">
                  Buat {builderEntry.kind === "digital" ? builderEntry.gift.title : builderEntry.item.title}
                </h2>
                <p className="dg-modal-sub">
                  {formatIdr(builderEntry.kind === "digital" ? builderEntry.gift.price : builderEntry.item.price)}
                  {builderEntry.kind === "digital" ? ` · ${builderEntry.gift.durationLabel}` : " · Produk AR 3D Bingkay AR"}
                </p>
              </div>
              <button
                type="button"
                className="dg-modal-close"
                aria-label="Tutup"
                onClick={() => setBuilderEntry(null)}
              >
                ×
              </button>
            </div>

            <div className="dg-modal-grid">
              <div>
                {builderEntry.kind === "digital" ? (
                  <DigitalGiftPreviewPhone
                    gift={builderEntry.gift}
                    recipient={bRecipient}
                    sender={bSender}
                    message={bMessage}
                    themeBg={activeDigitalTheme?.bg}
                    themeAccent={activeDigitalTheme?.accent}
                  />
                ) : (
                  (() => {
                    const preset = getPreset(builderEntry.item.demo_key);
                    const meta = getCardInteractionMeta(preset.key);
                    return (
                      <div className="dg-phone-frame p-0" style={{ background: "#16221e", overflow: "hidden" }}>
                        <div style={{ width: "100%", height: 400, position: "relative" }}>
                          <Studio3dPreview
                            design={{
                              presetKey: preset.key,
                              ornamentKey: preset.key,
                              recipient: bRecipient || "Sahabat Spesial",
                              message: bMessage || preset.defaultMessage,
                              footerText: `Dari ${bSender || "Bingkay AR"}`,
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
                    );
                  })()
                )}
                <div className="dg-phone-caption">Pratinjau langsung berubah saat kamu edit</div>
              </div>

              <div>
                {bCreatedOrder ? (
                  <div className="bg-light border rounded-4 p-4">
                    <div className="badge text-bg-success mb-2">Kado Siap Dibagikan</div>
                    <h3 className="h5 fw-bold mb-1">
                      {bCreatedOrder.title} untuk {bCreatedOrder.recipient}
                    </h3>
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
                          setBuilderEntry(null);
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

                    {builderEntry.kind === "digital" && (
                      <div>
                        <label className="form-label small fw-semibold mb-1">Tema Warna</label>
                        <div className="dg-swatches">
                          {builderEntry.gift.themes.map((t, idx) => (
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
                    )}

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
                        : `Simpan & Lanjut Mayar · ${formatIdr(
                            builderEntry.kind === "digital"
                              ? builderEntry.gift.price
                              : builderEntry.item.price
                          )}`}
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
                <h2 className="dg-modal-title">Panduan Digital Gift &amp; AR</h2>
                <p className="dg-modal-sub">Cara bikin &amp; kirim kado di Bingkay AR</p>
              </div>
              <button type="button" className="dg-modal-close" aria-label="Tutup" onClick={() => setGuideOpen(false)}>
                ×
              </button>
            </div>
            <ol className="dg-feature-list mb-3">
              <li>Pilih dari 8 format Digital Gift atau 8 produk <strong>AR Gift 3D</strong> Bingkay AR yang sudah tersedia.</li>
              <li>Klik <strong>Contoh</strong> untuk mencoba pratinjau interaktif (termasuk model 3D GLB &amp; kamera AR langsung).</li>
              <li>Klik <strong>Pakai</strong> untuk mengisi nama penerima, pesan, dan lanjut pembayaran via Mayar.</li>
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
