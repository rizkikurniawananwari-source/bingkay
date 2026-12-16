import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { LandingPage } from "./pages/LandingPage";
import { ArStudioPage } from "./pages/ArStudioPage";
import { CardViewerPage } from "./pages/CardViewerPage";
import { CustomerDashboardPage } from "./pages/CustomerDashboardPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { DigitalGiftsCatalogPage } from "./pages/DigitalGiftsCatalogPage";
import { AuthPage } from "./pages/AuthPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { ShareProjectPage } from "./pages/ShareProjectPage";
import { DigitalGiftStudioPage } from "./pages/DigitalGiftStudioPage";

export function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Area Publik */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/katalog" element={<DigitalGiftsCatalogPage />} />
        <Route path="/c/:slug" element={<CardViewerPage />} />

        {/* Area Autentikasi */}
        <Route path="/masuk" element={<AuthPage mode="login" />} />
        <Route path="/daftar" element={<AuthPage mode="register" />} />
        <Route path="/admin/masuk" element={<AuthPage mode="admin-login" />} />

        {/* Area Dashboard Customer Terpadu */}
        <Route path="/dashboard" element={<CustomerDashboardPage initialTab="orders" />} />
        <Route path="/dashboard/proyek" element={<CustomerDashboardPage initialTab="orders" />} />
        <Route path="/dashboard/katalog" element={<DigitalGiftsCatalogPage />} />
        <Route path="/dashboard/buat/ar/:preset" element={<ArStudioPage />} />
        <Route path="/dashboard/buat/ar" element={<ArStudioPage />} />
        <Route path="/dashboard/buat/gift/:slug" element={<DigitalGiftStudioPage />} />
        <Route path="/dashboard/buat/gift" element={<DigitalGiftStudioPage />} />
        <Route path="/dashboard/checkout/:slug" element={<CheckoutPage />} />
        <Route path="/dashboard/proyek/:slug/bagikan" element={<ShareProjectPage />} />
        <Route path="/dashboard/pembayaran" element={<CustomerDashboardPage initialTab="billing" />} />
        <Route path="/dashboard/akun" element={<CustomerDashboardPage initialTab="account" />} />

        {/* Area Dashboard Admin */}
        <Route path="/admin" element={<AdminDashboardPage initialTab="overview" />} />
        <Route path="/admin/pesanan" element={<AdminDashboardPage initialTab="overview" />} />
        <Route path="/admin/katalog" element={<AdminDashboardPage initialTab="catalog" />} />
        <Route path="/admin/pelanggan" element={<AdminDashboardPage initialTab="customers" />} />
        <Route path="/admin/pengaturan" element={<AdminDashboardPage initialTab="mayar-settings" />} />

        {/* Alias kompatibilitas rute lama */}
        <Route path="/studio" element={<ArStudioPage />} />
        <Route path="/customer" element={<CustomerDashboardPage initialTab="orders" />} />
        <Route path="/digital-gifts" element={<DigitalGiftsCatalogPage />} />
        <Route path="/digital-gifts/katalog" element={<DigitalGiftsCatalogPage />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
