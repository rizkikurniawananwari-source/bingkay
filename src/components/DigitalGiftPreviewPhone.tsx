import { useEffect, useState } from "react";
import { arAudio } from "../lib/ar-audio";
import type { DigitalGiftItem } from "../lib/digital-gifts";

interface DigitalGiftPreviewPhoneProps {
  gift: DigitalGiftItem;
  recipient?: string;
  sender?: string;
  message?: string;
  themeBg?: string;
  themeAccent?: string;
}

const UJIAN_QUESTIONS = [
  {
    q: "Minuman favorit yang paling sering dipesan bareng?",
    options: ["Es Kopi Susu", "Brown Sugar Boba", "Matcha Latte", "Air Putih Aja"],
    answer: 1,
  },
  {
    q: "Kalau lagi bete, obat paling ampuh adalah…",
    options: ["Dipeluk & didengerin", "Ditinggal tidur", "Jajan makanan enak", "Semua benar!"],
    answer: 3,
  },
  {
    q: "Siapa yang paling sering bilang 'terserah' pas ditanya makan?",
    options: ["Kamu banget", "Aku sih hehe", "Dua-duanya!", "Nggak ada"],
    answer: 2,
  },
];

const SCRAP_PAGES = [
  { title: "Halaman 1 · Awal Cerita", caption: "Hari pertama kita ngobrol sampai lupa waktu.", date: "14 Feb", tag: "Polaroid #1" },
  { title: "Halaman 2 · Kopi Sore", caption: "Hujan deras di luar, tapi obrolan kita selalu hangat.", date: "28 Mar", tag: "Voice Note 0:18" },
  { title: "Halaman 3 · Jalan-jalan", caption: "Foto blur tapi ketawa paling lepas sepanjang tahun.", date: "19 Jul", tag: "Video 0:15" },
  { title: "Halaman 4 · Surat Kecil", caption: "Terima kasih sudah jadi rumah paling nyaman.", date: "Hari Ini", tag: "Surat" },
];

const MEMORY_STOPS = [
  { pin: "01", date: "12 Jan", place: "Kedai Kopi Sudut", note: "Pertama kali duduk berhadapan dan gugup banget." },
  { pin: "02", date: "04 Apr", place: "Taman Kota Sore", note: "Jalan kaki 5 km cuma buat cari es krim favorit." },
  { pin: "03", date: "18 Agu", place: "Pantai Senja", note: "Langit oranye paling cantik yang pernah kita lihat." },
  { pin: "04", date: "Hari Ini", place: "Bab Baru Kita", note: "Masih banyak tempat seru yang mau aku kunjungi bareng kamu." },
];

const WRAPPED_SLIDES = [
  { kicker: "OUR WRAPPED · 2026", big: "365 Hari", sub: "Penuh tawa, cerita random, dan momen kecil yang tak tergantikan.", bg: "#172420", fg: "#a3e635" },
  { kicker: "TOP SONG KITA", big: "142× Diputar", sub: "Lagu yang otomatis bikin keinget kamu setiap intro-nya mulai.", bg: "#211533", fg: "#f472b6" },
  { kicker: "LATE NIGHT TALKS", big: "240 Jam", sub: "Teleponan sampai ketiduran — rekor paling lama 3 jam 48 menit!", bg: "#14262b", fg: "#34d399" },
  { kicker: "FAVORITE PERSON", big: "100% Kamu", sub: "Terima kasih sudah jadi partner terbaik tahun ini.", bg: "#286b5b", fg: "#fbf9f5" },
];

export function DigitalGiftPreviewPhone({
  gift,
  recipient,
  sender,
  message,
  themeBg,
  themeAccent,
}: DigitalGiftPreviewPhoneProps) {
  const to = recipient?.trim() || gift.defaultRecipient;
  const from = sender?.trim() || gift.defaultSender;
  const note = message?.trim() || gift.defaultMessage;
  const bg = themeBg || gift.themes[0]?.bg || "#fbf9f5";
  const accent = themeAccent || gift.themes[0]?.accent || "#286b5b";

  const [step, setStep] = useState(0);
  const [score, setScore] = useState(0);
  const [printed, setPrinted] = useState(false);
  const [playingSong, setPlayingSong] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);

  useEffect(() => {
    setStep(0);
    setScore(0);
    setPrinted(false);
    setPlayingSong(false);
    setTrackIdx(0);
    arAudio.stopLoop();
    return () => arAudio.stopLoop();
  }, [gift.slug]);

  const toggleVinyl = () => {
    const next = !playingSong;
    setPlayingSong(next);
    if (next) {
      arAudio.playThemeReveal("songs");
    } else {
      arAudio.stopLoop();
    }
  };

  return (
    <div className="dg-phone-frame" style={{ background: bg }}>
      <div className="dg-phone-notch" aria-hidden="true" />
      <div className="dg-phone-screen">
        {/* 1. UJIAN SAYANG */}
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
                  <div className="dg-exam-meta">Paket Jebakan · {UJIAN_QUESTIONS.length} soal · ±2 menit</div>
                  <div className="dg-exam-row"><span>Nama</span><em>{to}</em></div>
                  <div className="dg-exam-row"><span>Penguji</span><em>{from}</em></div>
                  <div className="dg-exam-row"><span>Nilai</span><em className="text-danger">/ {UJIAN_QUESTIONS.length}</em></div>
                  <div className="dg-exam-bubbles">
                    <span>A</span><span>B</span><span>C</span><span>D</span>
                  </div>
                </div>
                <h4 className="dg-p-title">Jawab jujur ya, {to}. Tiap salah = traktir boba</h4>
                <p className="dg-p-sub">{note}</p>
                <button type="button" className="dg-p-btn" style={{ background: accent }} onClick={() => { setStep(1); setScore(0); }}>
                  Mulai ujian
                </button>
              </>
            )}

            {step >= 1 && step <= UJIAN_QUESTIONS.length && (
              <>
                <div className="dg-p-kicker">SOAL {step} DARI {UJIAN_QUESTIONS.length}</div>
                <h4 className="dg-p-title">{UJIAN_QUESTIONS[step - 1].q}</h4>
                <div className="dg-p-options">
                  {UJIAN_QUESTIONS[step - 1].options.map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      className="dg-p-opt"
                      onClick={() => {
                        if (idx === UJIAN_QUESTIONS[step - 1].answer) setScore((s) => s + 1);
                        setStep((st) => st + 1);
                      }}
                    >
                      <strong>{String.fromCharCode(65 + idx)}.</strong> {opt}
                    </button>
                  ))}
                </div>
              </>
            )}

            {step > UJIAN_QUESTIONS.length && (
              <div className="dg-p-card text-center">
                <div className="dg-p-kicker">KARTU VONIS</div>
                <div className="dg-p-score" style={{ color: accent }}>
                  {Math.round((score / UJIAN_QUESTIONS.length) * 100)}
                </div>
                <h4 className="dg-p-title mb-1">
                  {score === UJIAN_QUESTIONS.length ? "Sefrekuensi 100%!" : "Hampir Sempurna!"}
                </h4>
                <p className="dg-p-sub mb-3">{note}</p>
                <button type="button" className="dg-p-btn-outline" onClick={() => setStep(0)}>
                  Ulangi ujian
                </button>
              </div>
            )}
          </div>
        )}

        {/* 2. INTERACTIVE GIFT */}
        {gift.slug === "interactive-gift" && (
          <div className="dg-p-stack dg-p-center">
            <div className="dg-p-chips">
              <span>Untuk {to}</span>
              <span>Step {Math.min(step + 1, 3)}/3</span>
            </div>
            {step === 0 && (
              <>
                <div className="dg-p-emoji">🎁</div>
                <h4 className="dg-p-title">Hai {to}, ada kado buat kamu</h4>
                <p className="dg-p-sub">Dibuat khusus oleh {from}. Siap lihat isinya?</p>
                <button type="button" className="dg-p-btn" style={{ background: accent }} onClick={() => setStep(1)}>
                  Let&apos;s go →
                </button>
              </>
            )}
            {step === 1 && (
              <>
                <div className="dg-p-emoji">✨</div>
                <h4 className="dg-p-title">Ketuk kotak kadonya!</h4>
                <p className="dg-p-sub">Satu ketukan lagi buat buka kejutan utamanya.</p>
                <button type="button" className="dg-p-btn" style={{ background: accent }} onClick={() => setStep(2)}>
                  Buka kotak kado
                </button>
              </>
            )}
            {step >= 2 && (
              <div className="dg-p-card">
                <div className="dg-p-kicker">SURPRISE REVEALED</div>
                <h4 className="dg-p-title">Untuk {to} tersayang</h4>
                <p className="dg-p-sub mb-3">{note}</p>
                <div className="dg-p-sign">— {from}</div>
                <button type="button" className="dg-p-btn-outline mt-3" onClick={() => setStep(0)}>
                  Putar ulang
                </button>
              </div>
            )}
          </div>
        )}

        {/* 3. BUKET DIGITAL */}
        {gift.slug === "buket-digital" && (
          <div className="dg-p-stack dg-p-center">
            <div className="dg-p-chips">
              <span>Untuk {to}</span>
              <span>8 Tangkai</span>
            </div>
            {step === 0 ? (
              <>
                <div className="dg-p-emoji">💐</div>
                <h4 className="dg-p-title">Buket bunga spesial buat {to}</h4>
                <p className="dg-p-sub">Dirangkai oleh {from} — nggak bakal layu.</p>
                <button type="button" className="dg-p-btn" style={{ background: accent }} onClick={() => setStep(1)}>
                  Buka buketnya
                </button>
              </>
            ) : (
              <div className="dg-p-card">
                <div className="dg-p-emoji" style={{ fontSize: 34 }}>🌻🌹🌷🌼</div>
                <div className="dg-p-kicker">KARTU DI DALAM BUKET</div>
                <p className="dg-p-sub mb-2">{note}</p>
                <div className="dg-p-sign">Dengan hangat, {from}</div>
                <button type="button" className="dg-p-btn-outline mt-3" onClick={() => setStep(0)}>
                  Tutup buket
                </button>
              </div>
            )}
          </div>
        )}

        {/* 4. SCRAPMEMO */}
        {gift.slug === "scrap-memo" && (
          <div className="dg-p-stack">
            <div className="dg-p-chips">
              <span>ScrapMemo · {to}</span>
              <span>{step + 1}/{SCRAP_PAGES.length}</span>
            </div>
            <div className="dg-p-card">
              <div className="dg-p-kicker">{SCRAP_PAGES[step].date} · {SCRAP_PAGES[step].tag}</div>
              <div className="dg-scrap-photo">
                <span>{SCRAP_PAGES[step].title}</span>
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
                onClick={() => setStep((s) => (s + 1) % SCRAP_PAGES.length)}
              >
                {step === SCRAP_PAGES.length - 1 ? "Ke Awal" : "Geser →"}
              </button>
            </div>
          </div>
        )}

        {/* 5. COUPLE RECEIPT */}
        {gift.slug === "couple-receipt" && (
          <div className="dg-p-stack dg-p-center">
            {!printed ? (
              <>
                <div className="dg-p-emoji">🧾</div>
                <h4 className="dg-p-title">Struk Kenangan {from} &amp; {to}</h4>
                <p className="dg-p-sub">Tekan tombol di bawah untuk mencetak struk cinta kalian.</p>
                <button type="button" className="dg-p-btn" style={{ background: accent }} onClick={() => setPrinted(true)}>
                  CETAK STRUK CINTA KAMU
                </button>
              </>
            ) : (
              <div className="dg-receipt-paper">
                <div className="dg-receipt-head">LOVE RECEIPT · BINGKAY</div>
                <div className="dg-receipt-sub">FOR: {to.toUpperCase()} · FROM: {from.toUpperCase()}</div>
                <div className="dg-receipt-lines">
                  <div><span>First Hello</span><span>∞</span></div>
                  <div><span>Coffee Dates</span><span>24×</span></div>
                  <div><span>Silly Photos</span><span>180+</span></div>
                  <div><span>Kesabaran</span><span>100%</span></div>
                </div>
                <div className="dg-receipt-total">
                  <span>TOTAL</span>
                  <span>PRICELESS</span>
                </div>
                <p className="dg-receipt-note">{note}</p>
                <button type="button" className="dg-p-btn-outline mt-2 w-100" onClick={() => setPrinted(false)}>
                  Cetak ulang
                </button>
              </div>
            )}
          </div>
        )}

        {/* 6. MEMORY MAP */}
        {gift.slug === "memory-map" && (
          <div className="dg-p-stack">
            <div className="dg-p-chips">
              <span>Memory Map · {to}</span>
              <span>Titik {step + 1}/{MEMORY_STOPS.length}</span>
            </div>
            <div className="dg-map-dots">
              {MEMORY_STOPS.map((m, i) => (
                <button
                  key={m.pin}
                  type="button"
                  className={`dg-map-dot ${i === step ? "active" : ""}`}
                  style={i === step ? { background: accent, borderColor: accent } : undefined}
                  onClick={() => setStep(i)}
                >
                  {m.pin}
                </button>
              ))}
            </div>
            <div className="dg-p-card">
              <div className="dg-p-kicker">{MEMORY_STOPS[step].date} · {MEMORY_STOPS[step].place}</div>
              <h4 className="dg-p-title">{MEMORY_STOPS[step].place}</h4>
              <p className="dg-p-sub">{step === MEMORY_STOPS.length - 1 ? note : MEMORY_STOPS[step].note}</p>
            </div>
            <button
              type="button"
              className="dg-p-btn"
              style={{ background: accent }}
              onClick={() => setStep((s) => (s + 1) % MEMORY_STOPS.length)}
            >
              Susuri titik berikutnya →
            </button>
          </div>
        )}

        {/* 7. OUR WRAPPED */}
        {gift.slug === "our-wrapped" && (
          <div
            className="dg-wrapped-stage"
            style={{ background: WRAPPED_SLIDES[step].bg, color: "#fff" }}
            onClick={() => setStep((s) => (s + 1) % WRAPPED_SLIDES.length)}
          >
            <div className="dg-wrapped-bars">
              {WRAPPED_SLIDES.map((_, i) => (
                <span key={i} className={i <= step ? "on" : ""} />
              ))}
            </div>
            <div className="dg-wrapped-body">
              <div className="dg-wrapped-kicker" style={{ color: WRAPPED_SLIDES[step].fg }}>
                {WRAPPED_SLIDES[step].kicker}
              </div>
              <div className="dg-wrapped-big" style={{ color: WRAPPED_SLIDES[step].fg }}>
                {WRAPPED_SLIDES[step].big}
              </div>
              <p className="dg-wrapped-sub">
                {step === WRAPPED_SLIDES.length - 1 ? note : WRAPPED_SLIDES[step].sub}
              </p>
              <div className="dg-wrapped-tap">Ketuk layar untuk slide berikutnya →</div>
            </div>
          </div>
        )}

        {/* 8. SONGS FOR YOU */}
        {gift.slug === "songs-for-you" && (
          <div className="dg-p-stack dg-p-center">
            <div className="dg-p-chips">
              <span>Album untuk {to}</span>
              <span>Side A</span>
            </div>
            <div className={`dg-vinyl-disc ${playingSong ? "spinning" : ""}`}>
              <div className="dg-vinyl-label" style={{ background: accent }}>
                <span>♥</span>
              </div>
            </div>
            <h4 className="dg-p-title">
              {["01. Lagu Pertama Kita", "02. Hujan di Sore Itu", "03. Selamanya Bareng Kamu"][trackIdx]}
            </h4>
            <p className="dg-p-sub">{note}</p>
            <div className="dg-p-navrow">
              <button type="button" className="dg-p-btn" style={{ background: accent }} onClick={toggleVinyl}>
                {playingSong ? "Jeda Lagu" : "Putar Vinyl"}
              </button>
              <button type="button" className="dg-p-btn-outline" onClick={() => setTrackIdx((t) => (t + 1) % 3)}>
                Lagu Lain
              </button>
            </div>
          </div>
        )}

        {/* 9–12. AR GIFT 3D VIEWFINDER PREVIEW */}
        {gift.isAr && (
          <div className="dg-ar-stage">
            <div className="dg-ar-hud">
              <span className="dg-ar-pill">WebAR 3D · Live</span>
              <span className="dg-ar-pill">{step === 0 ? "Ketuk Objek" : "Terbuka ✨"}</span>
            </div>

            <div className="dg-ar-center">
              <div className={`dg-ar-orb ${step > 0 ? "opened" : ""}`}>
                {gift.slug === "birthday-cake-ar" && (step === 0 ? "🎂" : "🎉")}
                {gift.slug === "graduation-toga-ar" && (step === 0 ? "🎓" : "🏆")}
                {gift.slug === "sorry-note-ar" && (step === 0 ? "💌" : "🌸")}
                {gift.slug === "festive-lantern-ar" && (step === 0 ? "🏮" : "💐")}
              </div>

              {step === 0 ? (
                <div className="dg-ar-prompt">
                  <strong>Untuk {to}</strong>
                  <span>
                    {gift.slug === "birthday-cake-ar" && "Ketuk atau tiup 3 lilin 3D di kamera AR"}
                    {gift.slug === "graduation-toga-ar" && "Ketuk untuk melempar topi toga 3D"}
                    {gift.slug === "sorry-note-ar" && "Ketuk segel amplop 3D untuk membuka surat"}
                    {gift.slug === "festive-lantern-ar" && "Ketuk buket & lentera 3D untuk memekarkan bunga"}
                  </span>
                </div>
              ) : (
                <div className="dg-p-card text-start">
                  <div className="dg-p-kicker">KARTU AR TERBUKA</div>
                  <h4 className="dg-p-title mb-1">Untuk {to}</h4>
                  <p className="dg-p-sub mb-2">{note}</p>
                  <div className="dg-p-sign">— {from}</div>
                </div>
              )}
            </div>

            <button
              type="button"
              className="dg-p-btn"
              style={{ background: accent }}
              onClick={() => {
                if (step === 0) {
                  setStep(1);
                  const audioKey =
                    gift.demoKey === "birthday" ||
                    gift.demoKey === "graduation" ||
                    gift.demoKey === "sorry" ||
                    gift.demoKey === "festive"
                      ? gift.demoKey
                      : "interactive";
                  arAudio.playThemeReveal(audioKey);
                } else {
                  setStep(0);
                  arAudio.playResetTick();
                }
              }}
            >
              {step === 0
                ? gift.slug === "birthday-cake-ar"
                  ? "Padamkan Lilin 3D"
                  : gift.slug === "graduation-toga-ar"
                    ? "Lempar Topi Toga"
                    : gift.slug === "sorry-note-ar"
                      ? "Buka Amplop 3D"
                      : "Mekarkan Bunga 3D"
                : "Ulangi Animasi AR"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
