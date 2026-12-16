import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { loginWithCredentials, registerCustomer } from "../lib/auth";

interface AuthPageProps {
  mode: "login" | "register" | "admin-login";
}

export function AuthPage({ mode }: AuthPageProps) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo =
    searchParams.get("redirect") || (mode === "admin-login" ? "/admin" : "/dashboard");

  const [name, setName] = useState("");
  const [email, setEmail] = useState(
    mode === "admin-login" ? "admin@bingkay.ar" : mode === "login" ? "rania@bingkay.ar" : ""
  );
  const [whatsapp, setWhatsapp] = useState("");
  const [password, setPassword] = useState(
    mode === "admin-login" ? "admin123" : mode === "login" ? "password123" : ""
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.body.className = "";
    document.title =
      mode === "admin-login"
        ? "Masuk Admin | Bingkay AR"
        : mode === "register"
          ? "Daftar Akun | Bingkay AR"
          : "Masuk | Bingkay AR";
  }, [mode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (mode === "register") {
      const res = registerCustomer({ name, email, whatsapp, password });
      if (!res.ok) {
        setError(res.error);
        return;
      }
      navigate(redirectTo, { replace: true });
      return;
    }

    const res = loginWithCredentials(
      email,
      password,
      mode === "admin-login" ? "admin" : undefined
    );
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate(res.user.role === "admin" && mode === "admin-login" ? "/admin" : redirectTo, {
      replace: true,
    });
  };

  return (
    <div
      className="min-vh-100 d-flex flex-column"
      style={{ background: "#fbfcff", color: "#0f172a" }}
    >
      <header className="site-header sticky-top">
        <div className="container py-2 d-flex justify-content-between align-items-center">
          <Link to="/" className="brand-wordmark d-inline-flex align-items-center gap-2">
            <span
              className="d-inline-flex align-items-center justify-content-center fw-bold text-white"
              style={{ width: 28, height: 28, borderRadius: 9, background: "#2563eb", fontSize: 14 }}
            >
              B
            </span>
            <span>Bingkay AR</span>
          </Link>
          <div className="d-flex gap-2">
            <Link to="/katalog" className="btn btn-outline-clean btn-sm">
              Lihat Katalog
            </Link>
            <Link to="/" className="btn btn-outline-clean btn-sm">
              Beranda
            </Link>
          </div>
        </div>
      </header>

      <main className="container flex-grow-1 d-flex align-items-center justify-content-center py-5">
        <div className="w-100" style={{ maxWidth: 420 }}>
          <div className="bg-white border rounded-4 p-4 p-md-5" style={{ borderColor: "#e2e8f0" }}>
            <div className="mb-4">
              <span
                className="badge rounded-pill mb-2"
                style={{ background: "#eff6ff", color: "#2563eb", fontWeight: 600 }}
              >
                {mode === "admin-login"
                  ? "Portal Admin Toko"
                  : mode === "register"
                    ? "Akun Customer Bingkay AR"
                    : "Masuk ke Dashboard"}
              </span>
              <h1 className="h4 fw-bold mb-1">
                {mode === "admin-login"
                  ? "Masuk Panel Admin"
                  : mode === "register"
                    ? "Buat akun gratis"
                    : "Selamat datang kembali"}
              </h1>
              <p className="small text-secondary mb-0">
                {mode === "admin-login"
                  ? "Kelola pesanan Mayar, katalog AR 3D, dan data pelanggan."
                  : mode === "register"
                    ? "Draft yang sempat kamu buat di browser otomatis tersimpan ke akunmu."
                    : "Lanjutkan mengedit kartu AR, Digital Gift, atau pantau pesananmu."}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
              {mode === "register" && (
                <div>
                  <label className="form-label small fw-semibold mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    className="form-control"
                    placeholder="Contoh: Rania Putri"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label className="form-label small fw-semibold mb-1">
                  {mode === "register" ? "Email" : "Email atau No. WhatsApp"}
                </label>
                <input
                  type={mode === "register" ? "email" : "text"}
                  required
                  className="form-control"
                  placeholder="nama@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              {mode === "register" && (
                <div>
                  <label className="form-label small fw-semibold mb-1">Nomor WhatsApp</label>
                  <input
                    type="tel"
                    className="form-control font-mono-num"
                    placeholder="0812-3456-7890"
                    value={whatsapp}
                    onChange={(e) => setWhatsapp(e.target.value)}
                  />
                </div>
              )}

              <div>
                <label className="form-label small fw-semibold mb-1">Password</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  className="form-control"
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>

              {error && <div className="alert alert-danger py-2 small mb-0">{error}</div>}

              <button type="submit" className="btn btn-accent w-100 mt-1">
                {mode === "admin-login"
                  ? "Masuk sebagai Admin"
                  : mode === "register"
                    ? "Daftar & Lanjutkan"
                    : "Masuk Sekarang"}
              </button>
            </form>

            {mode === "login" && (
              <div className="mt-3 p-2 rounded-3 small text-secondary" style={{ background: "#f5f8fc" }}>
                Demo customer: <span className="font-mono-num">rania@bingkay.ar</span> /{" "}
                <span className="font-mono-num">password123</span>
              </div>
            )}

            {mode === "admin-login" && (
              <div className="mt-3 p-2 rounded-3 small text-secondary" style={{ background: "#f5f8fc" }}>
                Demo admin: <span className="font-mono-num">admin@bingkay.ar</span> /{" "}
                <span className="font-mono-num">admin123</span>
              </div>
            )}

            <div className="mt-4 pt-3 border-top text-center small text-secondary">
              {mode === "register" ? (
                <>
                  Sudah punya akun?{" "}
                  <Link
                    to={`/masuk${searchParams.get("redirect") ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
                    className="fw-semibold text-primary text-decoration-none"
                  >
                    Masuk di sini
                  </Link>
                </>
              ) : mode === "login" ? (
                <>
                  Belum punya akun?{" "}
                  <Link
                    to={`/daftar${searchParams.get("redirect") ? `?redirect=${encodeURIComponent(redirectTo)}` : ""}`}
                    className="fw-semibold text-primary text-decoration-none"
                  >
                    Daftar gratis
                  </Link>
                  <div className="mt-2">
                    <Link to="/admin/masuk" className="text-muted text-decoration-none" style={{ fontSize: 12 }}>
                      Masuk sebagai Admin Toko →
                    </Link>
                  </div>
                </>
              ) : (
                <Link to="/masuk" className="fw-semibold text-primary text-decoration-none">
                  ← Kembali ke Login Customer
                </Link>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
