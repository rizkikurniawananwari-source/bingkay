import { useState } from "react";

export type StoryChapter = "letter" | "gallery" | "closing";

export interface GalleryPhotoItem {
  id: string;
  url?: string;
  caption: string;
  date: string;
  bg?: string;
}

export const DEFAULT_GALLERY_PHOTOS: GalleryPhotoItem[] = [
  { id: "p1", caption: "Momen pertama yang selalu bikin senyum", date: "Kenangan #1", bg: "linear-gradient(135deg, #dbeafe, #eff6ff)" },
  { id: "p2", caption: "Ketawa paling lepas bareng kamu", date: "Kenangan #2", bg: "linear-gradient(135deg, #fce7f3, #eff6ff)" },
  { id: "p3", caption: "Foto favorit sepanjang tahun ini", date: "Kenangan #3", bg: "linear-gradient(135deg, #fef3c7, #eff6ff)" },
  { id: "p4", caption: "Terima kasih sudah selalu ada", date: "Kenangan #4", bg: "linear-gradient(135deg, #e0e7ff, #f8fafc)" },
];

interface GiftStoryChaptersProps {
  chapter: StoryChapter;
  recipient: string;
  sender: string;
  letter: string;
  closingNote?: string;
  photos?: GalleryPhotoItem[];
  accent?: string;
  compact?: boolean;
  onNextChapter: (next: StoryChapter) => void;
  onRestart: () => void;
  onClose?: () => void;
}

export function GiftStoryChapters({
  chapter,
  recipient,
  sender,
  letter,
  closingNote,
  photos,
  accent = "#2563eb",
  compact = false,
  onNextChapter,
  onRestart,
  onClose,
}: GiftStoryChaptersProps) {
  const gallery = photos && photos.length > 0 ? photos : DEFAULT_GALLERY_PHOTOS;
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const currentPhoto = gallery[activePhotoIdx] || gallery[0];

  const finalClosing =
    closingNote?.trim() ||
    `Terima kasih sudah membuka dan membaca sampai akhir, ${recipient}. Semoga harimu selalu hangat dan penuh kebahagiaan.`;

  const chapterIndex = chapter === "letter" ? 1 : chapter === "gallery" ? 2 : 3;

  return (
    <div className="d-flex flex-column gap-2 h-100">
      {/* Chapter Progress Dots */}
      <div className="d-flex align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-1">
          {(["letter", "gallery", "closing"] as StoryChapter[]).map((c, idx) => (
            <button
              key={c}
              type="button"
              onClick={() => onNextChapter(c)}
              className="border-0 rounded-pill px-2 py-1"
              style={{
                fontSize: 10,
                fontWeight: 700,
                background: chapter === c ? accent : "#e2e8f0",
                color: chapter === c ? "#ffffff" : "#475569",
              }}
            >
              {idx + 1}. {c === "letter" ? "Surat" : c === "gallery" ? "Galeri" : "Penutup"}
            </button>
          ))}
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="border-0 bg-transparent text-secondary fw-bold"
            aria-label="Tutup"
            style={{ fontSize: 18, lineHeight: 1 }}
          >
            ×
          </button>
        )}
      </div>

      {/* CHAPTER 2: SURAT */}
      {chapter === "letter" && (
        <div className="dg-p-card flex-grow-1 d-flex flex-column justify-content-between text-start">
          <div>
            <div className="dg-p-kicker mb-1" style={{ color: accent }}>
              BAB {chapterIndex}/3 · SURAT SPESIAL
            </div>
            <h4 className="dg-p-title mb-2">Untuk {recipient},</h4>
            <p
              className="dg-p-sub mb-3"
              style={{
                whiteSpace: "pre-line",
                fontSize: compact ? 12.5 : 14,
                lineHeight: 1.62,
              }}
            >
              {letter}
            </p>
            <div className="dg-p-sign" style={{ color: accent }}>
              Dengan hangat, {sender}
            </div>
          </div>

          <button
            type="button"
            className="dg-p-btn mt-3"
            style={{ background: accent }}
            onClick={() => onNextChapter("gallery")}
          >
            Lihat Galeri Foto ({gallery.length}) →
          </button>
        </div>
      )}

      {/* CHAPTER 3: GALERI FOTO */}
      {chapter === "gallery" && (
        <div className="dg-p-card flex-grow-1 d-flex flex-column justify-content-between text-start">
          <div>
            <div className="d-flex justify-content-between align-items-center mb-2">
              <span className="dg-p-kicker" style={{ color: accent }}>
                BAB {chapterIndex}/3 · GALERI FOTO
              </span>
              <span className="font-mono-num" style={{ fontSize: 10.5, color: "#64748b" }}>
                {activePhotoIdx + 1}/{gallery.length}
              </span>
            </div>

            {/* Active Polaroid */}
            <div className="p-2 rounded-3 border bg-white mb-2">
              <div
                className="rounded-2 overflow-hidden d-flex align-items-center justify-content-center"
                style={{
                  height: compact ? 140 : 210,
                  background: currentPhoto.bg || "linear-gradient(135deg, #dbeafe, #eff6ff)",
                }}
              >
                {currentPhoto.url ? (
                  <img
                    src={currentPhoto.url}
                    alt={currentPhoto.caption}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                ) : (
                  <div className="text-center px-3">
                    <div style={{ fontSize: compact ? 28 : 36 }}>📸</div>
                    <div className="fw-semibold small text-dark mt-1">{currentPhoto.date}</div>
                  </div>
                )}
              </div>
              <div className="pt-2 px-1">
                <div className="fw-semibold text-dark" style={{ fontSize: compact ? 12 : 13 }}>
                  {currentPhoto.caption}
                </div>
                <div className="text-muted" style={{ fontSize: 10.5 }}>
                  {currentPhoto.date}
                </div>
              </div>
            </div>

            {/* Thumbnails strip */}
            <div className="d-flex gap-1 overflow-auto pb-1">
              {gallery.map((p, idx) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className="p-0 rounded-2 overflow-hidden flex-shrink-0"
                  style={{
                    width: compact ? 46 : 58,
                    height: compact ? 38 : 46,
                    border: idx === activePhotoIdx ? `2px solid ${accent}` : "1px solid #cbd5e1",
                    background: p.bg || "#eff6ff",
                  }}
                >
                  {p.url ? (
                    <img src={p.url} alt={p.caption} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                  ) : (
                    <span style={{ fontSize: 11, fontWeight: 700, color: "#1e293b" }}>#{idx + 1}</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="d-flex gap-2 mt-2">
            <button
              type="button"
              className="dg-p-btn-outline"
              onClick={() => onNextChapter("letter")}
            >
              ← Surat
            </button>
            <button
              type="button"
              className="dg-p-btn flex-grow-1"
              style={{ background: accent }}
              onClick={() => onNextChapter("closing")}
            >
              Pesan Penutup →
            </button>
          </div>
        </div>
      )}

      {/* CHAPTER 4: PESAN PENUTUP & SELESAI */}
      {chapter === "closing" && (
        <div className="dg-p-card flex-grow-1 d-flex flex-column justify-content-between text-center">
          <div className="my-auto py-2">
            <div style={{ fontSize: compact ? 34 : 44, lineHeight: 1.1 }} className="mb-2">
              ✨💙✨
            </div>
            <div className="dg-p-kicker mb-1" style={{ color: accent }}>
              BAB {chapterIndex}/3 · PESAN PENUTUP
            </div>
            <h4 className="dg-p-title mb-2">Sampai jumpa di momen indah berikutnya!</h4>
            <p className="dg-p-sub mb-3" style={{ fontSize: compact ? 12.5 : 14 }}>
              {finalClosing}
            </p>
            <div className="dg-p-sign mb-2" style={{ color: accent }}>
              — {sender}
            </div>
          </div>

          <div className="d-grid gap-2 mt-2">
            <a
              href={`https://wa.me/?text=${encodeURIComponent(
                `Terima kasih banyak ${sender} buat kadonya! Aku udah baca surat & lihat galeri fotonya, suka banget!`
              )}`}
              target="_blank"
              rel="noreferrer"
              className="dg-p-btn text-decoration-none d-inline-flex align-items-center justify-content-center"
              style={{ background: accent }}
            >
              Balas ke {sender} via WhatsApp
            </a>
            <button type="button" className="dg-p-btn-outline w-100" onClick={onRestart}>
              Ulang dari Awal
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
