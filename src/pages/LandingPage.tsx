import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { ArCardStage, type ArCardStageHandle } from "../components/ArCardStage";
import { api, buildCardShareUrl, formatRupiah } from "../lib/api";
import { AR_PRESETS, getPreset } from "../lib/presets";
import type { CatalogItem, DemoKey, OrderItem } from "../types";

const FILTER_OPTIONS = [
  { key: "all", label: "Semua" },
  { key: "interactive", label: "Interactive Gift" },
  { key: "music", label: "Musik & Cerita" },
  { key: "narra", label: "Narra Series" },
  { key: "hampers", label: "Hampers & Apresiasi" },
];

const HERO_DEMO_STEPS = [
  {
    id: 1,
    label: "Isi ucapan",
    heading: "Isi nama penerima & pesan personal",
    desc: "Tulis ucapan, pilih musik latar, atau pasang PIN rahasia. Semua perubahan langsung terlihat di preview 3D.",
    badge: "Tersimpan otomatis",
  },
  {
    id: 2,
    label: "Pilih tema 3D",
    heading: "Pilih objek 3D AR atau Digital Gift",
    desc: "Dari kue ulang tahun 3D tiup lilin, topi toga wisuda, vinyl berputar, hingga 8 format kado digital interaktif.",
    badge: "16+ format siap pakai",
  },
  {
    id: 3,
    label: "Preview AR",
    heading: "Uji langsung di kamera HP tanpa aplikasi",
    desc: "Penerima cukup klik tautan atau scan QR — objek 3D langsung muncul melayang di ruang nyata lewat WebAR.",
    badge: "WebAR 3D · 60 FPS",
  },
  {
    id: 4,
    label: "Kirim WA / QR",
    heading: "Bagikan via WhatsApp atau cetak stiker QR",
    desc: "Satu klik kirim ke WhatsApp penerima, atau unduh QR siap tempel di buket bunga, kotak kado, dan hampers.",
    badge: "Link + QR HD",
  },
  {
    id: 5,
    label: "Pantau dibuka",
    heading: "Lihat berapa kali kartumu dibuka",
    desc: "Pantau statistik kunjungan, ubah ucapan kapan saja selama aktif, dan kelola semua pesanan di Panel Pelanggan.",
    badge: "Live analytics",
  },
];

const PRODUCT_SUITE = [
  {
    title: "Kartu Ucapan AR 3D",
    desc: "Kue 3D, topi toga, lentera & amplop di kamera HP",
    href: "#katalog",
    isInternal: false,
    icon: "✨",
  },
  {
    title: "Digital Gift Katalog",
    desc: "Ujian Sayang, Buket Digital, ScrapMemo & 8+ format",
    href: "/digital-gifts",
    isInternal: true,
    icon: "🎁",
  },
  {
    title: "Reveal Date Video",
    desc: "Video Save the Date 25 tema adat & modern MP4 HD",
    href: "./reveal-date/",
    isInternal: false,
    icon: "🎬",
  },
  {
    title: "Studio AR 3D",
    desc: "Kustom warna kertas, foto kenangan & skala objek 3D",
    href: "/studio",
    isInternal: true,
    icon: "🎨",
  },
  {
    title: "AR Mobil SLAM",
    desc: "Hadirkan mobil 3D BYD & Wuling di lantai ruangmu",
    href: "./car-ar.html?brand=atto3",
    isInternal: false,
    icon: "🚗",
  },
];

const FAQ_ITEMS = [
  {
    q: "Apakah penerima perlu install aplikasi untuk membuka kartu AR?",
    a: "Tidak perlu. Kartu AR, Digital Gift, dan Reveal Date berjalan 100% langsung di browser HP (Safari/Chrome) lewat tautan WhatsApp atau scan QR.",
  },
  {
    q: "Bagaimana cara pembayarannya?",
    a: "Semua transaksi diproses otomatis via Mayar — mendukung QRIS, Virtual Account (BCA, BRI, BNI, Mandiri), OVO, DANA, ShopeePay, dan Kartu Kredit.",
  },
  {
    q: "Apakah ucapan & fotonya bisa diubah setelah dibuat?",
    a: "Bisa. Selama masa aktif kartu, kamu bebas mengubah nama penerima, teks ucapan, dan musik latar lewat Panel Pelanggan kapan saja.",
  },
  {
    q: "Apa bedanya Kartu AR 3D, Digital Gift, dan Reveal Date?",
    a: "Kartu AR 3D menampilkan objek 3D di kamera HP (kue tiup lilin, toga, amplop, vinyl). Digital Gift berisi kado interaktif layar HP (Ujian Sayang, Buket, ScrapMemo, Our Wrapped). Reveal Date adalah studio pembuat video Save the Date MP4 HD 25 tema.",
  },
  {
    q: "Bisakah QR kartu ditempel di buket bunga atau hampers toko?",
    a: "Sangat bisa! Setiap kartu otomatis menghasilkan kode QR resolusi tinggi yang siap dicetak dan ditempel pada kotak kado, parcel, maupun buket wisuda.",
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Hero interactive slug & 5-step demo
  const [heroSlug, setHeroSlug] = useState("untuk-yuliana");
  const [heroStep, setHeroStep] = useState(1);

  // Catalog state
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // AR Simulator state
  const initialDemo = (searchParams.get("demo") as DemoKey) || "interactive";
  const [demoKey, setDemoKey] = useState<DemoKey>(
    initialDemo in AR_PRESETS ? initialDemo : "interactive"
  );
  const [demoRecipient, setDemoRecipient] = useState("Yuliana");
  const [demoMessage, setDemoMessage] = useState(getPreset(initialDemo).defaultMessage);
  const [arRunning, setArRunning] = useState(false);
  const arStageRef = useRef<ArCardStageHandle>(null);

  // Checkout modal state
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<{
    title: string;
    price: number;
    demo_key: string;
  }>({
    title: "Interactive Gift AR",
    price: 38000,
    demo_key: "interactive",
  });
  const [buyerName, setBuyerName] = useState("");
  const [buyerWhatsapp, setBuyerWhatsapp] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [modalRecipient, setModalRecipient] = useState("Yuliana");
  const [modalMessage, setModalMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("QRIS Mayar");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<OrderItem | null>(null);

  useEffect(() => {
    document.body.className = "";
    document.title = "Bingkay AR — Platform Kartu Ucapan AR, Digital Gift & Reveal Date";
    api
      .getCatalog()
      .then((res) => setCatalog(res.items))
      .catch(() => {})
      .finally(() => setCatalogLoading(false));

    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog.filter((item) => {
      const matchCat = activeFilter === "all" || item.category === activeFilter;
      const hay = `${item.title} ${item.kicker} ${item.description} ${item.features}`.toLowerCase();
      const matchQ = !q || hay.includes(q);
      return matchCat && matchQ;
    });
  }, [catalog, activeFilter, searchQuery]);

  const handleSelectDemo = (key: DemoKey) => {
    setDemoKey(key);
    setDemoMessage(getPreset(key).defaultMessage);
    document.getElementById("simulasi-ar")?.scrollIntoView({ behavior: "smooth" });
  };

  const openCheckout = (title: string, price: number, key: string, prefillRecipient?: string, prefillMsg?: string) => {
    setSelectedProduct({ title, price, demo_key: key });
    setModalRecipient(prefillRecipient ?? demoRecipient);
    setModalMessage(prefillMsg ?? demoMessage);
    setCreatedOrder(null);
    setOrderError(null);
    setCheckoutOpen(true);
  };

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingOrder(true);
    setOrderError(null);
    try {
      const res = await api.createOrder({
        title: selectedProduct.title,
        demo_key: selectedProduct.demo_key,
        price: selectedProduct.price,
        buyer_name: buyerName,
        buyer_whatsapp: buyerWhatsapp,
        buyer_email: buyerEmail,
        recipient: modalRecipient,
        message: modalMessage,
        method: paymentMethod,
      });
      setCreatedOrder(res.order);
    } catch (err) {
      setOrderError(err instanceof Error ? err.message : "Gagal membuat pesanan");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const scrollToSection = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const activeHeroStep = HERO_DEMO_STEPS.find((s) => s.id === heroStep) || HERO_DEMO_STEPS[0];

  return (
    <div id="top">
      {/* FLOATING PILL NAVBAR (Abadikan-style) */}
      <header className={`ab-header-wrap ${scrolled ? "is-scrolled" : ""}`}>
        <div className="ab-header-bar">
          <a href="#top" className="ab-brand" onClick={(e) => scrollToSection(e, "top")}>
            <span className="ab-brand-mark" aria-hidden="true">B</span>
            <span>Bingkay AR</span>
          </a>

          <nav className="ab-nav" aria-label="Navigasi utama">
            <a href="#layanan" onClick={(e) => scrollToSection(e, "layanan")}>Layanan</a>
            <Link to="/katalog?type=biasa">Gift Biasa</Link>
            <Link to="/katalog?type=ar">Gift AR 3D</Link>
            <a href="./reveal-date/">Reveal Date</a>
            <a href="#harga" onClick={(e) => scrollToSection(e, "harga")}>Harga</a>
            <a href="#faq" onClick={(e) => scrollToSection(e, "faq")}>FAQ</a>
          </nav>

          <div className="ab-header-actions">
            <Link to="/masuk" className="ab-btn-ghost-hero d-none d-sm-inline-flex">
              Masuk
            </Link>
            <Link to="/katalog" className="ab-btn-dark">
              Coba Gratis
            </Link>
            <button
              type="button"
              className="ab-btn-ghost-hero d-lg-none px-3"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              Menu
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div
            className="mx-auto mt-2 p-3 bg-white border rounded-4 shadow-sm d-lg-none"
            style={{ maxWidth: 520, pointerEvents: "auto" }}
          >
            <div className="d-flex flex-column gap-2">
              <a href="#produk" className="text-decoration-none text-dark fw-medium py-1" onClick={() => setMobileMenuOpen(false)}>Produk</a>
              <Link to="/digital-gifts" className="text-decoration-none text-dark fw-medium py-1" onClick={() => setMobileMenuOpen(false)}>Digital Gift &amp; AR</Link>
              <a href="./reveal-date/" className="text-decoration-none text-dark fw-medium py-1" onClick={() => setMobileMenuOpen(false)}>Reveal Date Video</a>
              <Link to="/studio" className="text-decoration-none text-dark fw-medium py-1" onClick={() => setMobileMenuOpen(false)}>Studio AR 3D</Link>
              <a href="#katalog" className="text-decoration-none text-dark fw-medium py-1" onClick={() => setMobileMenuOpen(false)}>Katalog AR</a>
              <a href="#harga" className="text-decoration-none text-dark fw-medium py-1" onClick={() => setMobileMenuOpen(false)}>Harga</a>
              <Link to="/customer" className="text-decoration-none text-dark fw-medium py-1" onClick={() => setMobileMenuOpen(false)}>Panel Pelanggan</Link>
              <Link to="/admin" className="text-decoration-none text-dark fw-medium py-1" onClick={() => setMobileMenuOpen(false)}>Panel Admin</Link>
            </div>
          </div>
        )}
      </header>

      <main>
        {/* 1. FULL-BLEED ROYAL BLUE HERO */}
        <section className="ab-hero">
          <div className="ab-hero-inner">
            <h1 className="ab-hero-h1">Satu kartu AR yang bisa dibuka semua orang</h1>
            <p className="ab-hero-sub">
              Cukup ketuk dari WhatsApp atau scan QR di kado, tanpa aplikasi. Objek 3D, musik, dan ucapan langsung muncul di layar HP.
            </p>

            <form
              className="ab-slug-form"
              onSubmit={(e) => {
                e.preventDefault();
                navigate("/digital-gifts");
              }}
            >
              <span className="ab-slug-prefix">bingkay.ar/</span>
              <input
                type="text"
                className="ab-slug-input"
                value={heroSlug}
                onChange={(e) => setHeroSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                placeholder="untuk-yuliana"
                aria-label="Slug kartu AR"
              />
              <button type="submit" className="ab-slug-submit">
                Coba Gratis
              </button>
            </form>

            <p className="ab-hero-note">
              Opsional · nama &amp; link bisa diganti nanti · Pembayaran otomatis via Mayar
            </p>

            {/* 5-Step Interactive Demo Bar */}
            <div className="ab-demo-bar" role="tablist" aria-label="Langkah pembuatan kartu">
              {HERO_DEMO_STEPS.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={heroStep === s.id}
                  className={`ab-demo-step ${heroStep === s.id ? "active" : ""}`}
                  onClick={() => setHeroStep(s.id)}
                >
                  <span className="ab-demo-num">{s.id}</span>
                  <span>{s.label}</span>
                </button>
              ))}
            </div>

            {/* Interactive Dashboard Preview Window */}
            <div className="ab-demo-window">
              <div className="ab-demo-winbar">
                <div className="d-flex align-items-center gap-2">
                  <span className="fw-bold text-dark">Bingkay AR</span>
                  <span>/</span>
                  <span className="font-mono-num text-primary">bingkay.ar/{heroSlug || "untuk-yuliana"}</span>
                </div>
                <span className="badge rounded-pill" style={{ background: "#eff6ff", color: "#2563eb" }}>
                  {activeHeroStep.badge}
                </span>
              </div>
              <div className="ab-demo-winbody">
                <div>
                  <div className="small fw-semibold text-primary mb-1">
                    LANGKAH {activeHeroStep.id} DARI 5
                  </div>
                  <h2 className="h4 fw-bold mb-2">{activeHeroStep.heading}</h2>
                  <p className="text-secondary small mb-3">{activeHeroStep.desc}</p>
                  <div className="d-flex flex-wrap gap-2">
                    <Link to="/digital-gifts" className="btn btn-accent btn-sm">
                      Buka Katalog Digital Gift
                    </Link>
                    <Link to="/studio" className="btn btn-outline-clean btn-sm">
                      Buka Studio AR 3D
                    </Link>
                  </div>
                </div>
                <div className="p-3 rounded-4 border" style={{ background: "#f5f8fc" }}>
                  <div className="small fw-semibold text-secondary mb-2">Pratinjau Tautan Aktif</div>
                  <div className="bg-white border rounded-3 p-3">
                    <div className="small fw-bold text-primary mb-1">Interactive Gift AR · 3D Ready</div>
                    <div className="fw-bold mb-1">
                      Untuk {(heroSlug || "untuk-yuliana").replace(/^untuk-/, "").replace(/-/g, " ") || "Sahabat"}
                    </div>
                    <div className="small text-secondary mb-2">
                      Ketuk objek 3D di kamera AR untuk membuka ucapan &amp; kejutan spesialmu!
                    </div>
                    <div className="d-flex justify-content-between align-items-center pt-2 border-top small text-muted font-mono-num">
                      <span>QR + Link WA</span>
                      <span className="text-primary fw-semibold">Aktif</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. SOCIAL PROOF / 4-COLUMN METRIC STRIP */}
        <section className="ab-sec">
          <div className="ab-container">
            <div className="ab-sec-head">
              <h2>Dipercaya ratusan pengirim, sudah dibuka puluhan ribu penerima.</h2>
            </div>
            <div className="ab-stats-grid">
              <div className="ab-stat-cell">
                <div className="ab-stat-num">500+</div>
                <div className="ab-stat-label">kartu AR &amp; digital gift dibuat</div>
              </div>
              <div className="ab-stat-cell">
                <div className="ab-stat-num">25+</div>
                <div className="ab-stat-label">tema video &amp; 3D interaktif</div>
              </div>
              <div className="ab-stat-cell">
                <div className="ab-stat-num">48 rb+</div>
                <div className="ab-stat-label">kali kartu dibuka penerima</div>
              </div>
              <div className="ab-stat-cell">
                <div className="ab-stat-num">100%</div>
                <div className="ab-stat-label">jalan di browser tanpa aplikasi</div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. PILIH 2 LAYANAN INTI BINGKAY AR (GIFT & REVEAL DATE) */}
        <section id="layanan" className="ab-sec ab-sec-subtle">
          <div className="ab-container">
            <div className="ab-sec-head">
              <h2>Pilih layanan yang kamu butuhin</h2>
              <p>Cukup 2 produk inti yang jelas: <strong>Gift</strong> (Biasa atau AR 3D) dan <strong>Reveal Date</strong> (Video Save the Date).</p>
            </div>

            <div className="row g-4">
              {/* PRODUK 1: GIFT (BIASA & AR 3D) */}
              <div className="col-lg-7">
                <div className="bg-white border rounded-4 p-4 p-md-5 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span className="badge rounded-pill" style={{ background: "#eff6ff", color: "#2563eb", fontWeight: 700 }}>
                        PRODUK 1 · GIFT INTERAKTIF
                      </span>
                      <span className="small text-secondary font-mono-num">Mulai Rp 19.000</span>
                    </div>
                    <h3 className="h4 fw-bold mb-2">Bingkay Gift — Tersedia 2 Tipe</h3>
                    <p className="text-secondary small mb-4">
                      Pilih mau kirim <strong>Gift Biasa</strong> (dimainkan di layar HP seperti Ujian Sayang, Buket Digital, ScrapMemo, Our Wrapped)
                      atau <strong>Gift AR 3D</strong> (objek 3D keluar nyata di kamera HP seperti Kue Tiup Lilin, Topi Toga, Lentera, Vinyl).
                    </p>
                    <div className="row g-3 mb-4">
                      <div className="col-sm-6">
                        <div className="p-3 rounded-3 border h-100" style={{ background: "#f5f8fc" }}>
                          <div className="fw-bold small mb-1">🎁 Gift Biasa (Layar HP)</div>
                          <div className="text-secondary" style={{ fontSize: 12.5 }}>
                            8 format seru: Ujian Sayang, Interactive Gift, Buket Digital, ScrapMemo, Couple Receipt, Memory Map, Our Wrapped, Songs For You.
                          </div>
                        </div>
                      </div>
                      <div className="col-sm-6">
                        <div className="p-3 rounded-3 border h-100" style={{ background: "#eff6ff", borderColor: "#bfdbfe" }}>
                          <div className="fw-bold small text-primary mb-1">✨ Gift AR 3D (Kamera HP)</div>
                          <div className="text-secondary" style={{ fontSize: 12.5 }}>
                            8 produk AR 3D asli dengan model 3D interaktif + Stiker QR siap tempel di kado, buket &amp; hampers.
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    <Link to="/katalog?type=biasa" className="btn btn-accent flex-grow-1">
                      Pilih Tema Gift Biasa →
                    </Link>
                    <Link to="/katalog?type=ar" className="btn btn-outline-clean flex-grow-1">
                      Pilih Tema Gift AR 3D →
                    </Link>
                  </div>
                </div>
              </div>

              {/* PRODUK 2: REVEAL DATE (VIDEO SAVE THE DATE) */}
              <div className="col-lg-5">
                <div className="bg-white border rounded-4 p-4 p-md-5 h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <span className="badge rounded-pill" style={{ background: "#eff6ff", color: "#2563eb", fontWeight: 700 }}>
                        PRODUK 2 · VIDEO SAVE THE DATE
                      </span>
                      <span className="small text-secondary font-mono-num">Rp 25.000</span>
                    </div>
                    <h3 className="h4 fw-bold mb-2">Reveal Date — Video 25 Tema</h3>
                    <p className="text-secondary small mb-4">
                      Umumkan tanggal spesialmu lewat video animasi sinematik berdurasi 22–32 detik.
                      Tersedia 16 tema adat Nusantara &amp; 9 tema modern, bisa ganti foto pasangan &amp; musik latar.
                    </p>
                    <ul className="ab-plan-list mb-4">
                      <li><span className="ab-plan-check">✓</span><span>Format MP4 HD 1080×1920 untuk Story, Reels, TikTok &amp; WA</span></li>
                      <li><span className="ab-plan-check">✓</span><span>Edit &amp; preview langsung di browser HP tanpa install</span></li>
                      <li><span className="ab-plan-check">✓</span><span>Sekali buat bebas revisi tanggal &amp; tempat</span></li>
                    </ul>
                  </div>
                  <div className="d-flex flex-wrap gap-2">
                    <a href="./reveal-date/" className="ab-btn-dark flex-grow-1">
                      Pilih Tema Reveal Date →
                    </a>
                    <a href="./reveal-date/buat/" className="btn btn-outline-clean">
                      Buka Studio
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. KATALOG PRODUK AR BINGKAY */}
        <section id="katalog" className="ab-sec">
          <div className="ab-container">
            <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 mb-4">
              <div>
                <h2 className="h3 fw-bold mb-1">Katalog Kartu Ucapan AR 3D</h2>
                <p className="text-secondary small mb-0">
                  Pilih desain 3D siap pakai, coba demo AR-nya langsung, atau lihat 8+ format lain di Katalog Digital Gift.
                </p>
              </div>
              <Link to="/digital-gifts" className="btn btn-accent btn-sm">
                Lihat Semua di Katalog Digital Gift →
              </Link>
            </div>

            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
              <div className="filter-bar" role="tablist" aria-label="Filter kategori katalog">
                {FILTER_OPTIONS.map((f) => (
                  <button
                    key={f.key}
                    type="button"
                    className={`filter-btn ${activeFilter === f.key ? "active" : ""}`}
                    onClick={() => setActiveFilter(f.key)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <input
                type="search"
                className="form-control"
                style={{ maxWidth: 280 }}
                placeholder="Cari kartu: ultah, wisuda, lagu…"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            {catalogLoading ? (
              <div className="text-center py-5 text-secondary">Memuat katalog kartu AR…</div>
            ) : filteredCatalog.length === 0 ? (
              <div className="bg-white border rounded-4 p-5 text-center">
                <p className="text-secondary mb-3">Tidak ada kartu yang cocok dengan filter saat ini.</p>
                <button
                  type="button"
                  className="btn btn-outline-clean btn-sm"
                  onClick={() => {
                    setActiveFilter("all");
                    setSearchQuery("");
                  }}
                >
                  Reset Filter
                </button>
              </div>
            ) : (
              <div className="catalog-grid">
                {filteredCatalog.map((item) => (
                  <article className="catalog-card" key={item.id}>
                    <div className={`catalog-visual ${item.image_url ? "catalog-visual--media" : ""}`}>
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} loading="lazy" />
                      ) : (
                        <div className="text-center px-2">
                          <div className="fw-bold small" style={{ color: "#2563eb" }}>
                            {item.title}
                          </div>
                          <div className="meta-line mt-1" style={{ fontSize: 11 }}>
                            {item.features}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="catalog-body">
                      <div>
                        <div className="catalog-kicker">{item.kicker}</div>
                        <h3 className="catalog-title">{item.title}</h3>
                        <p className="catalog-desc">{item.description}</p>
                      </div>
                      <div>
                        <div className="catalog-price font-mono-num">{formatRupiah(item.price)}</div>
                        <div className="catalog-actions">
                          <button
                            type="button"
                            className="btn-catalog-outline"
                            onClick={() => handleSelectDemo((item.demo_key as DemoKey) || "interactive")}
                          >
                            Demo AR
                          </button>
                          <button
                            type="button"
                            className="btn-catalog-primary"
                            onClick={() => openCheckout(item.title, item.price, item.demo_key)}
                          >
                            Pesan
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* 5. LIVE WEBAR SIMULATOR */}
        <section id="simulasi-ar" className="ab-sec ab-sec-subtle">
          <div className="ab-container">
            <div className="row align-items-center g-5">
              <div className="col-lg-5">
                <div className="small fw-bold text-primary text-uppercase mb-2">Live Preview WebAR</div>
                <h2 className="h3 fw-bold mb-2">Coba pengalaman tiap kartu 3D sebelum membeli.</h2>
                <p className="text-secondary small mb-4">
                  Pilih format dari katalog, isi ucapanmu, lalu aktifkan mode kamera AR untuk melihat objek 3D langsung di ruanganmu.
                </p>

                <div className="mb-3">
                  <label htmlFor="demoCategory" className="form-label fw-semibold small">Pilih Format Katalog</label>
                  <select
                    id="demoCategory"
                    className="form-select"
                    value={demoKey}
                    onChange={(e) => handleSelectDemo(e.target.value as DemoKey)}
                  >
                    {Object.values(AR_PRESETS).map((p) => (
                      <option key={p.key} value={p.key}>{p.title}</option>
                    ))}
                  </select>
                </div>

                <div className="mb-3">
                  <label htmlFor="demoRecipient" className="form-label fw-semibold small">Nama Penerima</label>
                  <input
                    id="demoRecipient"
                    type="text"
                    className="form-control"
                    maxLength={45}
                    value={demoRecipient}
                    onChange={(e) => setDemoRecipient(e.target.value)}
                  />
                </div>

                <div className="mb-4">
                  <label htmlFor="demoMessage" className="form-label fw-semibold small">Pesan / Ucapan Singkat</label>
                  <textarea
                    id="demoMessage"
                    className="form-control"
                    rows={2}
                    maxLength={140}
                    value={demoMessage}
                    onChange={(e) => setDemoMessage(e.target.value)}
                  />
                </div>

                <div className="d-flex flex-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-accent"
                    disabled={arRunning}
                    onClick={() => void arStageRef.current?.start()}
                  >
                    {arRunning ? "AR Aktif" : "Mulai Kamera AR"}
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-clean"
                    disabled={!arRunning}
                    onClick={() => arStageRef.current?.stop()}
                  >
                    Hentikan AR
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-clean"
                    onClick={() => {
                      const p = getPreset(demoKey);
                      openCheckout(p.title, p.price, p.key, demoRecipient, demoMessage);
                    }}
                  >
                    Pesan via Mayar
                  </button>
                </div>
              </div>

              <div className="col-lg-7">
                <ArCardStage
                  ref={arStageRef}
                  presetKey={demoKey}
                  recipient={demoRecipient}
                  message={demoMessage}
                  footerText="bingkay.ar/demo"
                  onSessionChange={setArRunning}
                />
              </div>
            </div>
          </div>
        </section>

        {/* 6. 3-COLUMN JOINED PRICING TABLE (Abadikan Style in Blue) */}
        <section id="harga" className="ab-sec">
          <div className="ab-container">
            <div className="ab-sec-head">
              <h2>Harga jelas, tanpa langganan.</h2>
              <p>Bayar sekali per kartu atau proyek. Tinggal pilih paket yang paling pas buat momen spesialmu.</p>
            </div>

            <div className="ab-pricing-table">
              {/* Tier 1 */}
              <div className="ab-plan-col">
                <div className="ab-plan-head">
                  <h3>Digital Gift</h3>
                </div>
                <p className="ab-plan-sub">Kado interaktif seru lewat link</p>
                <div className="ab-plan-old font-mono-num">Rp 38.000</div>
                <div className="ab-plan-price font-mono-num">Rp 19.000</div>
                <div className="ab-plan-term">sekali bayar · aktif 3 bulan</div>
                <Link to="/digital-gifts" className="ab-btn-dark w-100">
                  Pilih Digital Gift
                </Link>
                <ul className="ab-plan-list">
                  <li><span className="ab-plan-check">✓</span><span>8 format kado (Ujian Sayang, Buket, ScrapMemo, dll)</span></li>
                  <li><span className="ab-plan-check">✓</span><span>Bisa diedit kapan aja selama masa aktif</span></li>
                  <li><span className="ab-plan-check">✓</span><span>Pakai foto kenangan &amp; musik latar</span></li>
                  <li><span className="ab-plan-check">✓</span><span>Bayar otomatis via QRIS &amp; E-Wallet Mayar</span></li>
                </ul>
              </div>

              {/* Tier 2 (Featured Soft Blue) */}
              <div className="ab-plan-col is-featured">
                <div className="ab-plan-head">
                  <h3>Kartu AR 3D</h3>
                  <span className="ab-plan-badge">Terlaris</span>
                </div>
                <p className="ab-plan-sub">Objek 3D interaktif di kamera HP</p>
                <div className="ab-plan-old font-mono-num">Rp 58.000</div>
                <div className="ab-plan-price font-mono-num">Rp 38.000</div>
                <div className="ab-plan-term">sekali bayar · aktif 6 bulan</div>
                <button
                  type="button"
                  className="ab-btn-dark w-100"
                  onClick={() => openCheckout("Interactive Gift AR", 38000, "interactive")}
                >
                  Pilih Kartu AR 3D
                </button>
                <div className="ab-plan-bonus">
                  <strong>BONUS PAKET</strong>
                  Gratis akses Studio AR 3D + QR resolusi tinggi siap tempel di kado
                </div>
                <ul className="ab-plan-list">
                  <li><span className="ab-plan-check">✓</span><span>8 tema 3D (Kue tiup lilin, Toga, Vinyl, Amplop)</span></li>
                  <li><span className="ab-plan-check">✓</span><span>WebAR langsung di browser tanpa install</span></li>
                  <li><span className="ab-plan-check">✓</span><span>PIN rahasia, foto kenangan &amp; audio tema</span></li>
                  <li><span className="ab-plan-check">✓</span><span>Statistik jumlah dibuka di Panel Pelanggan</span></li>
                </ul>
              </div>

              {/* Tier 3 */}
              <div className="ab-plan-col">
                <div className="ab-plan-head">
                  <h3>Hampers &amp; Bisnis</h3>
                </div>
                <p className="ab-plan-sub">Untuk toko buket, parcel &amp; event</p>
                <div className="ab-plan-old font-mono-num">Rp 299.000</div>
                <div className="ab-plan-price font-mono-num">Rp 199.000</div>
                <div className="ab-plan-term">sekali bayar · aktif 1 tahun</div>
                <button
                  type="button"
                  className="ab-btn-dark w-100"
                  onClick={() => openCheckout("Paket Hampers & Bisnis AR", 199000, "festive")}
                >
                  Pilih Paket Bisnis
                </button>
                <div className="ab-plan-bonus">
                  <strong>BONUS PAKET</strong>
                  Custom branding toko + akses Video Reveal Date MP4 HD
                </div>
                <ul className="ab-plan-list">
                  <li><span className="ab-plan-check">✓</span><span>Semua fitur Kartu AR 3D &amp; Digital Gift</span></li>
                  <li><span className="ab-plan-check">✓</span><span>Footer logo toko di kartu 3D hampers</span></li>
                  <li><span className="ab-plan-check">✓</span><span>QR massal siap cetak untuk puluhan parcel</span></li>
                  <li><span className="ab-plan-check">✓</span><span>Dukungan prioritas via WhatsApp</span></li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 7. FAQ 2-COLUMN SPLIT */}
        <section id="faq" className="ab-sec ab-sec-subtle">
          <div className="ab-container">
            <div className="ab-faq-grid">
              <div>
                <h2 className="h3 fw-bold mb-2">Masih ada yang bikin ragu?</h2>
                <p className="text-secondary small mb-3">
                  Kami rangkum yang paling sering ditanyakan soal Kartu AR 3D, Digital Gift, dan Video Reveal Date.
                </p>
                <Link to="/studio" className="btn btn-outline-clean btn-sm">
                  Coba Langsung di Studio AR 3D
                </Link>
              </div>
              <div className="ab-faq-list">
                {FAQ_ITEMS.map((item, idx) => (
                  <details key={item.q} open={idx === 0}>
                    <summary>{item.q}</summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 8. CLOSING SOFT-BLUE CTA BANNER */}
        <section className="ab-sec">
          <div className="ab-container">
            <div className="ab-cta-banner">
              <div>
                <h2>Momen spesialmu, mulai dari sini.</h2>
                <p>
                  Pilih kartu AR 3D, kado digital interaktif, atau video Reveal Date — coba preview gratis dulu, bayarnya nanti saat siap dibagikan.
                </p>
                <div className="d-flex flex-wrap gap-2">
                  <Link to="/digital-gifts" className="ab-btn-dark px-4">
                    Coba Gratis Sekarang
                  </Link>
                  <a href="./reveal-date/" className="btn btn-outline-clean">
                    Buat Video Reveal Date
                  </a>
                </div>
              </div>
              <div className="bg-white border rounded-4 p-4">
                <div className="small fw-bold text-primary mb-2">SEMUA LAYANAN DALAM SATU PLATFORM</div>
                <div className="d-grid gap-2 small text-secondary">
                  <div>✓ 8 format Digital Gift interaktif + 8 produk AR 3D</div>
                  <div>✓ 25 tema Video Reveal Date adat &amp; modern (MP4 HD)</div>
                  <div>✓ Studio AR 3D dengan preview real-time &amp; QR instan</div>
                  <div>✓ Pembayaran otomatis QRIS, VA &amp; E-Wallet Mayar</div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 9. OBSIDIAN NAVY FOOTER */}
      <footer className="ab-footer">
        <div className="ab-container">
          <div className="ab-footer-top">
            <div>
              <div className="d-flex align-items-center gap-2 mb-2">
                <span className="ab-brand-mark" style={{ background: "#2563eb", color: "#fff" }}>B</span>
                <strong className="text-white fs-5">Bingkay AR</strong>
              </div>
              <p className="small text-secondary mb-0" style={{ maxWidth: 340 }}>
                Platform Kartu Ucapan Augmented Reality, Kado Digital Interaktif, dan Video Reveal Date terintegrasi Mayar.
              </p>
            </div>
            <div className="d-flex flex-wrap gap-2">
              <Link to="/digital-gifts" className="btn btn-light rounded-pill px-4 fw-semibold btn-sm">
                Coba Gratis →
              </Link>
              <Link to="/customer" className="btn btn-outline-light rounded-pill px-4 fw-semibold btn-sm">
                Panel Pelanggan
              </Link>
            </div>
          </div>

          <div className="ab-footer-grid">
            <div>
              <h4>Produk</h4>
              <ul>
                <li><Link to="/digital-gifts">Digital Gift Katalog</Link></li>
                <li><a href="#katalog">Kartu Ucapan AR 3D</a></li>
                <li><a href="./reveal-date/">Reveal Date Video</a></li>
                <li><Link to="/studio">Studio AR 3D</Link></li>
                <li><a href="./car-ar.html?brand=atto3">AR Mobil SLAM</a></li>
              </ul>
            </div>
            <div>
              <h4>Kartu AR Populer</h4>
              <ul>
                <li><a href="#simulasi-ar" onClick={() => handleSelectDemo("interactive")}>Interactive Gift AR</a></li>
                <li><a href="#simulasi-ar" onClick={() => handleSelectDemo("birthday")}>Narra Birthday AR</a></li>
                <li><a href="#simulasi-ar" onClick={() => handleSelectDemo("graduation")}>Narra Graduation AR</a></li>
                <li><a href="#simulasi-ar" onClick={() => handleSelectDemo("songs")}>Songs For You AR</a></li>
              </ul>
            </div>
            <div>
              <h4>Dashboard</h4>
              <ul>
                <li><Link to="/customer">Panel Pelanggan</Link></li>
                <li><Link to="/admin">Panel Admin Toko</Link></li>
                <li><a href="#harga">Daftar Harga</a></li>
                <li><a href="#faq">Tanya Jawab</a></li>
              </ul>
            </div>
            <div>
              <h4>Pembayaran</h4>
              <ul>
                <li><span>QRIS Mayar</span></li>
                <li><span>Virtual Account Bank</span></li>
                <li><span>OVO · DANA · ShopeePay</span></li>
              </ul>
            </div>
          </div>

          <div className="ab-footer-bottom">
            <span>© 2026 Bingkay AR · All rights reserved.</span>
            <span>Bahasa Indonesia</span>
          </div>
        </div>
      </footer>

      {/* CHECKOUT MAYAR MODAL */}
      {checkoutOpen && (
        <div
          className="modal d-block"
          style={{ background: "rgba(15, 23, 42, 0.58)", backdropFilter: "blur(4px)" }}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content border-0 shadow-lg rounded-4">
              <div className="modal-header border-bottom">
                <div>
                  <h3 className="h6 fw-bold mb-0">Checkout Mayar · {selectedProduct.title}</h3>
                  <div className="small text-secondary font-mono-num">
                    {formatRupiah(selectedProduct.price)}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-close"
                  aria-label="Tutup"
                  onClick={() => setCheckoutOpen(false)}
                />
              </div>

              {createdOrder ? (
                <div className="modal-body p-4">
                  <div className="badge rounded-pill text-bg-primary mb-2">Pesanan Berhasil Dibuat</div>
                  <h4 className="h5 fw-bold mb-1">{createdOrder.title}</h4>
                  <p className="small text-secondary mb-3">
                    Invoice <span className="font-mono-num">{createdOrder.invoice}</span> · Metode: {createdOrder.method}
                  </p>
                  <div className="mb-3">
                    <label className="form-label small fw-semibold mb-1">Tautan Kartu AR</label>
                    <input
                      type="text"
                      readOnly
                      className="form-control form-control-sm font-mono-num"
                      value={buildCardShareUrl(createdOrder.slug)}
                    />
                  </div>
                  <div className="d-flex gap-2">
                    <Link to={`/dashboard/checkout/${createdOrder.slug}`} className="btn btn-accent btn-sm flex-grow-1">
                      Lanjut Bayar Mayar →
                    </Link>
                    <Link to={`/c/${createdOrder.slug}`} className="btn btn-outline-clean btn-sm flex-grow-1">
                      Preview Kartu
                    </Link>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmitOrder}>
                  <div className="modal-body p-4 d-flex flex-column gap-3">
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">Nama Pembeli</label>
                        <input
                          type="text"
                          required
                          className="form-control form-control-sm"
                          value={buyerName}
                          onChange={(e) => setBuyerName(e.target.value)}
                          placeholder="Nama kamu"
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">WhatsApp</label>
                        <input
                          type="tel"
                          required
                          className="form-control form-control-sm"
                          value={buyerWhatsapp}
                          onChange={(e) => setBuyerWhatsapp(e.target.value)}
                          placeholder="0812..."
                        />
                      </div>
                    </div>
                    <div className="row g-2">
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">Email</label>
                        <input
                          type="email"
                          className="form-control form-control-sm"
                          value={buyerEmail}
                          onChange={(e) => setBuyerEmail(e.target.value)}
                          placeholder="email@contoh.com"
                        />
                      </div>
                      <div className="col-6">
                        <label className="form-label small fw-semibold mb-1">Nama Penerima</label>
                        <input
                          type="text"
                          required
                          className="form-control form-control-sm"
                          value={modalRecipient}
                          onChange={(e) => setModalRecipient(e.target.value)}
                        />
                      </div>
                    </div>
                    <div>
                      <label className="form-label small fw-semibold mb-1">Ucapan / Pesan</label>
                      <textarea
                        rows={3}
                        required
                        className="form-control form-control-sm"
                        value={modalMessage}
                        onChange={(e) => setModalMessage(e.target.value)}
                      />
                    </div>
                    <div>
                      <label className="form-label small fw-semibold mb-1">Metode Pembayaran Mayar</label>
                      <select
                        className="form-select form-select-sm"
                        value={paymentMethod}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                      >
                        <option value="QRIS Mayar">QRIS Mayar</option>
                        <option value="E-Wallet OVO / DANA">E-Wallet OVO / DANA</option>
                        <option value="Virtual Account BCA">Virtual Account BCA</option>
                      </select>
                    </div>
                    {orderError && <div className="alert alert-danger py-2 small mb-0">{orderError}</div>}
                  </div>
                  <div className="modal-footer border-top">
                    <button type="button" className="btn btn-outline-clean btn-sm" onClick={() => setCheckoutOpen(false)}>
                      Batal
                    </button>
                    <button type="submit" className="btn btn-accent btn-sm" disabled={submittingOrder}>
                      {submittingOrder ? "Memproses…" : `Bayar ${formatRupiah(selectedProduct.price)}`}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
