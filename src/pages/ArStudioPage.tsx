import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArCardStage, type ArCardStageHandle } from "../components/ArCardStage";
import { GiftStoryChapters, type StoryChapter } from "../components/GiftStoryFlow";
import { Studio3dPreview, type StudioBackdrop } from "../components/Studio3dPreview";
import { api, buildCardShareUrl, formatRupiah } from "../lib/api";
import { arAudio } from "../lib/ar-audio";
import { getSessionUser } from "../lib/auth";
import { startBlowListener, type BlowListenerHandle } from "../lib/blow-detector";
import { getCardInteractionMeta, ORNAMENT_CATALOG, type OrnamentKey } from "../lib/card-ornament";
import {
  renderCardCanvas,
  STUDIO_PALETTES,
  type CardDesignConfig,
  type CardFontStyle,
  type CardFrameStyle,
} from "../lib/card-texture";
import { AR_PRESETS, getPreset } from "../lib/presets";
import type { DemoKey } from "../types";

type InspectorTab = "theme" | "object3d" | "text" | "visual" | "ar";

interface SavedStudioDraft {
  id: string;
  name: string;
  savedAt: string;
  design: CardDesignConfig;
}

const DRAFTS_STORAGE_KEY = "bingkay.arstudio.drafts.v1";
const ACTIVE_STORAGE_KEY = "bingkay.arstudio.active.v1";

function createDefaultDesign(presetKey: DemoKey = "interactive"): CardDesignConfig {
  const preset = getPreset(presetKey);
  return {
    presetKey: preset.key,
    ornamentKey: preset.key,
    recipient: "Sahabat Spesial",
    message: preset.defaultMessage,
    footerText: "Dibuat dengan Bingkay AR",
    paperColor: preset.theme.paper,
    inkColor: preset.theme.ink,
    frameStyle: "classic",
    fontStyle: "serif",
    ornamentScale: 1,
    ornamentY: 0,
    ornamentZ: 0,
    revealLocked: true,
    photoDataUrl: "",
  };
}

function loadDrafts(): SavedStudioDraft[] {
  try {
    const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadActiveDesign(): CardDesignConfig {
  try {
    const raw = localStorage.getItem(ACTIVE_STORAGE_KEY);
    if (!raw) return createDefaultDesign("interactive");
    const parsed = JSON.parse(raw) as Partial<CardDesignConfig>;
    const base = createDefaultDesign((parsed.presetKey as DemoKey) || "interactive");
    return { ...base, ...parsed };
  } catch {
    return createDefaultDesign("interactive");
  }
}

export function ArStudioPage() {
  const navigate = useNavigate();
  const { preset: routePreset } = useParams<{ preset?: string }>();
  const [design, setDesign] = useState<CardDesignConfig>(() => {
    if (routePreset && routePreset in AR_PRESETS) {
      return createDefaultDesign(routePreset as DemoKey);
    }
    return loadActiveDesign();
  });
  const [activeTab, setActiveTab] = useState<InspectorTab>("theme");
  const [opened, setOpened] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const [backdrop, setBackdrop] = useState<StudioBackdrop>("dark");
  const [resetSignal, setResetSignal] = useState(0);
  const [drafts, setDrafts] = useState<SavedStudioDraft[]>(loadDrafts);
  const [notice, setNotice] = useState<string>("Tersimpan lokal");
  const [muted, setMuted] = useState(false);
  const [micListening, setMicListening] = useState(false);
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinAttempt, setPinAttempt] = useState("");
  const [pinError, setPinError] = useState("");
  const [pinUnlocked, setPinUnlocked] = useState(false);
  const [storyChapter, setStoryChapter] = useState<StoryChapter | null>(null);
  const blowHandleRef = useRef<BlowListenerHandle | null>(null);
  const capture3dRef = useRef<(() => string | null) | null>(null);

  // Live XR8 AR bridge
  const arStageRef = useRef<ArCardStageHandle>(null);
  const [arRunning, setArRunning] = useState(false);

  // Publish & QR modal state
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [publishedSlug, setPublishedSlug] = useState<string | null>(null);
  const [publishError, setPublishError] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const preset = getPreset(design.presetKey);
  const activeOrnamentKey: OrnamentKey = design.ornamentKey || preset.key;
  const meta = getCardInteractionMeta(activeOrnamentKey);
  const activeOrnamentInfo = ORNAMENT_CATALOG.find((o) => o.key === activeOrnamentKey) || ORNAMENT_CATALOG[0];
  const presetList = Object.values(AR_PRESETS);

  useEffect(() => {
    document.body.className = "";
    document.title = "Studio AR 3D — Bingkay AR";
    return () => {
      arAudio.stopLoop();
      blowHandleRef.current?.stop();
    };
  }, []);

  // Auto-persist active studio design locally
  useEffect(() => {
    try {
      localStorage.setItem(ACTIVE_STORAGE_KEY, JSON.stringify(design));
    } catch {
      // Ignore quota errors (e.g. very large photo)
    }
  }, [design]);

  const flashNotice = (msg: string) => {
    setNotice(msg);
  };

  const selectPreset = (key: DemoKey) => {
    const next = getPreset(key);
    arAudio.stopLoop();
    blowHandleRef.current?.stop();
    blowHandleRef.current = null;
    setMicListening(false);
    setPinUnlocked(false);
    setOpened(false);
    setDesign((prev) => ({
      ...prev,
      presetKey: next.key,
      ornamentKey: next.key,
      message:
        !prev.message.trim() || prev.message === getPreset(prev.presetKey).defaultMessage
          ? next.defaultMessage
          : prev.message,
      paperColor: next.theme.paper,
      inkColor: next.theme.ink,
    }));
    flashNotice(`Tema ${next.title} dipilih`);
  };

  const selectOrnament = (key: OrnamentKey) => {
    arAudio.stopLoop();
    blowHandleRef.current?.stop();
    blowHandleRef.current = null;
    setMicListening(false);
    setOpened(false);
    setDesign((prev) => ({ ...prev, ornamentKey: key }));
    const info = ORNAMENT_CATALOG.find((o) => o.key === key);
    flashNotice(`Objek 3D: ${info?.label || key}`);
  };

  const openExperienceNow = () => {
    blowHandleRef.current?.stop();
    blowHandleRef.current = null;
    setMicListening(false);
    setOpened(true);
    arAudio.playThemeReveal(activeOrnamentKey);
  };

  const handleToggleInteraction = () => {
    if (opened) {
      setOpened(false);
      arAudio.playResetTick();
      return;
    }
    const expectedPin = design.pinCode?.trim();
    if (design.presetKey === "interactive" && expectedPin && !pinUnlocked) {
      setPinAttempt("");
      setPinError("");
      setPinModalOpen(true);
      return;
    }
    openExperienceNow();
  };

  const handlePinVerify = () => {
    const expectedPin = design.pinCode?.trim() || "";
    if (pinAttempt.trim() === expectedPin) {
      setPinUnlocked(true);
      setPinModalOpen(false);
      setPinError("");
      openExperienceNow();
      flashNotice("PIN cocok! Kejutan terbuka");
    } else {
      setPinError("PIN belum cocok. Coba lagi ya!");
    }
  };

  const handleToggleMicBlow = async () => {
    if (micListening) {
      blowHandleRef.current?.stop();
      blowHandleRef.current = null;
      setMicListening(false);
      return;
    }
    setMicListening(true);
    flashNotice("Tiup ke mikrofon untuk memadamkan lilin…");
    const handle = await startBlowListener(
      () => {
        setMicListening(false);
        openExperienceNow();
        flashNotice("Lilin padam! Make a wish!");
      },
      (msg) => {
        setMicListening(false);
        flashNotice(msg);
      }
    );
    if (handle) {
      blowHandleRef.current = handle;
    } else {
      setMicListening(false);
    }
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    arAudio.setMuted(next);
    flashNotice(next ? "Audio dimatikan" : "Audio aktif");
  };

  const handleCapture3dSnapshot = () => {
    const dataUrl = capture3dRef.current?.();
    if (!dataUrl) {
      flashNotice("Gagal mengambil foto 3D");
      return;
    }
    const link = document.createElement("a");
    link.download = `bingkay-3d-${activeOrnamentKey}-${Date.now()}.png`;
    link.href = dataUrl;
    link.click();
    flashNotice("Foto momen 3D berhasil diunduh");
  };

  const handleReset = () => {
    setOpened(false);
    setDesign(createDefaultDesign(design.presetKey));
    setResetSignal((n) => n + 1);
    flashNotice("Pengaturan dikembalikan ke bawaan");
  };

  const handleSaveDraft = () => {
    const item: SavedStudioDraft = {
      id: `draft-${Date.now()}`,
      name: `${preset.title.replace(" AR", "")} · ${design.recipient.trim() || "Tanpa Nama"}`,
      savedAt: new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }),
      design,
    };
    const next = [item, ...drafts].slice(0, 10);
    setDrafts(next);
    try {
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(next));
      flashNotice("Draft tersimpan");
    } catch {
      flashNotice("Gagal menyimpan draft (memori penuh)");
    }
  };

  const handleLoadDraft = (draft: SavedStudioDraft) => {
    setOpened(false);
    setDesign({ ...createDefaultDesign(draft.design.presetKey), ...draft.design });
    flashNotice(`Draft "${draft.name}" dimuat`);
  };

  const handleDeleteDraft = (id: string) => {
    const next = drafts.filter((d) => d.id !== id);
    setDrafts(next);
    try {
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(next));
    } catch {}
    flashNotice("Draft dihapus");
  };

  const handlePhotoUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      flashNotice("Ukuran foto maksimal 2,5 MB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setDesign((prev) => ({ ...prev, photoDataUrl: reader.result as string }));
        flashNotice("Foto ditambahkan ke kartu 3D");
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleExportPng = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1024;
    canvas.height = 1365;

    const finishDownload = (img: HTMLImageElement | null) => {
      renderCardCanvas(canvas, design, { concealed: false, photoImage: img });
      const link = document.createElement("a");
      link.download = `bingkay-ar-${design.presetKey}-${Date.now()}.png`;
      link.href = canvas.toDataURL("image/png");
      link.click();
      flashNotice("PNG 1024×1365 berhasil diunduh");
    };

    if (design.photoDataUrl) {
      const img = new Image();
      img.onload = () => finishDownload(img);
      img.onerror = () => finishDownload(null);
      img.src = design.photoDataUrl;
    } else {
      finishDownload(null);
    }
  };

  const handlePublishCard = async () => {
    const user = getSessionUser();
    if (!user) {
      navigate(`/masuk?redirect=${encodeURIComponent(`/dashboard/buat/ar/${preset.key}`)}`);
      return;
    }
    setPublishing(true);
    setPublishError(null);
    setCopiedLink(false);
    try {
      const res = await api.createOrder({
        title: preset.title,
        demo_key: preset.key,
        price: preset.price,
        buyer_name: user.name || "Kreator Studio AR",
        buyer_whatsapp: user.whatsapp || "-",
        buyer_email: user.email || "studio@bingkay.ar",
        recipient: design.recipient.trim() || "Sahabat Spesial",
        message: design.message.trim() || preset.defaultMessage,
        music: "Audio Bawaan Tema",
        method: "QRIS Mayar",
      });
      setPublishedSlug(res.order.slug);
      navigate(`/dashboard/checkout/${res.order.slug}`);
    } catch (err) {
      setPublishOpen(true);
      setPublishError(err instanceof Error ? err.message : "Gagal membuat pesanan kartu AR.");
    } finally {
      setPublishing(false);
    }
  };

  const shareUrl = publishedSlug ? buildCardShareUrl(publishedSlug) : "";
  const qrImageUrl = shareUrl
    ? `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=12&data=${encodeURIComponent(shareUrl)}`
    : "";

  const handleCopyShareUrl = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: "#fbfcff" }}>
      {/* TOP BAR */}
      <header className="site-header sticky-top" style={{ zIndex: 1020 }}>
        <div className="container-fluid px-3 px-lg-4 py-2 d-flex align-items-center justify-content-between gap-2 flex-wrap">
          <div className="d-flex align-items-center gap-2 gap-sm-3">
            <Link to="/katalog?type=ar" className="btn btn-outline-clean btn-sm px-3">
              ← Pilih Tema Lain
            </Link>
            <div className="d-flex align-items-center gap-2">
              <span className="brand-wordmark">Bingkay AR</span>
              <span
                className="badge rounded-pill"
                style={{ background: "#eff6ff", color: "#2563eb", fontWeight: 600 }}
              >
                Studio AR 3D
              </span>
            </div>
            <span className="small text-secondary d-none d-xl-inline">· {notice}</span>
          </div>

          <div className="d-flex align-items-center gap-2 flex-wrap">
            <Link to="/dashboard" className="btn btn-outline-clean btn-sm">
              Dashboard
            </Link>
            <button type="button" className="btn btn-outline-clean btn-sm" onClick={handleReset}>
              Reset
            </button>
            <button type="button" className="btn btn-outline-clean btn-sm" onClick={handleSaveDraft}>
              Simpan Draft
            </button>
            <button type="button" className="btn btn-outline-clean btn-sm" onClick={handleExportPng}>
              Unduh PNG
            </button>
            <button
              type="button"
              className="btn btn-outline-clean btn-sm"
              onClick={() => setStoryChapter("letter")}
            >
              Preview Surat &amp; Galeri
            </button>
            <button
              type="button"
              className="btn btn-outline-clean btn-sm"
              disabled={arRunning}
              onClick={() => void arStageRef.current?.start()}
            >
              Uji Kamera AR
            </button>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              disabled={publishing}
              onClick={() => void handlePublishCard()}
            >
              {publishing ? "Menyiapkan…" : `Aktifkan & Bayar (${formatRupiah(preset.price)})`}
            </button>
          </div>
        </div>
      </header>

      {/* WORKSPACE */}
      <main className="container-fluid px-3 px-lg-4 py-3 flex-grow-1">
        <div className="row g-3 align-items-stretch">
          {/* LEFT INSPECTOR */}
          <div className="col-lg-4 col-xl-4 d-flex flex-column">
            <div className="panel-surface p-3 flex-grow-1 d-flex flex-column">
              {/* Tabs */}
              <div className="d-grid gap-1 mb-3" style={{ gridTemplateColumns: "repeat(5, 1fr)" }} role="tablist">
                {(
                  [
                    { id: "theme", label: "Tema" },
                    { id: "object3d", label: "Objek 3D" },
                    { id: "text", label: "Teks" },
                    { id: "visual", label: "Visual" },
                    { id: "ar", label: "AR" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={activeTab === tab.id}
                    className={`btn btn-sm px-1 rounded-pill ${activeTab === tab.id ? "btn-accent" : "btn-outline-clean"}`}
                    style={{ fontWeight: 600, fontSize: 12, minHeight: 34 }}
                    onClick={() => setActiveTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* TAB 1: TEMA 3D & DRAFT */}
              {activeTab === "theme" && (
                <div className="d-flex flex-column gap-3">
                  <div>
                    <div className="fw-bold small mb-1">Pilih Tema &amp; Ornamen 3D</div>
                    <div className="text-secondary small mb-2">
                      Semua 8 tema memiliki animasi 3D interaktif yang bisa langsung diuji di layar kanan.
                    </div>
                    <div className="row g-2">
                      {presetList.map((item) => {
                        const active = item.key === design.presetKey;
                        const itemMeta = getCardInteractionMeta(item.key);
                        return (
                          <div className="col-6" key={item.key}>
                            <button
                              type="button"
                              onClick={() => selectPreset(item.key)}
                              className="w-100 text-start p-2 rounded-3 border bg-white"
                              style={{
                                borderColor: active ? "#2563eb" : "#e2e8f0",
                                boxShadow: active ? "0 0 0 2px rgba(37, 99, 235, 0.2)" : "none",
                                background: active ? "#eff6ff" : "#ffffff",
                              }}
                            >
                              <div className="d-flex align-items-center justify-content-between mb-1">
                                <span
                                  style={{
                                    width: 10,
                                    height: 10,
                                    borderRadius: "50%",
                                    background: item.theme.ink,
                                    display: "inline-block",
                                  }}
                                />
                                <span className="font-mono-num" style={{ fontSize: 11, color: "#64748b" }}>
                                  {formatRupiah(item.price)}
                                </span>
                              </div>
                              <div className="fw-semibold" style={{ fontSize: 13, color: "#0f172a" }}>
                                {item.title.replace(" AR", "")}
                              </div>
                              <div className="text-secondary" style={{ fontSize: 11 }}>
                                Aksi: {itemMeta.actionLabel}
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <hr className="my-1" />

                  <div>
                    <div className="d-flex align-items-center justify-content-between mb-2">
                      <span className="fw-bold small">Draft Tersimpan</span>
                      <span className="small text-secondary font-mono-num">{drafts.length} draft</span>
                    </div>
                    {drafts.length === 0 ? (
                      <div className="small text-secondary p-2 rounded-3 bg-light border">
                        Belum ada draft. Klik <strong>Simpan Draft</strong> di atas untuk menyimpan desainmu.
                      </div>
                    ) : (
                      <div className="d-flex flex-column gap-2" style={{ maxHeight: 190, overflowY: "auto" }}>
                        {drafts.map((d) => (
                          <div
                            key={d.id}
                            className="d-flex align-items-center justify-content-between gap-2 p-2 rounded-3 border bg-light"
                          >
                            <button
                              type="button"
                              className="btn btn-link btn-sm text-start text-decoration-none p-0 text-dark flex-grow-1"
                              onClick={() => handleLoadDraft(d)}
                            >
                              <div className="fw-semibold small text-truncate">{d.name}</div>
                              <div className="text-secondary" style={{ fontSize: 11 }}>
                                Disimpan pukul {d.savedAt}
                              </div>
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-danger btn-sm py-0 px-2"
                              onClick={() => handleDeleteDraft(d.id)}
                              aria-label="Hapus draft"
                            >
                              ×
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: OBJEK 3D PICKER & PENEMPATAN */}
              {activeTab === "object3d" && (
                <div className="d-flex flex-column gap-3">
                  <div>
                    <div className="fw-bold small mb-1">Pilih Objek 3D Interaktif ({ORNAMENT_CATALOG.length})</div>
                    <div className="text-secondary small mb-2">
                      Bebas kombinasikan objek 3D apa saja dengan tema kartu pilihanmu.
                    </div>
                    <div className="row g-2" style={{ maxHeight: 280, overflowY: "auto" }}>
                      {ORNAMENT_CATALOG.map((obj) => {
                        const selected = activeOrnamentKey === obj.key;
                        return (
                          <div className="col-6" key={obj.key}>
                            <button
                              type="button"
                              onClick={() => selectOrnament(obj.key)}
                              className="w-100 text-start p-2 rounded-3 border bg-white"
                              style={{
                                borderColor: selected ? "#2563eb" : "#e2e8f0",
                                boxShadow: selected ? "0 0 0 2px rgba(37, 99, 235, 0.2)" : "none",
                                background: selected ? "#eff6ff" : "#ffffff",
                              }}
                            >
                              <div className="d-flex align-items-center justify-content-between mb-1">
                                <span
                                  className="badge rounded-pill"
                                  style={{
                                    fontSize: 10,
                                    background: obj.category === "Bonus" ? "rgba(239, 181, 78, 0.22)" : "#f1f5f9",
                                    color: obj.category === "Bonus" ? "#9a6b16" : "#475569",
                                  }}
                                >
                                  {obj.category}
                                </span>
                                {selected && (
                                  <span style={{ fontSize: 11, color: "#2563eb", fontWeight: 700 }}>Aktif</span>
                                )}
                              </div>
                              <div className="fw-semibold" style={{ fontSize: 13, color: "#0f172a" }}>
                                {obj.label}
                              </div>
                              <div className="text-secondary" style={{ fontSize: 11 }}>
                                Aksi: {obj.actionLabel}
                              </div>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <hr className="my-1" />

                  <div className="d-flex flex-column gap-2">
                    <div className="d-flex align-items-center justify-content-between">
                      <span className="fw-bold small">Ukuran &amp; Posisi Objek 3D</span>
                      <button
                        type="button"
                        className="btn btn-link btn-sm p-0 text-decoration-none"
                        onClick={() =>
                          setDesign((prev) => ({ ...prev, ornamentScale: 1, ornamentY: 0, ornamentZ: 0 }))
                        }
                      >
                        Reset Posisi
                      </button>
                    </div>

                    <div>
                      <div className="d-flex justify-content-between small mb-1">
                        <span>Ukuran</span>
                        <span className="font-mono-num text-secondary">
                          {Math.round((design.ornamentScale ?? 1) * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        className="form-range"
                        min={0.7}
                        max={1.4}
                        step={0.05}
                        value={design.ornamentScale ?? 1}
                        onChange={(e) =>
                          setDesign((prev) => ({ ...prev, ornamentScale: Number(e.target.value) }))
                        }
                      />
                    </div>

                    <div>
                      <div className="d-flex justify-content-between small mb-1">
                        <span>Ketinggian Objek 3D</span>
                        <span className="font-mono-num text-secondary">
                          {(design.ornamentY ?? 0).toFixed(2)}
                        </span>
                      </div>
                      <input
                        type="range"
                        className="form-range"
                        min={-0.25}
                        max={0.35}
                        step={0.01}
                        value={design.ornamentY ?? 0}
                        onChange={(e) => setDesign((prev) => ({ ...prev, ornamentY: Number(e.target.value) }))}
                      />
                    </div>

                    <div>
                      <div className="d-flex justify-content-between small mb-1">
                        <span>Posisi Maju / Mundur</span>
                        <span className="font-mono-num text-secondary">
                          {(design.ornamentZ ?? 0).toFixed(2)}
                        </span>
                      </div>
                      <input
                        type="range"
                        className="form-range"
                        min={-0.3}
                        max={0.3}
                        step={0.01}
                        value={design.ornamentZ ?? 0}
                        onChange={(e) => setDesign((prev) => ({ ...prev, ornamentZ: Number(e.target.value) }))}
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: TEKS & KONTEN */}
              {activeTab === "text" && (
                <div className="d-flex flex-column gap-3">
                  <div>
                    <label htmlFor="studioRecipient" className="form-label small fw-semibold mb-1">
                      Nama Penerima
                    </label>
                    <input
                      id="studioRecipient"
                      type="text"
                      className="form-control form-control-sm"
                      maxLength={42}
                      value={design.recipient}
                      onChange={(e) => setDesign((prev) => ({ ...prev, recipient: e.target.value }))}
                      placeholder="Misal: Yuliana"
                    />
                  </div>

                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <label htmlFor="studioMessage" className="form-label small fw-semibold mb-0">
                        Pesan Ucapan
                      </label>
                      <span className="small text-secondary font-mono-num">{design.message.length}/220</span>
                    </div>
                    <textarea
                      id="studioMessage"
                      className="form-control form-control-sm"
                      rows={4}
                      maxLength={220}
                      value={design.message}
                      onChange={(e) => setDesign((prev) => ({ ...prev, message: e.target.value }))}
                    />
                  </div>

                  <div>
                    <label htmlFor="studioFooter" className="form-label small fw-semibold mb-1">
                      Pengirim / Catatan Bawah
                    </label>
                    <input
                      id="studioFooter"
                      type="text"
                      className="form-control form-control-sm"
                      maxLength={44}
                      value={design.footerText}
                      onChange={(e) => setDesign((prev) => ({ ...prev, footerText: e.target.value }))}
                      placeholder="Dibuat dengan Bingkay AR"
                    />
                  </div>

                  <div>
                    <label htmlFor="studioFontStyle" className="form-label small fw-semibold mb-1">
                      Gaya Tipografi
                    </label>
                    <select
                      id="studioFontStyle"
                      className="form-select form-select-sm"
                      value={design.fontStyle || "serif"}
                      onChange={(e) =>
                        setDesign((prev) => ({ ...prev, fontStyle: e.target.value as CardFontStyle }))
                      }
                    >
                      <option value="serif">Editorial Serif (Hangat &amp; Klasik)</option>
                      <option value="sans">Modern Sans (Bersih &amp; Minimalis)</option>
                      <option value="mono">JetBrains Mono (Struk &amp; Retro)</option>
                    </select>
                  </div>

                  <div className="form-check form-switch">
                    <input
                      id="studioRevealLocked"
                      type="checkbox"
                      className="form-check-input"
                      checked={design.revealLocked !== false}
                      onChange={(e) => setDesign((prev) => ({ ...prev, revealLocked: e.target.checked }))}
                    />
                    <label htmlFor="studioRevealLocked" className="form-check-label small">
                      Sembunyikan pesan sampai penerima mengetuk ornamen 3D
                    </label>
                  </div>

                  {design.presetKey === "interactive" && (
                    <div className="p-2 rounded-3 bg-light border">
                      <label htmlFor="studioPinCode" className="form-label small fw-semibold mb-1">
                        PIN Rahasia Kado (Opsional, 4–6 digit)
                      </label>
                      <input
                        id="studioPinCode"
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        className="form-control form-control-sm font-mono-num"
                        placeholder="Kosongkan jika tanpa PIN (mis. 2408)"
                        value={design.pinCode || ""}
                        onChange={(e) => {
                          setPinUnlocked(false);
                          setDesign((prev) => ({ ...prev, pinCode: e.target.value.replace(/[^0-9]/g, "") }));
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* TAB 3: VISUAL & FOTO */}
              {activeTab === "visual" && (
                <div className="d-flex flex-column gap-3">
                  <div>
                    <div className="small fw-semibold mb-2">Palet Warna Kurasi</div>
                    <div className="row g-2">
                      {STUDIO_PALETTES.map((pal) => {
                        const selected =
                          design.paperColor?.toLowerCase() === pal.paper.toLowerCase() &&
                          design.inkColor?.toLowerCase() === pal.ink.toLowerCase();
                        return (
                          <div className="col-6" key={pal.id}>
                            <button
                              type="button"
                              onClick={() =>
                                setDesign((prev) => ({ ...prev, paperColor: pal.paper, inkColor: pal.ink }))
                              }
                              className="w-100 d-flex align-items-center gap-2 p-2 rounded-3 border bg-white text-start"
                              style={{
                                borderColor: selected ? "#2563eb" : "#e2e8f0",
                                boxShadow: selected ? "0 0 0 2px rgba(37, 99, 235, 0.18)" : "none",
                              }}
                            >
                              <span
                                style={{
                                  width: 24,
                                  height: 24,
                                  borderRadius: 6,
                                  background: pal.paper,
                                  border: `3px solid ${pal.ink}`,
                                  flexShrink: 0,
                                }}
                              />
                              <span className="small fw-medium text-dark">{pal.name}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="row g-2">
                    <div className="col-6">
                      <label htmlFor="studioPaperColor" className="form-label small fw-semibold mb-1">
                        Warna Kertas
                      </label>
                      <div className="d-flex align-items-center gap-2">
                        <input
                          id="studioPaperColor"
                          type="color"
                          className="form-control form-control-color"
                          value={design.paperColor || preset.theme.paper}
                          onChange={(e) => setDesign((prev) => ({ ...prev, paperColor: e.target.value }))}
                        />
                        <span className="small font-mono-num text-secondary">
                          {design.paperColor || preset.theme.paper}
                        </span>
                      </div>
                    </div>
                    <div className="col-6">
                      <label htmlFor="studioInkColor" className="form-label small fw-semibold mb-1">
                        Warna Aksen &amp; Bingkai
                      </label>
                      <div className="d-flex align-items-center gap-2">
                        <input
                          id="studioInkColor"
                          type="color"
                          className="form-control form-control-color"
                          value={design.inkColor || preset.theme.ink}
                          onChange={(e) => setDesign((prev) => ({ ...prev, inkColor: e.target.value }))}
                        />
                        <span className="small font-mono-num text-secondary">
                          {design.inkColor || preset.theme.ink}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="small fw-semibold mb-1">Gaya Bingkai Kartu</div>
                    <div className="btn-group btn-group-sm w-100">
                      {(
                        [
                          { id: "classic", label: "Klasik" },
                          { id: "double", label: "Bingkai Ganda" },
                          { id: "minimal", label: "Minimalis" },
                        ] as Array<{ id: CardFrameStyle; label: string }>
                      ).map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          className={`btn ${(design.frameStyle || "classic") === f.id ? "btn-accent" : "btn-outline-secondary"}`}
                          onClick={() => setDesign((prev) => ({ ...prev, frameStyle: f.id }))}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <hr className="my-1" />

                  <div>
                    <label htmlFor="studioPhotoFile" className="form-label small fw-semibold mb-1">
                      Foto Kenangan di Kartu 3D (Opsional)
                    </label>
                    <input
                      id="studioPhotoFile"
                      type="file"
                      accept="image/*"
                      className="form-control form-control-sm"
                      onChange={handlePhotoUpload}
                    />
                    {design.photoDataUrl && (
                      <div className="d-flex align-items-center justify-content-between mt-2 p-2 rounded-3 bg-light border">
                        <div className="d-flex align-items-center gap-2">
                          <img
                            src={design.photoDataUrl}
                            alt="Pratinjau foto"
                            style={{ width: 38, height: 38, objectFit: "cover", borderRadius: 6 }}
                          />
                          <span className="small text-secondary">Foto aktif di kartu 3D</span>
                        </div>
                        <button
                          type="button"
                          className="btn btn-outline-danger btn-sm py-0"
                          onClick={() => setDesign((prev) => ({ ...prev, photoDataUrl: "" }))}
                        >
                          Hapus
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: INTERAKSI & PENGATURAN AR */}
              {activeTab === "ar" && (
                <div className="d-flex flex-column gap-3">
                  <div className="p-3 rounded-3 border bg-light">
                    <div className="small text-secondary mb-1">Interaksi Objek 3D Aktif</div>
                    <div className="fw-bold mb-1">
                      {activeOrnamentInfo.label} <span className="fw-normal text-secondary small">({preset.title})</span>
                    </div>
                    <div className="small text-secondary mb-3">
                      Petunjuk di kartu: <em>“{meta.prompt}”</em>
                    </div>
                    <button
                      type="button"
                      className="btn btn-accent btn-sm w-100"
                      onClick={handleToggleInteraction}
                    >
                      {opened ? meta.resetLabel : meta.actionLabel}
                    </button>
                  </div>

                  <div>
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <label htmlFor="ornamentScaleRange" className="form-label small fw-semibold mb-0">
                        Ukuran Ornamen 3D
                      </label>
                      <span className="small font-mono-num text-secondary">
                        {Math.round((design.ornamentScale ?? 1) * 100)}%
                      </span>
                    </div>
                    <input
                      id="ornamentScaleRange"
                      type="range"
                      className="form-range"
                      min={0.8}
                      max={1.3}
                      step={0.05}
                      value={design.ornamentScale ?? 1}
                      onChange={(e) =>
                        setDesign((prev) => ({ ...prev, ornamentScale: Number(e.target.value) }))
                      }
                    />
                  </div>

                  <div>
                    <div className="small fw-semibold mb-1">Latar Viewport Studio</div>
                    <div className="btn-group btn-group-sm w-100">
                      {(
                        [
                          { id: "grid", label: "Grid AR" },
                          { id: "light", label: "Studio Terang" },
                          { id: "dark", label: "Studio Gelap" },
                        ] as Array<{ id: StudioBackdrop; label: string }>
                      ).map((bg) => (
                        <button
                          key={bg.id}
                          type="button"
                          className={`btn ${backdrop === bg.id ? "btn-accent" : "btn-outline-secondary"}`}
                          onClick={() => setBackdrop(bg.id)}
                        >
                          {bg.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-check form-switch">
                    <input
                      id="studioAutoRotate"
                      type="checkbox"
                      className="form-check-input"
                      checked={autoRotate}
                      onChange={(e) => setAutoRotate(e.target.checked)}
                    />
                    <label htmlFor="studioAutoRotate" className="form-check-label small">
                      Putar kartu 3D otomatis (Turntable)
                    </label>
                  </div>

                  <hr className="my-1" />

                  <button
                    type="button"
                    className="btn btn-dark btn-sm w-100 py-2"
                    disabled={arRunning}
                    onClick={() => void arStageRef.current?.start()}
                  >
                    Buka di Kamera AR Langsung (WebAR)
                  </button>
                  <div className="small text-secondary">
                    Desain warna, foto, tipografi, dan ukuran ornamen 3D akan langsung diterapkan saat membuka kamera AR.
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 3D INTERACTIVE VIEWPORT */}
          <div className="col-lg-8 col-xl-8 d-flex flex-column">
            <div
              className="bg-white border rounded-4 p-2 p-md-3 shadow-sm flex-grow-1 d-flex flex-column position-relative"
              style={{ minHeight: "min(780px, calc(100vh - 92px))" }}
            >
              {/* Viewport Top HUD */}
              <div className="d-flex align-items-center justify-content-between gap-2 mb-2 flex-wrap">
                <div className="d-flex align-items-center gap-2">
                  <span
                    className="badge rounded-pill"
                    style={{
                      background: opened ? "#16a34a" : "#0f172a",
                      color: "#ffffff",
                      fontWeight: 500,
                    }}
                  >
                    {opened ? "Interaksi Aktif" : "Siap Diketuk"}
                  </span>
                  <span className="small fw-semibold text-dark">
                    {preset.title} · {activeOrnamentInfo.label}
                  </span>
                  <span className="small text-secondary d-none sm-inline">· {formatRupiah(preset.price)}</span>
                </div>

                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <button
                    type="button"
                    className={`btn btn-sm ${muted ? "btn-outline-secondary" : "btn-outline-dark"}`}
                    onClick={handleToggleMute}
                  >
                    {muted ? "Suara Off" : "Suara On"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={handleCapture3dSnapshot}
                  >
                    Foto 3D
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${autoRotate ? "btn-accent" : "btn-outline-secondary"}`}
                    onClick={() => setAutoRotate((v) => !v)}
                  >
                    {autoRotate ? "Hentikan Putar" : "Auto Putar"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setResetSignal((n) => n + 1)}
                  >
                    Reset Sudut
                  </button>
                </div>
              </div>

              {/* Real-time 3D Stage */}
              <div className="position-relative flex-grow-1 d-flex">
                <Studio3dPreview
                  design={design}
                  opened={opened}
                  onToggleOpen={handleToggleInteraction}
                  onSwipeReveal={openExperienceNow}
                  onRegisterCapture={(fn) => {
                    capture3dRef.current = fn;
                  }}
                  autoRotate={autoRotate}
                  backdrop={backdrop}
                  resetSignal={resetSignal}
                />

                {/* Bottom Overlay Trigger Bar */}
                <div
                  className="position-absolute start-0 end-0 bottom-0 p-3 d-flex flex-column align-items-center gap-2"
                  style={{ pointerEvents: "none" }}
                >
                  <div className="d-flex align-items-center gap-2" style={{ pointerEvents: "auto" }}>
                    <button
                      type="button"
                      className="btn btn-accent px-4 py-2 shadow"
                      onClick={handleToggleInteraction}
                    >
                      {opened ? meta.resetLabel : meta.actionLabel}
                    </button>
                    {!opened && activeOrnamentKey === "birthday" && (
                      <button
                        type="button"
                        className={`btn btn-sm px-3 py-2 shadow ${micListening ? "btn-warning" : "btn-dark"}`}
                        onClick={() => void handleToggleMicBlow()}
                      >
                        {micListening ? "Tiup sekarang…" : "Tiup Mic"}
                      </button>
                    )}
                  </div>
                  <div
                    className="px-3 py-1 rounded-pill small"
                    style={{
                      background: "rgba(15, 23, 42, 0.72)",
                      color: "#f8fafc",
                      backdropFilter: "blur(6px)",
                      fontSize: 12,
                    }}
                  >
                    {activeOrnamentKey === "graduation"
                      ? "Geser ke atas untuk lempar toga · Seret untuk putar 360°"
                      : activeOrnamentKey === "birthday"
                      ? "Tiup ke mic atau ketuk kue untuk padamkan lilin · Seret untuk putar 360°"
                      : "Seret untuk putar 360° · Scroll untuk zoom · Ketuk objek untuk uji interaksi"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Hidden Live XR8 AR Stage (portals fullscreen when "Uji Kamera AR" is clicked) */}
      <div style={{ display: "none" }} aria-hidden="true">
        <ArCardStage
          ref={arStageRef}
          presetKey={design.presetKey}
          recipient={design.recipient}
          message={design.message}
          footerText={design.footerText}
          design={design}
          previewActive={false}
          onSessionChange={setArRunning}
        />
      </div>

      {/* PIN UNLOCK MODAL (Interactive Gift test) */}
      {pinModalOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(15, 23, 42, 0.58)", zIndex: 1065 }}
          role="dialog"
          aria-modal="true"
          aria-label="Masukkan PIN Rahasia"
        >
          <div className="bg-white rounded-4 shadow-lg p-4 w-100" style={{ maxWidth: 360 }}>
            <h2 className="h6 fw-bold mb-1">Masukkan PIN Rahasia</h2>
            <p className="small text-secondary mb-3">
              Kado ini terkunci dengan PIN. Masukkan PIN yang sudah diatur di tab Teks.
            </p>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              className="form-control text-center font-mono-num mb-2"
              placeholder="PIN"
              value={pinAttempt}
              onChange={(e) => setPinAttempt(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handlePinVerify();
              }}
            />
            {pinError && <div className="small text-danger mb-2">{pinError}</div>}
            <div className="d-flex gap-2 mt-2">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm flex-grow-1"
                onClick={() => setPinModalOpen(false)}
              >
                Batal
              </button>
              <button type="button" className="btn btn-accent btn-sm flex-grow-1" onClick={handlePinVerify}>
                Buka Kado
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SURAT -> GALERI -> PENUTUP PREVIEW MODAL */}
      {storyChapter !== null && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(15, 23, 42, 0.58)", zIndex: 1068, backdropFilter: "blur(4px)" }}
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau Alur Surat, Galeri dan Penutup"
          onClick={(e) => {
            if (e.target === e.currentTarget) setStoryChapter(null);
          }}
        >
          <div className="bg-white rounded-4 shadow-lg p-4 w-100" style={{ maxWidth: 440 }}>
            <GiftStoryChapters
              chapter={storyChapter}
              recipient={design.recipient.trim() || "Sahabat Spesial"}
              sender="Pengirim Bingkay"
              letter={design.message.trim() || preset.defaultMessage}
              photos={
                design.photoDataUrl
                  ? [{ id: "studio-photo", url: design.photoDataUrl, caption: "Foto kenangan utama", date: "Foto Kamu" }]
                  : undefined
              }
              accent="#2563eb"
              onNextChapter={(next) => setStoryChapter(next)}
              onRestart={() => {
                setStoryChapter(null);
                setOpened(false);
              }}
              onClose={() => setStoryChapter(null)}
            />
          </div>
        </div>
      )}

      {/* PUBLISH & QR MODAL */}
      {publishOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
          style={{ background: "rgba(15, 23, 42, 0.55)", zIndex: 1060 }}
          role="dialog"
          aria-modal="true"
          aria-label="Publikasi dan QR Kartu AR"
        >
          <div className="bg-white rounded-4 shadow-lg p-4 w-100" style={{ maxWidth: 460 }}>
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h2 className="h5 fw-bold mb-0">QR &amp; Tautan Kartu AR</h2>
              <button
                type="button"
                className="btn-close"
                aria-label="Tutup"
                onClick={() => setPublishOpen(false)}
              />
            </div>

            {publishing ? (
              <div className="text-center py-4 text-secondary small">Menyiapkan tautan &amp; kode QR kartu AR…</div>
            ) : publishError ? (
              <div className="alert alert-danger small mb-3">{publishError}</div>
            ) : (
              <>
                <div className="text-center mb-3">
                  {qrImageUrl && (
                    <img
                      src={qrImageUrl}
                      alt="QR Code Kartu AR"
                      className="border rounded-3 p-2 bg-white"
                      width={210}
                      height={210}
                    />
                  )}
                  <div className="small text-secondary mt-2">
                    Scan QR ini di HP untuk langsung membuka kartu AR <strong>{preset.title}</strong>.
                  </div>
                </div>

                <div className="input-group input-group-sm mb-3">
                  <input type="text" className="form-control font-mono-num" readOnly value={shareUrl} />
                  <button type="button" className="btn btn-outline-secondary" onClick={() => void handleCopyShareUrl()}>
                    {copiedLink ? "Tersalin!" : "Salin"}
                  </button>
                </div>

                <div className="d-flex flex-wrap gap-2">
                  {publishedSlug && (
                    <Link to={`/dashboard/checkout/${publishedSlug}`} className="btn btn-accent btn-sm flex-grow-1">
                      Lanjut Checkout Mayar →
                    </Link>
                  )}
                  {publishedSlug && (
                    <Link to={`/dashboard/proyek/${publishedSlug}/bagikan`} className="btn btn-outline-clean btn-sm flex-grow-1">
                      Halaman Bagikan &amp; QR
                    </Link>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
