import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { LandingPage } from "./pages/LandingPage";
import { ArStudioPage } from "./pages/ArStudioPage";
import { CardViewerPage } from "./pages/CardViewerPage";
import { CustomerDashboardPage } from "./pages/CustomerDashboardPage";
import { AdminDashboardPage } from "./pages/AdminDashboardPage";
import { DigitalGiftsCatalogPage } from "./pages/DigitalGiftsCatalogPage";

export function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/studio" element={<ArStudioPage />} />
        <Route path="/digital-gifts" element={<DigitalGiftsCatalogPage />} />
        <Route path="/digital-gifts/katalog" element={<DigitalGiftsCatalogPage />} />
        <Route path="/c/:slug" element={<CardViewerPage />} />
        <Route path="/customer" element={<CustomerDashboardPage />} />
        <Route path="/admin" element={<AdminDashboardPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}

export default App;
