import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { SiteFooter } from './components/layout/SiteFooter';
import { SiteHeader } from './components/layout/SiteHeader';
import { AuthProvider } from './context/AuthContext';
import { StorefrontProvider, useStorefront } from './context/StorefrontContext';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { HomePage } from './pages/HomePage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { ShopPage } from './pages/ShopPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function StorefrontLayout() {
  return (
    <div className="min-h-screen flex flex-col bg-[var(--jj-bg)] text-[var(--jj-ink)]">
      <SiteHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  );
}

function LocaleRedirect({ targetLocale }: { targetLocale: 'ar' | 'en' }) {
  const { setLocale } = useStorefront();
  const location = useLocation();
  useEffect(() => {
    setLocale(targetLocale);
  }, [targetLocale, setLocale]);

  const stripped = location.pathname.replace(/^\/(ar|en)/, '') || '/';
  return <Navigate to={`${stripped}${location.search}`} replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StorefrontProvider>
          <ScrollToTop />
          <Routes>
            <Route element={<StorefrontLayout />}>
              <Route path="/" element={<HomePage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/shop/:slug" element={<ProductDetailPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
            </Route>

            <Route path="/admin" element={<AdminPage />} />
            <Route path="/admin/*" element={<AdminPage />} />

            {/* Optional locale-prefixed route support */}
            <Route path="/ar/*" element={<LocaleRedirect targetLocale="ar" />} />
            <Route path="/en/*" element={<LocaleRedirect targetLocale="en" />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </StorefrontProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
