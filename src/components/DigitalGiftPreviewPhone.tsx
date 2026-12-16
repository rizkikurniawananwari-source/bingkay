import { useEffect, useState } from "react";
import { arAudio } from "../lib/ar-audio";
import type { DigitalGiftItem, GiftColorTheme, GiftTextTemplate } from "../lib/digital-gifts";
import {
  GiftStoryChapters,
  type GalleryPhotoItem,
  type StoryChapter,
} from "./GiftStoryFlow";

interface DigitalGiftPreviewPhoneProps {
  gift: DigitalGiftItem;
  recipient?: string;
  sender?: string;
  message?: string;
  closingNote?: string;
  galleryPhotos?: GalleryPhotoItem[];
  textTemplate?: GiftTextTemplate;
  colorTheme?: GiftColorTheme;
  themeBg?: string;
  themeAccent?: string;
  pinCode?: string;
  punishment?: string;
  flowerCount?: number;
}

const UJIAN_QUESTIONS = [
  {
    q: "Kalau aku bilang “terserah” artinya…",
    options: ["Beneran terserah", "Kamu yang milih, tapi harus bener", "Aku udah punya jawaban, tebak dong"],
    answer: 1,
    roast: "“Terserah” itu ujian, bukan jawaban 😌",
  },
  {
    q: "Aku bales “gapapa.” pakai titik. Kamu…",
    options: ["Oke, lanjut main game", "Tanya “kenapa?” sekali", "Telpon, tanya pelan-pelan"],
    answer: 2,
    roast: "Titik di belakang “gapapa.” itu sinyal darurat 🚨",
  },
  {
    q: "Makanan yang pasti bikin moodku balik?",
    options: ["Seblak level 3", "Martabak manis keju", "Es krim"],
    answer: 1,
    roast: "Catat baik-baik buat jaga-jaga ya! 📝",
  },
  {
    q: "Tanggal kita jadian?",
    options: ["14 Februari", "3 Maret", "21 Juni", "9 September"],
    answer: 0,
    roast: "Waduh, masa tanggal penting lupa sih 😤",
  },
  {
    q: "Aku lagi cerita panjang. Kamu sebaiknya…",
    options: ["Langsung kasih solusi", "Dengerin sampai abis, baru tanya", "Bilang “sabar ya”"],
    answer: 1,
    roast: "Kadang cuma pengen didengerin dulu kok 🤍",
  },
  {
    q: "Tempat first date kita?",
    options: ["Kopi deket kampus", "Bioskop di Blok M", "Warung bakso"],
    answer: 0,
    roast: "Jangan sampai ketuker sama tempat lain ya 👀",
  },
  {
    q: "Aku bilang “jangan beliin apa-apa ya” terus kamu…",
    options: ["Nurut, nggak beli", "Tetep beliin yang kecil", "Beliin yang mahal sekalian"],
    answer: 1,
    roast: "Effort kecil itu yang selalu bikin senyum ✨",
  },
  {
    q: "Kalau berantem, siapa yang chat duluan?",
    options: ["Aku", "Kamu", "Yang salah"],
    answer: 1,
    roast: "Yang penting nggak gengsi lama-lama ya 😌",
  },
];

const SCRAP_PAGES = [
  { num: "01", title: "Awal Cerita", caption: "Hari pertama kita ngobrol sampai lupa waktu.", date: "14 Feb", tag: "Polaroid #1", icon: "📷" },
  { num: "02", title: "Kopi Sore", caption: "Hujan deras di luar, tapi obrolan kita selalu hangat.", date: "28 Mar", tag: "Voice Note 0:18", icon: "🎙️" },
  { num: "03", title: "Trip Singkat", caption: "Foto blur tapi ketawa paling lepas sepanjang tahun.", date: "19 Jul", tag: "Video 0:15", icon: "🎬" },
  { num: "04", title: "Stiker Lucu", caption: "Semua hal receh yang cuma kita berdua yang ngerti.", date: "08 Sep", tag: "Stiker & Notes", icon: "✨" },
  { num: "05", title: "Momen Favorit", caption: "Satu foto yang selalu bikin pengen balik ke hari itu.", date: "11 Nov", tag: "Polaroid #5", icon: "🤍" },
  { num: "06", title: "Surat Penutup", caption: "", date: "Hari Ini", tag: "Surat Tangan", icon: "💌" },
];

const MEMORY_CARDS = [
  { num: "01", badge: "12 Jan 2020", title: "Pertama kali kita ketemu", body: "Aku ada sesuatu buat kamu semoga kamu suka yaa" },
  { num: "02", badge: "Catatan kecil", title: "Terima kasih", body: "Makasih udah selalu ada buat aku 🤍" },
  { num: "03", badge: "✿ 4 foto", title: "Trip ke Bandung", body: "Kumpulan foto kita dari pagi sampai sore dingin." },
  { num: "04", badge: "Quote", title: "“Bareng kamu, semua tempat berasa kayak rumah.”", body: "— kita, 2024" },
  { num: "05", badge: "BUCKET LIST KITA", title: "Daftar rencana kita", body: "" },
  { num: "06", badge: "Voice Note", title: "Dengerin ini ya ▶", body: "pesan singkat buat kamu" },
  { num: "07", badge: "Penutup", title: "🧸 kamu gemes", body: "" },
];

const BOUQUET_FLOWERS = ["🌻", "🌹", "🌷", "🌼", "🌸", "🌺", "💐", "🪷", "🥀", "🪻"];

export function DigitalGiftPreviewPhone({
  gift,
  recipient,
  sender,
  message,
  closingNote,
  galleryPhotos,
  textTemplate,
  colorTheme,
  themeBg,
  themeAccent,
  pinCode,
  punishment,
  flowerCount = 8,
}: DigitalGiftPreviewPhoneProps) {
  const tpl = textTemplate || gift.textTemplates[0];
  const theme = colorTheme || gift.themes[0];
  const to = recipient?.trim() || gift.defaultRecipient;
  const from = sender?.trim() || gift.defaultSender;
  const note = message?.trim() || tpl?.message || gift.defaultMessage;
  const bg = themeBg || theme?.bg || "#fbfcff";
  const accent = themeAccent || theme?.accent || "#2563eb";
  const isDark = theme?.ink === "#f8fafc" || theme?.ink === "#ffffff";
  const textColor = isDark ? "#f8fafc" : "#0f172a";
  const mutedColor = isDark ? "#cbd5e1" : "#475569";

  const [step, setStep] = useState(0);
  const [storyChapter, setStoryChapter] = useState<StoryChapter | null>(null);
  const [ujianResults, setUjianResults] = useState<boolean[]>([]);
  const [ujianFeedback, setUjianFeedback] = useState<{ correct: boolean; text: string } | null>(null);
  const [malasClicks, setMalasClicks] = useState(0);
  const [pinEntry, setPinEntry] = useState("");
  const [pinError, setPinError] = useState("");
  const [printing, setPrinting] = useState(false);
  const [printed, setPrinted] = useState(false);
  const [bucketChecks, setBucketChecks] = useState<boolean[]>([true, false, false]);
  const [playingSong, setPlayingSong] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);

  useEffect(() => {
    setStep(0);
    setStoryChapter(null);
    setUjianResults([]);
    setUjianFeedback(null);
    setMalasClicks(0);
    setPinEntry("");
    setPinError("");
    setPrinting(false);
    setPrinted(false);
    setPlayingSong(false);
    setTrackIdx(0);
    arAudio.stopLoop();
    return () => arAudio.stopLoop();
  }, [gift.slug]);

  const punishLabel = punishment?.trim() || tpl?.extraLabel || "traktir boba";
  const expectedPin = pinCode?.trim() || tpl?.extraLabel || "1402";
  const wrongCount = ujianResults.filter((r) => !r).length;
  const correctCount = ujianResults.filter(Boolean).length;

  const toggleVinyl = () => {
    const next = !playingSong;
    setPlayingSong(next);
    if (next) arAudio.playThemeReveal("songs");
    else arAudio.stopLoop();
  };

  const handlePinDigit = (d: string) => {
    if (pinEntry.length >= 4) return;
    const next = pinEntry + d;
    setPinEntry(next);
    setPinError("");
    if (next.length === 4) {
      if (next === expectedPin) {
        arAudio.playThemeReveal("interactive");
        setTimeout(() => setStep(2), 220);
      } else {
        setPinError(`Salah nih! Clue: ${expectedPin}`);
        setTimeout(() => setPinEntry(""), 450);
      }
    }
  };

  const handlePrintReceipt = () => {
    setPrinting(true);
    arAudio.playThemeReveal("receipt");
    setTimeout(() => {
      setPrinting(false);
      setPrinted(true);
    }, 650);
  };

  const wrappedSlides = [
    {
      kicker: tpl?.headline || "2026 WRAPPED",
      big: `${from} & ${to}`,
      sub: tpl?.subheadline || "Setahun ini penuh momen berdua. Yuk lihat rekap lengkapnya sebelum lanjut ke tahun depan.",
      btn: "Let's go →",
    },
    { kicker: "BERSAMA SEJAK —", big: "365+ Hari", sub: "HARI BERSAMA penuh tawa, cerita random, dan momen tak tergantikan.", btn: "Next →" },
    { kicker: "💛 UDAH BERAPA KALI KENCAN?", big: "42× Kencan", sub: "Dari kopi dadakan sampai jalan sore yang nggak pernah membosankan.", btn: "Next →" },
    { kicker: "📸 UDAH BERAPA KALI PHOTOBOOTH?", big: "14× Photobooth", sub: "Semua strip fotonya masih aku simpan rapi sampai sekarang.", btn: "Next →" },
    { kicker: "OUR FIRST MEMORY TOGETHER", big: "Pertama Ketemu", sub: "Siapa sangka obrolan singkat hari itu jadi cerita sepanjang ini.", btn: "Next →" },
    { kicker: "🎵 LAGU KITA", big: "100% Kamu", sub: note, btn: "Baca Surat & Galeri →" },
  ];

  const resetAll = () => {
    setStoryChapter(null);
    setStep(0);
    setUjianResults([]);
    setUjianFeedback(null);
    setPinEntry("");
    setPrinted(false);
    setPlayingSong(false);
    arAudio.stopLoop();
  };

  return (
    <div className="dg-phone-frame" style={{ background: bg, color: textColor }}>
      <div className="dg-phone-notch" aria-hidden="true" />
      <div className="dg-phone-screen">
        {/* UNIFIED POST-OPEN FLOW: SURAT -> GALERI FOTO -> PESAN PENUTUP */}
        {storyChapter !== null ? (
          <GiftStoryChapters
            chapter={storyChapter}
            recipient={to}
            sender={from}
            letter={note}
            closingNote={closingNote}
            photos={galleryPhotos}
            accent={accent}
            compact
            onNextChapter={(next) => setStoryChapter(next)}
            onRestart={resetAll}
          />
        ) : (
          <>
        {/* 1. UJIAN SAYANG (Exact 8-Question Abadikan Flow) */}
        {gift.slug === "ujian-sayang" && (
          <div className="dg-p-stack">
            <div className="dg-p-chips">
              <span>Untuk {to}</span>
              <span>dari {from}</span>
            </div>

            {step === 0 && (
              <>
                <div className="dg-exam-sheet">
                  <div className="dg-exam-head">
                    <strong>LEMBAR UJIAN SAYANG</strong>
                    <span className="dg-exam-stamp">RAHASIA</span>
                  </div>
                  <div className="dg-exam-meta">{tpl?.name || "Paket Jebakan"} · 8 soal · ±2 menit</div>
                  <div className="dg-exam-row"><span>Nama</span><em>{to}</em></div>
                  <div className="dg-exam-row"><span>Penguji</span><em>{from}</em></div>
                  <div className="dg-exam-row"><span>Nilai</span><em className="text-danger">/ 8</em></div>
                  <div className="dg-exam-bubbles"><span>A</span><span>B</span><span>C</span><span>D</span></div>
                </div>
                <h4 className="dg-p-title" style={{ color: textColor }}>{tpl?.headline || `Jawab jujur ya, ${to}.`}</h4>
                <p className="dg-p-sub" style={{ color: mutedColor }}>{tpl?.subheadline}</p>
                <button
                  type="button"
                  className="dg-p-btn"
                  style={{ background: accent }}
                  onClick={() => {
                    setStep(1);
                    setUjianResults([]);
                    setUjianFeedback(null);
                  }}
                >
                  Mulai ujian
                </button>
              </>
            )}

            {step >= 1 && step <= UJIAN_QUESTIONS.length && (() => {
              const curQ = UJIAN_QUESTIONS[step - 1];
              return (
                <>
                  <div className="d-flex justify-content-between align-items-center" style={{ fontSize: 11 }}>
                    <span className="dg-p-kicker" style={{ color: accent }}>SOAL {step}/8</span>
                    <span className="fw-semibold" style={{ color: "#dc2626" }}>
                      Utang: {wrongCount}× {punishLabel}
                    </span>
                  </div>
                  <h4 className="dg-p-title" style={{ color: textColor }}>{curQ.q}</h4>
                  <div className="dg-p-options">
                    {curQ.options.map((opt, idx) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={ujianFeedback !== null}
                        className="dg-p-opt"
                        onClick={() => {
                          const ok = idx === curQ.answer;
                          setUjianResults((prev) => [...prev, ok]);
                          setUjianFeedback({
                            correct: ok,
                            text: ok ? "Benar! Kamu peka banget 🎉" : `Salah 😤 ${curQ.roast} (+1× ${punishLabel})`,
                          });
                        }}
                      >
                        <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                      </button>
                    ))}
                  </div>
                  {ujianFeedback ? (
                    <div className="mt-auto d-grid gap-2">
                      <div
                        className="p-2 rounded-3 small fw-medium"
                        style={{
                          background: ujianFeedback.correct ? "#eff6ff" : "#fef2f2",
                          color: ujianFeedback.correct ? "#1d4ed8" : "#b91c1c",
                          fontSize: 11.5,
                        }}
                      >
                        {ujianFeedback.text}
                      </div>
                      <button
                        type="button"
                        className="dg-p-btn"
                        style={{ background: accent }}
                        onClick={() => {
                          setUjianFeedback(null);
                          setStep((s) => s + 1);
                        }}
                      >
                        {step === UJIAN_QUESTIONS.length ? "Lihat nilai →" : "Soal berikutnya →"}
                      </button>
                    </div>
                  ) : (
                    <div className="text-center mt-auto" style={{ fontSize: 10, color: mutedColor, letterSpacing: "0.08em" }}>
                      PILIH SATU JAWABAN
                    </div>
                  )}
                </>
              );
            })()}

            {step === UJIAN_QUESTIONS.length + 1 && (
              <div className="dg-p-card text-center">
                <div className="dg-p-kicker" style={{ color: accent }}>HASIL UJIAN KAMU</div>
                <div className="d-flex justify-content-between small text-muted my-1" style={{ fontSize: 10.5 }}>
                  <span>PESERTA: {to.toUpperCase()}</span>
                  <span>PENGUJI: {from.toUpperCase()}</span>
                </div>
                <div className="dg-p-score" style={{ color: accent }}>{correctCount}/8</div>
                <div className="badge rounded-pill mb-2" style={{ background: correctCount >= 6 ? "#dbeafe" : "#fee2e2", color: correctCount >= 6 ? "#1d4ed8" : "#b91c1c" }}>
                  {correctCount >= 6 ? "LULUS · SEFREKUENSI!" : "REMEDIAL: BELAJAR AKU LAGI"}
                </div>
                <div className="d-flex justify-content-center gap-1 mb-2" style={{ fontSize: 12 }}>
                  {ujianResults.map((ok, i) => (
                    <span key={i} style={{ color: ok ? "#2563eb" : "#dc2626", fontWeight: 700 }}>
                      {ok ? "✓" : "✗"}
                    </span>
                  ))}
                </div>
                <div className="small text-secondary mb-3" style={{ fontSize: 11.5 }}>
                  Utang: <strong>{wrongCount}× {punishLabel}</strong> · Ditagih ke {to}
                </div>
                <button type="button" className="dg-p-btn" style={{ background: accent }} onClick={() => setStoryChapter("letter")}>
                  Baca surat dari {from} →
                </button>
              </div>
            )}

            {step >= UJIAN_QUESTIONS.length + 2 && (
              <div className="dg-p-card">
                <div className="dg-p-kicker" style={{ color: accent }}>SELESAI! · SURAT DARI {from.toUpperCase()}</div>
                <p className="dg-p-sub my-2">{note}</p>
                <div className="p-2 rounded-3 mb-2" style={{ background: "#eff6ff", fontSize: 11.5 }}>
                  <strong>GANTIAN 😈</strong> Sekarang {from} yang diuji!
                </div>
                <button type="button" className="dg-p-btn-outline w-100" onClick={() => setStep(0)}>
                  Ulang dari awal
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2. INTERACTIVE GIFT (Playful Gate -> Numeric PIN Keypad -> Reveal) */}
        {gift.slug === "interactive-gift" && (
          <div className="dg-p-stack dg-p-center">
            <div className="dg-p-chips">
              <span>Untuk {to}</span>
              <span>Step {Math.min(step + 1, 3)}/3</span>
            </div>

            {step === 0 && (
              <>
                <div className="dg-p-emoji">🎁</div>
                <h4 className="dg-p-title" style={{ color: textColor }}>{tpl?.headline}</h4>
                <p className="dg-p-sub" style={{ color: mutedColor }}>Dari {from} khusus buat kamu.</p>
                <div className="d-grid gap-2 mt-2">
                  <button type="button" className="dg-p-btn" style={{ background: accent }} onClick={() => setStep(1)}>
                    Iyaa ❤
                  </button>
                  <button
                    type="button"
                    className="dg-p-btn-outline"
                    onClick={() => setMalasClicks((c) => c + 1)}
                  >
                    {malasClicks === 0 ? "Malas" : malasClicks === 1 ? "Yakin nih? Buka aja!" : "Nggak boleh malas 😝"}
                  </button>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h4 className="dg-p-title" style={{ color: textColor }}>
                  Hi {to}, coba tebak password-nya
                </h4>
                <p className="dg-p-sub" style={{ color: mutedColor }}>{tpl?.subheadline}</p>
                <div className="d-flex justify-content-center gap-2 my-1">
                  {[0, 1, 2, 3].map((i) => (
                    <span
                      key={i}
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: 999,
                        border: `2px solid ${accent}`,
                        background: i < pinEntry.length ? accent : "transparent",
                        display: "inline-block",
                      }}
                    />
                  ))}
                </div>
                {pinError && <div style={{ fontSize: 11, color: "#dc2626", fontWeight: 600 }}>{pinError}</div>}
                <div className="d-grid gap-1" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
                  {["1", "2", "3", "4", "5", "6", "7", "8", "9", "⌫", "0", "✓"].map((k) => (
                    <button
                      key={k}
                      type="button"
                      className="dg-p-btn-outline"
                      style={{ height: 34, fontSize: 13 }}
                      onClick={() => {
                        if (k === "⌫") setPinEntry((p) => p.slice(0, -1));
                        else if (k === "✓") setStep(2);
                        else handlePinDigit(k);
                      }}
                    >
                      {k}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step >= 2 && (
              <div className="dg-p-card">
                <div className="dg-p-kicker" style={{ color: accent }}>HADIAH TERBUKA ✨</div>
                <h4 className="dg-p-title my-1">Yeay, PIN benar!</h4>
                <p className="dg-p-sub mb-3">Kado dari {from} sudah terbuka. Lanjut baca surat &amp; lihat galeri foto kenangan ya.</p>
                <button type="button" className="dg-p-btn w-100" style={{ background: accent }} onClick={() => setStoryChapter("letter")}>
                  Baca Surat &amp; Galeri →
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. BUKET DIGITAL (Cover -> Blooming Bouquet -> Tucked Love Card) */}
        {gift.slug === "buket-digital" && (
          <div className="dg-p-stack dg-p-center">
            <div className="dg-p-chips">
              <span>Satu buket dari {from}</span>
              <span>{Math.max(6, Math.min(10, flowerCount))} tangkai</span>
            </div>

            {step === 0 && (
              <>
                <div className="dg-p-emoji">💐</div>
                <h4 className="dg-p-title" style={{ color: textColor }}>Untuk {to}</h4>
                <p className="dg-p-sub" style={{ color: mutedColor }}>{tpl?.headline}</p>
                <button type="button" className="dg-p-btn" style={{ background: accent }} onClick={() => { arAudio.playThemeReveal("festive"); setStep(1); }}>
                  Buka buketnya
                </button>
              </>
            )}

            {step === 1 && (
              <>
                <div className="p-3 rounded-4 bg-white border">
                  <div style={{ fontSize: 26, letterSpacing: 4, lineHeight: 1.4 }}>
                    {BOUQUET_FLOWERS.slice(0, Math.max(6, Math.min(10, flowerCount))).join("")}
                  </div>
                  <div className="badge rounded-pill mt-2" style={{ background: "#eff6ff", color: accent }}>
                    untuk {to}
                  </div>
                </div>
                <h4 className="dg-p-title" style={{ color: textColor }}>Untuk {to} dari {from}</h4>
                <p className="dg-p-sub" style={{ color: mutedColor }}>{tpl?.subheadline || "Yang ini nggak akan layu."}</p>
                <div className="dg-p-navrow">
                  <button type="button" className="dg-p-btn" style={{ background: accent }} onClick={() => setStoryChapter("letter")}>
                    Baca Surat →
                  </button>
                  <button type="button" className="dg-p-btn-outline" onClick={() => setStep(0)}>
                    Putar ulang
                  </button>
                </div>
              </>
            )}

            {step >= 2 && (
              <div className="dg-p-card text-start">
                <div className="dg-p-kicker mb-1" style={{ color: accent }}>KARTU DI DALAM BUKET</div>
                <p className="dg-p-sub mb-2">
                  <strong>{to},</strong> {note}
                </p>
                <div className="dg-p-sign mb-3">— {from}</div>
                <button type="button" className="dg-p-btn-outline w-100" onClick={() => setStep(1)}>
                  Simpan ke amplop
                </button>
              </div>
            )}
          </div>
        )}

        {/* 4. SCRAPMEMO (6 Lembar Scrapbook) */}
        {gift.slug === "scrap-memo" && (
          <div className="dg-p-stack">
            <div className="dg-p-chips">
              <span>ScrapMemo · {to}</span>
              <span>Lembar {step + 1}/6</span>
            </div>
            <div className="dg-p-card">
              <div className="d-flex justify-content-between align-items-center mb-1">
                <span className="dg-p-kicker" style={{ color: accent }}>
                  {SCRAP_PAGES[step].date} · {SCRAP_PAGES[step].tag}
                </span>
                <span>{SCRAP_PAGES[step].icon}</span>
              </div>
              <div className="dg-scrap-photo">
                <div>
                  <div className="fw-bold">{SCRAP_PAGES[step].title}</div>
                  <div style={{ fontSize: 11, opacity: 0.75 }}>Halaman {SCRAP_PAGES[step].num} / 06</div>
                </div>
              </div>
              <p className="dg-p-sub mt-2">
                {step === SCRAP_PAGES.length - 1 ? note : SCRAP_PAGES[step].caption}
              </p>
            </div>
            <div className="dg-p-navrow">
              <button
                type="button"
                className="dg-p-btn-outline"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
              >
                ← Sebelumnya
              </button>
              <button
                type="button"
                className="dg-p-btn"
                style={{ background: accent }}
                onClick={() => {
                  if (step === SCRAP_PAGES.length - 1) setStoryChapter("letter");
                  else setStep((s) => s + 1);
                }}
              >
                {step === SCRAP_PAGES.length - 1 ? "Baca Surat & Galeri →" : "Geser →"}
              </button>
            </div>
          </div>
        )}

        {/* 5. COUPLE RECEIPT (Exact Abadikan Thermal Receipt) */}
        {gift.slug === "couple-receipt" && (
          <div className="dg-p-stack dg-p-center">
            {!printed ? (
              <>
                <div style={{ fontSize: 18, letterSpacing: 6 }}>💌 🎵 ✨ 💖 ⭐️</div>
                <div className="dg-p-kicker" style={{ color: accent }}>
                  {from.toUpperCase()} &amp; {to.toUpperCase()}
                </div>
                <h4 className="dg-p-title" style={{ color: textColor }}>{tpl?.headline || "Struk Cinta"}</h4>
                <p className="dg-p-sub" style={{ color: mutedColor }}>{tpl?.subheadline}</p>
                <button
                  type="button"
                  className="dg-p-btn"
                  style={{ background: accent }}
                  disabled={printing}
                  onClick={handlePrintReceipt}
                >
                  {printing ? "MENCETAK STRUK KAMU…" : "CETAK STRUK CINTA KAMU"}
                </button>
                <div style={{ fontSize: 11, color: mutedColor }}>Tekan tombolnya, struknya keluar sendiri.</div>
              </>
            ) : (
              <div className="dg-receipt-paper">
                <div className="dg-receipt-head">❤️ {from} &amp; {to}</div>
                <div className="dg-receipt-sub">LOVE RECEIPT · 16/12/2026</div>
                <div className="dg-receipt-lines">
                  <div><span>😊 Senyum pagi-pagi</span><span>Rp 999.999</span></div>
                  <div><span>🤗 Pelukan random</span><span>Rp 1.500.000</span></div>
                  <div><span>😂 Jokes receh kamu</span><span>Rp 500.000</span></div>
                </div>
                <div className="dg-receipt-lines" style={{ borderTop: 0 }}>
                  <div><span>SUBTOTAL</span><span>Rp 2.999.999</span></div>
                  <div><span>PAJAK CINTA (∞%)</span><span>∞</span></div>
                </div>
                <div className="dg-receipt-total" style={{ color: accent }}>
                  <span>TOTAL</span>
                  <span>PRICELESS</span>
                </div>
                <p className="dg-receipt-note">{note}</p>
                <div className="text-center small text-muted mt-1" style={{ fontSize: 10 }}>
                  Thank you for being mine 💕
                </div>
                <button type="button" className="dg-p-btn mt-2 w-100" style={{ background: accent }} onClick={() => setStoryChapter("letter")}>
                  Baca Surat &amp; Galeri →
                </button>
                <button type="button" className="dg-p-btn-outline mt-1 w-100" onClick={() => setPrinted(false)}>
                  Cetak ulang
                </button>
              </div>
            )}
          </div>
        )}

        {/* 6. MEMORY MAP (7 Interactive Cards + Toggleable Bucket List + Audio) */}
        {gift.slug === "memory-map" && (
          <div className="dg-p-stack">
            <div className="d-flex justify-content-between align-items-center">
              <strong style={{ fontSize: 13, color: textColor }}>{tpl?.headline || "Peta Kenangan Kita"}</strong>
              <span className="badge rounded-pill" style={{ background: "#eff6ff", color: accent, fontSize: 10 }}>
                7 KENANGAN
              </span>
            </div>
            <div className="dg-map-dots">
              {MEMORY_CARDS.map((m, i) => (
                <button
                  key={m.num}
                  type="button"
                  className={`dg-map-dot ${i === step ? "active" : ""}`}
                  style={i === step ? { background: accent, borderColor: accent } : undefined}
                  onClick={() => setStep(i)}
                >
                  {m.num}
                </button>
              ))}
            </div>
            <div className="dg-p-card">
              <div className="dg-p-kicker" style={{ color: accent }}>
                {MEMORY_CARDS[step].num} · {MEMORY_CARDS[step].badge}
              </div>
              <h4 className="dg-p-title my-1">{MEMORY_CARDS[step].title}</h4>

              {step === 4 ? (
                <div className="d-grid gap-1 mt-2">
                  {["Nonton sunrise bareng", "Road trip lintas kota", "Masak resep baru"].map((item, idx) => (
                    <button
                      key={item}
                      type="button"
                      className="dg-p-opt py-1"
                      onClick={() =>
                        setBucketChecks((prev) => prev.map((v, i) => (i === idx ? !v : v)))
                      }
                    >
                      {bucketChecks[idx] ? "☑ " : "☐ "} {item}
                    </button>
                  ))}
                </div>
              ) : step === 5 ? (
                <div className="mt-2">
                  <button
                    type="button"
                    className="dg-p-btn"
                    style={{ background: accent, height: 34, fontSize: 12 }}
                    onClick={() => arAudio.playThemeReveal("memory")}
                  >
                    Dengerin ini ya ▶
                  </button>
                  <p className="dg-p-sub mt-2">pesan singkat buat {to}</p>
                </div>
              ) : (
                <p className="dg-p-sub">
                  {step === MEMORY_CARDS.length - 1 ? note : MEMORY_CARDS[step].body}
                </p>
              )}
            </div>
            <button
              type="button"
              className="dg-p-btn"
              style={{ background: accent }}
              onClick={() => {
                if (step === MEMORY_CARDS.length - 1) setStoryChapter("letter");
                else setStep((s) => s + 1);
              }}
            >
              {step === MEMORY_CARDS.length - 1
                ? "Baca Surat & Galeri →"
                : `Kartu berikutnya (${step + 2}/7) →`}
            </button>
          </div>
        )}

        {/* 7. OUR WRAPPED (6 Full Story Slides + Back/Next) */}
        {gift.slug === "our-wrapped" && (
          <div className="dg-wrapped-stage" style={{ background: bg, color: "#ffffff" }}>
            <div className="dg-wrapped-bars" style={{ gridTemplateColumns: `repeat(${wrappedSlides.length}, 1fr)` }}>
              {wrappedSlides.map((_, i) => (
                <span key={i} className={i <= step ? "on" : ""} />
              ))}
            </div>
            <div style={{ fontSize: 10, letterSpacing: "0.1em", opacity: 0.7, marginBottom: 10 }}>
              + LOVE WRAPPED + 2026 WRAPPED ✦
            </div>
            <div className="dg-wrapped-body">
              <div className="dg-wrapped-kicker" style={{ color: accent }}>
                {wrappedSlides[step].kicker}
              </div>
              <div className="dg-wrapped-big" style={{ color: accent }}>
                {wrappedSlides[step].big}
              </div>
              <p className="dg-wrapped-sub">{wrappedSlides[step].sub}</p>
            </div>
            <div className="d-flex gap-2 mt-3">
              {step > 0 && (
                <button
                  type="button"
                  className="dg-p-btn-outline"
                  style={{ background: "rgba(255,255,255,0.12)", color: "#fff", borderColor: "rgba(255,255,255,0.25)" }}
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                >
                  ← Back
                </button>
              )}
              <button
                type="button"
                className="dg-p-btn flex-grow-1"
                style={{ background: accent, color: "#0f172a" }}
                onClick={() => {
                  if (step === wrappedSlides.length - 1) setStoryChapter("letter");
                  else setStep((s) => s + 1);
                }}
              >
                {wrappedSlides[step].btn}
              </button>
            </div>
          </div>
        )}

        {/* 8. SONGS FOR YOU (Album Cover -> Spinning Vinyl Player) */}
        {gift.slug === "songs-for-you" && (
          <div className="dg-p-stack dg-p-center">
            {step === 0 ? (
              <>
                <div className="p-4 rounded-4 bg-white border w-100">
                  <div className="small text-muted" style={{ fontStyle: "italic" }}>love music</div>
                  <h4 className="h4 fw-bold my-2" style={{ color: accent }}>{tpl?.headline || "OUR STORY"}</h4>
                  <div className="small text-secondary">{from} &amp; {to}</div>
                </div>
                <p className="dg-p-sub" style={{ color: mutedColor }}>{tpl?.subheadline}</p>
                <button
                  type="button"
                  className="dg-p-btn"
                  style={{ background: accent }}
                  onClick={() => {
                    setStep(1);
                    setPlayingSong(true);
                    arAudio.playThemeReveal("songs");
                  }}
                >
                  Buka Album &amp; Putar Vinyl ▶
                </button>
              </>
            ) : (
              <>
                <div className="dg-p-chips">
                  <span>{tpl?.headline || "OUR STORY"}</span>
                  <span>Side A</span>
                </div>
                <div className={`dg-vinyl-disc ${playingSong ? "spinning" : ""}`}>
                  <div className="dg-vinyl-label" style={{ background: accent }}>
                    <span>♥</span>
                  </div>
                </div>
                <h4 className="dg-p-title" style={{ color: textColor }}>
                  {["01. Lagu Pertama Kita", "02. Hujan di Sore Itu", "03. Selamanya Bareng Kamu"][trackIdx]}
                </h4>
                <p className="dg-p-sub" style={{ color: mutedColor }}>{note}</p>
                <div className="dg-p-navrow">
                  <button type="button" className="dg-p-btn" style={{ background: accent }} onClick={toggleVinyl}>
                    {playingSong ? "Jeda Lagu" : "Putar Vinyl"}
                  </button>
                  <button type="button" className="dg-p-btn-outline" onClick={() => setTrackIdx((t) => (t + 1) % 3)}>
                    Ganti Lagu
                  </button>
                </div>
                <button
                  type="button"
                  className="dg-p-btn mt-1 w-100"
                  style={{ background: accent }}
                  onClick={() => setStoryChapter("letter")}
                >
                  Baca Surat &amp; Galeri →
                </button>
              </>
            )}
          </div>
        )}
          </>
        )}
      </div>
    </div>
  );
}
