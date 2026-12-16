import { useEffect, useState, type ChangeEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { DigitalGiftPreviewPhone } from "../components/DigitalGiftPreviewPhone";
import { DEFAULT_GALLERY_PHOTOS, type GalleryPhotoItem } from "../components/GiftStoryFlow";
import { api } from "../lib/api";
import { getSessionUser } from "../lib/auth";
import { DIGITAL_GIFTS, formatIdr, type DigitalGiftSlug } from "../lib/digital-gifts";
import "../styles/digital-gifts.css";

const MUSIC_CHOICES = [
  "Audio Bawaan Tema",
  "Akustik Hangat",
  "Piano Lembut",
  "Lo-Fi Romantis",
  "Tanpa Musik",
];

export function DigitalGiftStudioPage() {
  const { slug = "ujian-sayang" } = useParams<{ slug?: string }>();
  const navigate = useNavigate();
  const user = getSessionUser();

  const gift =
    DIGITAL_GIFTS.find((g) => g.slug === (slug as DigitalGiftSlug)) || DIGITAL_GIFTS[0];

  const [tplIdx, setTplIdx] = useState(0);
  const [themeIdx, setThemeIdx] = useState(0);
  const [recipient, setRecipient] = useState(gift.defaultRecipient);
  const [sender, setSender] = useState(user?.name || gift.defaultSender);
  const [message, setMessage] = useState(gift.textTemplates[0]?.message || gift.defaultMessage);
  const [closingNote, setClosingNote] = useState(
    "Terima kasih sudah membuka kado ini sampai akhir. Semoga harimu selalu bahagia!"
  );
  const [galleryPhotos, setGalleryPhotos] = useState<GalleryPhotoItem[]>(DEFAULT_GALLERY_PHOTOS);
  const [punishment, setPunishment] = useState(gift.textTemplates[0]?.extraLabel || "traktir boba");
  const [pinCode, setPinCode] = useState(gift.textTemplates[0]?.extraLabel || "1402");
  const [flowerCount, setFlowerCount] = useState(8);
  const [music, setMusic] = useState(MUSIC_CHOICES[0]);
  const [whatsapp, setWhatsapp] = useState(user?.whatsapp || "");
  const [notice, setNotice] = useState("Pratinjau langsung aktif");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = `Studio ${gift.title} | Bingkay AR`;
    const firstTpl = gift.textTemplates[0];
    setTplIdx(0);
    setThemeIdx(0);
    setRecipient(gift.defaultRecipient);
    setMessage(firstTpl?.message || gift.defaultMessage);
    if (gift.slug === "ujian-sayang") setPunishment(firstTpl?.extraLabel || "traktir boba");
    if (gift.slug === "interactive-gift") setPinCode(firstTpl?.extraLabel || "1402");
  }, [gift]);

  const activeTemplate = gift.textTemplates[tplIdx] || gift.textTemplates[0];
  const activeTheme = gift.themes[themeIdx] || gift.themes[0];

  const handleSelectTextTemplate = (idx: number) => {
    const nextTpl = gift.textTemplates[idx];
    if (!nextTpl) return;
    setTplIdx(idx);
    setMessage(nextTpl.message);
    if (gift.slug === "ujian-sayang" && nextTpl.extraLabel) setPunishment(nextTpl.extraLabel);
    if (gift.slug === "interactive-gift" && nextTpl.extraLabel) setPinCode(nextTpl.extraLabel);
    setNotice(`Template "${nextTpl.name}" dipilih`);
  };

  const handleGalleryUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    if (files.length === 0) return;
    files.forEach((file, idx) => {
      if (file.size > 2.5 * 1024 * 1024) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          const url = reader.result;
          setGalleryPhotos((prev) => {
            const next = [...prev];
            next[idx] = {
              id: `up-${Date.now()}-${idx}`,
              url,
              caption: `Kenangan spesial #${idx + 1}`,
              date: "Foto Kamu",
            };
            return next;
          });
          setNotice("Foto galeri ditambahkan ke pratinjau");
        }
      };
      reader.readAsDataURL(file);
    });
    e.target.value = "";
  };

  const handleSaveDraft = () => {
    try {
      const key = `bingkay.gift_draft.${gift.slug}`;
      localStorage.setItem(
        key,
        JSON.stringify({ recipient, sender, message, tplIdx, themeIdx, punishment, pinCode, flowerCount, music, savedAt: Date.now() })
      );
      setNotice("Draft tersimpan di browser");
    } catch {
      setNotice("Gagal menyimpan draft");
    }
  };

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!getSessionUser()) {
      navigate(`/masuk?redirect=${encodeURIComponent(`/dashboard/buat/gift/${gift.slug}`)}`);
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const res = await api.createOrder({
        title: `${gift.title} · Digital Gift`,
        demo_key: gift.demoKey,
        price: gift.price,
        buyer_name: sender.trim() || user?.name || "Pengirim Bingkay",
        buyer_whatsapp: whatsapp.trim() || user?.whatsapp || "-",
        buyer_email: user?.email || "gift@bingkay.ar",
        recipient: recipient.trim() || gift.defaultRecipient,
        message: message.trim() || gift.defaultMessage,
        music,
        method: "QRIS Mayar",
      });
      navigate(`/dashboard/checkout/${res.order.slug}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat pesanan.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-vh-100 d-flex flex-column" style={{ background: "#fbfcff", color: "#0f172a" }}>
      {/* TOP BAR */}
      <header className="site-header sticky-top" style={{ zIndex: 1020 }}>
        <div className="container-fluid px-3 px-lg-4 py-2 d-flex align-items-center justify-content-between gap-2 flex-wrap">
          <div className="d-flex align-items-center gap-2 gap-sm-3">
            <Link to="/katalog?type=biasa" className="btn btn-outline-clean btn-sm px-3">
              ← Pilih Tema Lain
            </Link>
            <div className="d-flex align-items-center gap-2">
              <span className="brand-wordmark">Bingkay AR</span>
              <span
                className="badge rounded-pill"
                style={{ background: "#eff6ff", color: "#2563eb", fontWeight: 600 }}
              >
                Studio Gift · {gift.title}
              </span>
            </div>
            <span className="small text-secondary d-none d-xl-inline">· {notice}</span>
          </div>

          <div className="d-flex align-items-center gap-2">
            <button type="button" className="btn btn-outline-clean btn-sm" onClick={handleSaveDraft}>
              Simpan Draft
            </button>
            <Link to="/dashboard" className="btn btn-outline-clean btn-sm">
              Dashboard
            </Link>
          </div>
        </div>
      </header>

      {/* STUDIO WORKSPACE: LEFT EDITOR + RIGHT LIVE INTERACTIVE PHONE */}
      <main className="container py-4 flex-grow-1" style={{ maxWidth: 1140 }}>
        <div className="row g-4 align-items-start">
          {/* LEFT: EDITOR */}
          <div className="col-lg-7">
            <form onSubmit={handleActivate} className="panel-surface p-4 d-flex flex-column gap-3">
              <div>
                <div className="small fw-bold text-primary text-uppercase mb-1">
                  Studio Gift Biasa · {gift.templateSummary}
                </div>
                <h1 className="h4 fw-bold mb-1">Atur isi {gift.title} kamu</h1>
                <p className="small text-secondary mb-0">
                  Pilih template teks &amp; tema warna, edit sesuai ceritamu, lalu tes langsung di pratinjau HP sebelah kanan.
                </p>
              </div>

              {/* 1. Template Teks Picker */}
              <div>
                <label className="form-label small fw-semibold mb-1">
                  Template Teks ({gift.textTemplates.length} pilihan)
                </label>
                <div className="dg-swatches">
                  {gift.textTemplates.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`dg-swatch ${tplIdx === idx ? "active" : ""}`}
                      onClick={() => handleSelectTextTemplate(idx)}
                    >
                      <span>{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 2. Tema Warna Picker */}
              <div>
                <label className="form-label small fw-semibold mb-1">
                  Tema Warna ({gift.themes.length} pilihan)
                </label>
                <div className="dg-swatches">
                  {gift.themes.map((t, idx) => (
                    <button
                      key={t.id}
                      type="button"
                      className={`dg-swatch ${themeIdx === idx ? "active" : ""}`}
                      onClick={() => {
                        setThemeIdx(idx);
                        setNotice(`Tema warna "${t.name}" dipilih`);
                      }}
                    >
                      <span className="dg-swatch-dot" style={{ background: t.accent }} />
                      <span>{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 3. Nama Penerima & Pengirim */}
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold mb-1">Nama Penerima</label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    className="form-control"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="Contoh: Nadia"
                  />
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold mb-1">Nama Pengirim</label>
                  <input
                    type="text"
                    required
                    maxLength={40}
                    className="form-control"
                    value={sender}
                    onChange={(e) => setSender(e.target.value)}
                    placeholder="Contoh: Raka"
                  />
                </div>
              </div>

              {/* 4. Gift-Specific Controls */}
              {gift.slug === "ujian-sayang" && (
                <div>
                  <label className="form-label small fw-semibold mb-1">Hukuman Tiap Salah Jawab</label>
                  <input
                    type="text"
                    maxLength={32}
                    className="form-control"
                    value={punishment}
                    onChange={(e) => setPunishment(e.target.value)}
                    placeholder="Contoh: traktir boba"
                  />
                </div>
              )}

              {gift.slug === "interactive-gift" && (
                <div>
                  <label className="form-label small fw-semibold mb-1">PIN Rahasia (4 digit)</label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={4}
                    className="form-control font-mono-num"
                    value={pinCode}
                    onChange={(e) => setPinCode(e.target.value.replace(/[^0-9]/g, "").slice(0, 4))}
                    placeholder="1402"
                  />
                </div>
              )}

              {gift.slug === "buket-digital" && (
                <div>
                  <label className="form-label small fw-semibold mb-1">
                    Jumlah Bunga di Buket: <span className="text-primary">{flowerCount} tangkai</span> (6–10 bunga)
                  </label>
                  <input
                    type="range"
                    className="form-range"
                    min={6}
                    max={10}
                    step={1}
                    value={flowerCount}
                    onChange={(e) => setFlowerCount(Number(e.target.value))}
                  />
                </div>
              )}

              {/* 5. Surat / Pesan Personal */}
              <div>
                <label className="form-label small fw-semibold mb-1">Bab 2 · Isi Surat Personal</label>
                <textarea
                  rows={3}
                  required
                  maxLength={360}
                  className="form-control"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tulis surat spesialmu di sini…"
                />
              </div>

              {/* 5b. Galeri Foto & Pesan Penutup */}
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold mb-1">Bab 3 · Upload Galeri Foto (maks. 4)</label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="form-control form-control-sm"
                    onChange={handleGalleryUpload}
                  />
                  <div className="form-text" style={{ fontSize: 11 }}>
                    Tampil setelah penerima selesai membaca surat.
                  </div>
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold mb-1">Bab 4 · Pesan Penutup</label>
                  <input
                    type="text"
                    maxLength={180}
                    className="form-control form-control-sm"
                    value={closingNote}
                    onChange={(e) => setClosingNote(e.target.value)}
                    placeholder="Pesan penutup hangat…"
                  />
                </div>
              </div>

              {/* 6. Musik & WA */}
              <div className="row g-3">
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold mb-1">Musik Latar</label>
                  <select
                    className="form-select"
                    value={music}
                    onChange={(e) => setMusic(e.target.value)}
                  >
                    {MUSIC_CHOICES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="col-sm-6">
                  <label className="form-label small fw-semibold mb-1">Nomor WhatsApp (Opsional)</label>
                  <input
                    type="tel"
                    className="form-control font-mono-num"
                    placeholder="0812-3456-7890"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                  />
                </div>
              </div>

              {error && <div className="alert alert-danger py-2 small mb-0">{error}</div>}

              {/* Aktifkan & Bayar Bar */}
              <div
                className="p-3 rounded-4 border d-flex flex-wrap align-items-center justify-content-between gap-3 mt-1"
                style={{ background: "#eff6ff", borderColor: "#bfdbfe" }}
              >
                <div>
                  <div className="small text-secondary">{gift.durationLabel}</div>
                  <div className="d-flex align-items-baseline gap-2">
                    <span className="small text-muted text-decoration-line-through font-mono-num">
                      {formatIdr(gift.originalPrice)}
                    </span>
                    <span className="fs-5 fw-bold text-primary font-mono-num">
                      {formatIdr(gift.price)}
                    </span>
                  </div>
                </div>
                <button type="submit" className="btn btn-accent px-4" disabled={submitting}>
                  {submitting ? "Menyiapkan Checkout…" : "Aktifkan & Bayar Mayar →"}
                </button>
              </div>
            </form>
          </div>

          {/* RIGHT: LIVE INTERACTIVE PREVIEW */}
          <div className="col-lg-5 d-flex flex-column align-items-center">
            <div style={{ width: "100%", maxWidth: 320 }}>
              <DigitalGiftPreviewPhone
                gift={gift}
                recipient={recipient}
                sender={sender}
                message={message}
                closingNote={closingNote}
                galleryPhotos={galleryPhotos}
                textTemplate={activeTemplate}
                colorTheme={activeTheme}
                punishment={punishment}
                pinCode={pinCode}
                flowerCount={flowerCount}
              />
              <div className="dg-phone-caption mt-2">
                Preview live — bisa langsung diklik kayak penerima
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
