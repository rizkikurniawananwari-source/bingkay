import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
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

export function LandingPage() {
  const [searchParams] = useSearchParams();
  const [catalog, setCatalog] = useState<CatalogItem[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // AR Simulator state
  const initialDemo = (searchParams.get("demo") as DemoKey) || "interactive";
  const [demoKey, setDemoKey] = useState<DemoKey>(
    initialDemo in AR_PRESETS ? initialDemo : "interactive"
  );
  const [demoRecipient, setDemoRecipient] = useState("Dinda");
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
  const [modalRecipient, setModalRecipient] = useState("Dinda");
  const [modalMessage, setModalMessage] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("QRIS Mayar");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<OrderItem | null>(null);

  useEffect(() => {
    document.body.className = "";
    api
      .getCatalog()
      .then((res) => setCatalog(res.items))
      .catch(() => {})
      .finally(() => setCatalogLoading(false));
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

  return (
    <>
      <header className="site-header sticky-top">
        <div className="container py-3">
          <div className="d-flex align-items-center justify-content-between gap-4">
            <a href="#top" className="brand-wordmark">Bingkay AR</a>

            <nav className="d-none d-lg-flex align-items-center gap-4" aria-label="Navigasi utama">
              <a href="#katalog" className="nav-link-clean">Katalog</a>
              <Link to="/digital-gifts" className="nav-link-clean">Digital Gift</Link>
              <Link to="/studio" className="nav-link-clean">Studio AR</Link>
              <a href="./reveal-date/" className="nav-link-clean">Reveal Date</a>
              <a href="#simulasi-ar" className="nav-link-clean">Coba Demo</a>
              <a href="#ar-mobil" className="nav-link-clean">AR Mobil</a>
              <Link to="/customer" className="nav-link-clean">Panel Pelanggan</Link>
              <Link to="/admin" className="nav-link-clean">Panel Admin</Link>
            </nav>

            <div className="d-flex align-items-center gap-2">
              <a href="#katalog" className="btn btn-accent d-none d-sm-inline-flex">Pilih Kartu Kado</a>
              <button
                type="button"
                className="btn btn-outline-clean d-lg-none px-3 py-2 menu-toggle"
                aria-expanded={mobileMenuOpen}
                aria-label="Buka menu navigasi"
                onClick={() => setMobileMenuOpen((v) => !v)}
              >
                <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <path d="M2.5 4.5h13M2.5 9h13M2.5 13.5h13" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
                </svg>
                <span>Menu</span>
              </button>
            </div>
          </div>

          {mobileMenuOpen && (
            <div className="d-lg-none mt-3 pt-3 border-top">
              <div className="d-flex flex-column gap-2">
                <a href="#katalog" className="nav-link-clean py-1" onClick={() => setMobileMenuOpen(false)}>Katalog</a>
                <Link to="/digital-gifts" className="nav-link-clean py-1" onClick={() => setMobileMenuOpen(false)}>Digital Gift</Link>
                <Link to="/studio" className="nav-link-clean py-1" onClick={() => setMobileMenuOpen(false)}>Studio AR</Link>
                <a href="./reveal-date/" className="nav-link-clean py-1" onClick={() => setMobileMenuOpen(false)}>Reveal Date</a>
                <a href="#simulasi-ar" className="nav-link-clean py-1" onClick={() => setMobileMenuOpen(false)}>Coba Demo</a>
                <a href="#ar-mobil" className="nav-link-clean py-1" onClick={() => setMobileMenuOpen(false)}>AR Mobil</a>
                <Link to="/customer" className="nav-link-clean py-1" onClick={() => setMobileMenuOpen(false)}>Panel Pelanggan</Link>
                <Link to="/admin" className="nav-link-clean py-1" onClick={() => setMobileMenuOpen(false)}>Panel Admin</Link>
                <a href="#katalog" className="btn btn-accent mt-2" onClick={() => setMobileMenuOpen(false)}>Pilih Kartu Kado</a>
              </div>
            </div>
          )}
        </div>
      </header>

      <main id="top">
        {/* HERO */}
        <section className="section-spaced pt-5 hero-section">
          <div className="container">
            <div className="row align-items-center g-4 g-lg-5">
              <div className="col-lg-6">
                <p className="hero-kicker text-uppercase mb-2">KARTU UCAPAN AR DINAMIS · SIAP SHARED HOSTING</p>
                <h1 className="font-display hero-title mb-3">
                  Kado terasa lebih hidup dengan kartu ucapan AR.
                </h1>
                <p className="text-secondary fs-5 hero-description mb-4">
                  Pilih desain dari katalog, isi ucapan personal, dan bagikan tautan kartu atau QR
                  ke penerima—langsung terbuka sebagai kartu 3D AR di browser HP.
                </p>
                <div className="d-flex flex-wrap gap-2 hero-actions mb-4">
                  <a href="#katalog" className="btn btn-accent btn-lg px-4">Pilih kartu</a>
                  <a href="#simulasi-ar" className="btn btn-outline-clean btn-lg px-4">Lihat demo AR</a>
                </div>
                <div className="hero-benefits">
                  <span>Tanpa install aplikasi</span>
                  <span>Checkout Mayar.id</span>
                  <span>Link AR per pesanan</span>
                  <span>Edit ucapan mandiri</span>
                </div>
              </div>
              <div className="col-lg-6">
                <div className="hero-media-box media-frame">
                  <img
                    src="./assets/images/hero_greeting_card_ar_1796746780630.jpg"
                    alt="Pratinjau kartu ucapan Augmented Reality Bingkay AR"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* KATALOG DINAMIS DARI DATABASE */}
        <section id="katalog" className="section-spaced">
          <div className="container">
            <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
              <div>
                <p className="meta-line mb-1">KATALOG KARTU UCAPAN AR</p>
                <h2 className="font-display section-title mb-0">Pilih Format Ucapan &amp; Kado</h2>
              </div>
              <div className="col-12 col-md-auto" style={{ minWidth: 240 }}>
                <input
                  type="search"
                  id="catalogSearchInput"
                  className="form-control w-100"
                  placeholder="Cari momen atau tema..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
              <div className="filter-bar" role="tablist" aria-label="Filter kategori kartu">
                {FILTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    className={`filter-btn ${activeFilter === opt.key ? "active" : ""}`}
                    onClick={() => setActiveFilter(opt.key)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              <span className="meta-line" id="catalogResultCount">
                {catalogLoading ? "Memuat katalog..." : `Menampilkan ${filteredCatalog.length} desain siap pakai`}
              </span>
            </div>

            {filteredCatalog.length === 0 && !catalogLoading ? (
              <div className="text-center py-5 border rounded bg-light">
                <p className="mb-2 fw-semibold">Desain tidak ditemukan</p>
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
                  <div className="catalog-item" key={item.id}>
                    <article className="catalog-card">
                      <div className={`catalog-visual ${item.image_url ? "catalog-visual--media" : ""}`}>
                        {item.image_url ? (
                          <img src={item.image_url} alt={item.title} />
                        ) : (
                          <div className="mini-pin-card">
                            <div className="font-mono-num small fw-bold" style={{ color: "var(--accent)" }}>
                              {item.title}
                            </div>
                            <div className="meta-line mt-1" style={{ fontSize: 11 }}>
                              {item.features}
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="catalog-body">
                        <div className="catalog-content">
                          <div className="catalog-kicker">{item.kicker}</div>
                          <h3 className="catalog-title">{item.title}</h3>
                          <p className="catalog-desc">{item.description}</p>
                          <div className="catalog-features">{item.features}</div>
                        </div>
                        <div className="catalog-footer">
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
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* LAYANAN DIGITAL GIFT KATALOG */}
        <section id="digital-gift" className="section-spaced section-subtle">
          <div className="container">
            <div className="row align-items-center g-4">
              <div className="col-lg-7">
                <p className="meta-line mb-2">KATALOG INTERAKTIF · 8 FORMAT DIGITAL GIFT</p>
                <h2 className="font-display section-title mb-3">Mau ngasih kado apa? Coba Katalog Digital Gift</h2>
                <p className="text-secondary mb-0">
                  Pilih dari 8 kado digital interaktif: Ujian Sayang, Interactive Gift, Buket Digital, ScrapMemo,
                  Couple Receipt, Memory Map, Our Wrapped, dan Songs For You. Bisa klik contoh live langsung
                  seperti penerima sebelum bikin!
                </p>
              </div>
              <div className="col-lg-5 d-flex flex-wrap gap-3 justify-content-lg-end">
                <Link className="btn btn-accent btn-lg px-4" to="/digital-gifts">Buka Katalog Digital Gift</Link>
                <Link className="btn btn-outline-clean btn-lg px-4" to="/digital-gifts?catalog=ujian-sayang">Coba Contoh Live</Link>
              </div>
            </div>
            <p className="meta-line mt-3 mb-0">Bayar sekali per gift · aktif 3 bulan · bisa diedit kapan aja selama aktif.</p>
          </div>
        </section>

        {/* LAYANAN REVEAL DATE (VIDEO SAVE THE DATE) */}
        <section id="reveal-date" className="section-spaced">
          <div className="container">
            <div className="row align-items-center g-4">
              <div className="col-lg-7">
                <p className="meta-line mb-2">LAYANAN BARU · VIDEO SAVE THE DATE</p>
                <h2 className="font-display section-title mb-3">Reveal Date — Video Save the Date 25 Tema</h2>
                <p className="text-secondary mb-0">
                  Buat video pengumuman tanggal spesial dengan 16 tema adat Nusantara dan 9 tema modern langsung
                  dari browser. Lengkap dengan foto pasangan, 7 musik latar, dan ekspor MP4 HD 1080×1920 untuk
                  Story, Reels, TikTok, dan Status WhatsApp.
                </p>
              </div>
              <div className="col-lg-5 d-flex flex-wrap gap-3 justify-content-lg-end">
                <a className="btn btn-accent btn-lg px-4" href="./reveal-date/">Lihat Layanan Reveal Date</a>
                <a className="btn btn-outline-clean btn-lg px-4" href="./reveal-date/buat/">Buka Studio Video</a>
              </div>
            </div>
            <p className="meta-line mt-3 mb-0">Berjalan 100% di browser HP atau laptop tanpa install aplikasi.</p>
          </div>
        </section>

        {/* AR MOBIL (BYD / WULING) */}
        <section id="ar-mobil" className="section-spaced section-subtle">
          <div className="container">
            <div className="row align-items-center g-4">
              <div className="col-lg-7">
                <p className="meta-line mb-2">UNDANGAN EVENT · WORLD TRACKING</p>
                <h2 className="font-display section-title mb-3">Bawa mobil 3D ke ruang Anda</h2>
                <p className="text-secondary mb-0">
                  Coba pengalaman SLAM AR seperti pada undangan BYD dan Wuling. Arahkan kamera ke lantai,
                  tempatkan mobil, lalu atur ukuran dan rotasinya.
                </p>
              </div>
              <div className="col-lg-5 d-flex flex-wrap gap-3 justify-content-lg-end">
                <a className="btn btn-accent btn-lg px-4" href="./car-ar.html?brand=atto3">Coba BYD ATTO 3</a>
                <a className="btn btn-outline-clean btn-lg px-4" href="./car-ar.html?brand=wuling">Coba Wuling Air EV</a>
              </div>
            </div>
            <p className="meta-line mt-3 mb-0">Perlu dibuka di ponsel melalui HTTPS dengan izin kamera.</p>
          </div>
        </section>

        {/* SIMULASI AR KARTU UCAPAN */}
        <section id="simulasi-ar" className="section-spaced">
          <div className="container">
            <div className="row align-items-center g-5">
              <div className="col-lg-5">
                <p className="meta-line mb-2">Live Preview Katalog</p>
                <h2 className="font-display section-title mb-3">
                  Coba Pengalaman Tiap Format Kartu Sebelum Membeli
                </h2>
                <p className="text-secondary mb-4">
                  Pilih format dari katalog, isi pesan Anda, lalu aktifkan mode AR untuk melihat kartu 3D
                  di kamera HP Anda.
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
                    {arRunning ? "AR Aktif" : "Mulai AR"}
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
                    Buat Format Ini via Mayar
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
      </main>

      <footer className="border-top py-4 bg-white">
        <div className="container d-flex flex-wrap justify-content-between align-items-center gap-2">
          <span className="font-display fw-bold">Bingkay AR</span>
          <div className="d-flex flex-wrap gap-3 small">
            <a href="#katalog" className="nav-link-clean">Katalog</a>
            <a href="#simulasi-ar" className="nav-link-clean">Demo</a>
            <Link to="/customer" className="nav-link-clean">Panel Pelanggan</Link>
            <Link to="/admin" className="nav-link-clean">Panel Admin</Link>
          </div>
        </div>
      </footer>

      {/* MODAL CHECKOUT MAYAR (TERHUBUNG KE API DATABASE) */}
      {checkoutOpen && (
        <div className="modal d-block" style={{ background: "rgba(15,23,42,.55)" }} role="dialog" aria-modal="true">
          <div className="modal-dialog modal-dialog-centered modal-dialog-scrollable modal-lg">
            <div className="modal-content border-0 shadow">
              <div className="modal-header border-bottom">
                <h2 className="h5 fw-bold mb-0">Buat Kartu &amp; Bayar via Mayar</h2>
                <button type="button" className="btn-close" onClick={() => setCheckoutOpen(false)} aria-label="Tutup" />
              </div>
              <div className="modal-body p-4">
                {!createdOrder ? (
                  <form onSubmit={handleSubmitOrder}>
                    {orderError && <div className="alert alert-danger py-2 small">{orderError}</div>}
                    <div className="row g-3">
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">Nama Anda</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          value={buyerName}
                          onChange={(e) => setBuyerName(e.target.value)}
                          placeholder="Contoh: Rania Putri"
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">WhatsApp</label>
                        <input
                          type="tel"
                          className="form-control"
                          required
                          value={buyerWhatsapp}
                          onChange={(e) => setBuyerWhatsapp(e.target.value)}
                          placeholder="0812-xxxx-xxxx"
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">Email</label>
                        <input
                          type="email"
                          className="form-control"
                          value={buyerEmail}
                          onChange={(e) => setBuyerEmail(e.target.value)}
                          placeholder="email@contoh.com"
                        />
                      </div>
                      <div className="col-md-6">
                        <label className="form-label small fw-semibold">Nama Penerima</label>
                        <input
                          type="text"
                          className="form-control"
                          required
                          value={modalRecipient}
                          onChange={(e) => setModalRecipient(e.target.value)}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-semibold">Isi Ucapan</label>
                        <textarea
                          className="form-control"
                          rows={2}
                          required
                          value={modalMessage}
                          onChange={(e) => setModalMessage(e.target.value)}
                        />
                      </div>
                      <div className="col-12">
                        <label className="form-label small fw-semibold">Metode Pembayaran Mayar</label>
                        <select
                          className="form-select"
                          value={paymentMethod}
                          onChange={(e) => setPaymentMethod(e.target.value)}
                        >
                          <option value="QRIS Mayar">QRIS Mayar</option>
                          <option value="Virtual Account BCA/BRI/Mandiri">Virtual Account</option>
                          <option value="E-Wallet (OVO/DANA/ShopeePay)">E-Wallet</option>
                        </select>
                      </div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-4 pt-3 border-top">
                      <div>
                        <div className="meta-line">Total Tagihan</div>
                        <div className="font-mono-num fs-4 fw-bold">{formatRupiah(selectedProduct.price)}</div>
                      </div>
                      <button type="submit" className="btn btn-accent px-4" disabled={submittingOrder}>
                        {submittingOrder ? "Menyimpan..." : "Buat Invoice Mayar"}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="p-3 border rounded bg-light">
                    <div className="d-flex justify-content-between align-items-start flex-wrap gap-2 mb-3">
                      <div>
                        <div className="meta-line">Invoice Tersimpan di Database</div>
                        <div className="font-mono-num fw-bold fs-5">{createdOrder.invoice}</div>
                      </div>
                      <span className="badge text-bg-warning">Menunggu Pembayaran</span>
                    </div>
                    <p className="small text-secondary mb-3">
                      Kartu <strong>{createdOrder.title}</strong> untuk <strong>{createdOrder.recipient}</strong> sudah
                      dibuat dengan tautan dinamis:
                      <br />
                      <code className="user-select-all">{buildCardShareUrl(createdOrder.slug)}</code>
                    </p>
                    <div className="d-flex flex-wrap gap-2">
                      <Link to={`/c/${createdOrder.slug}`} className="btn btn-accent btn-sm px-3 py-2">
                        Buka Kartu AR
                      </Link>
                      <Link to="/customer" className="btn btn-outline-clean btn-sm px-3 py-2">
                        Panel Pelanggan
                      </Link>
                      <Link to="/admin" className="btn btn-outline-clean btn-sm px-3 py-2">
                        Aktifkan di Admin
                      </Link>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
