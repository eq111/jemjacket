import React, { useState } from 'react';
import { Globe, Menu, MessageCircle, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useStorefront } from '../../context/StorefrontContext';
import { buildGeneralWhatsappUrl } from '../../lib/whatsapp';

export function SiteHeader() {
  const { locale, toggleLocale, t, settings } = useStorefront();
  const [mobileOpen, setMobileOpen] = useState(false);

  const brandName = locale === 'ar'
    ? settings?.brandNameAr || 'جيم جاكيت'
    : settings?.brandNameEn || 'Jemjacket';

  const whatsappHref = buildGeneralWhatsappUrl(
    settings?.whatsappNumber || '962790000000',
    locale
  );

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/shop', label: t.nav.shop, end: false },
    { to: '/about', label: t.nav.about, end: true },
    { to: '/contact', label: t.nav.contact, end: true },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[var(--jj-bg)]/95 backdrop-blur-sm border-b border-[var(--jj-border)]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={() => setMobileOpen(false)}
          className="text-xl font-semibold tracking-tight text-[var(--jj-ink)] whitespace-nowrap shrink-0 flex items-center gap-2.5"
        >
          {settings?.logoUrl ? (
            <img
              src={settings.logoUrl}
              alt={brandName}
              referrerPolicy="no-referrer"
              className="h-7 w-auto object-contain"
            />
          ) : (
            <span className="font-display tracking-tight">{brandName}</span>
          )}
        </Link>

        {/* Zone 2: Clean Single-Line Navigation */}
        <nav className="hidden md:flex items-center gap-8" aria-label="Main Navigation">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-150 ${
                  isActive
                    ? 'text-[var(--jj-ink)] border-[var(--jj-ink)]'
                    : 'text-[var(--jj-ink-soft)] border-transparent hover:text-[var(--jj-ink)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Zone 3: Language Switcher + WhatsApp CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={toggleLocale}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[var(--jj-ink)] border border-[var(--jj-border)] hover:border-[var(--jj-ink)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label={t.nav.langSwitch}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>{t.nav.langSwitch}</span>
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] transition-colors whitespace-nowrap shrink-0"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span>{t.nav.whatsapp}</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 text-[var(--jj-ink)] border border-[var(--jj-border)] cursor-pointer"
            aria-label={mobileOpen ? t.nav.menuClose : t.nav.menuOpen}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[var(--jj-border)] bg-[var(--jj-bg)] px-4 py-5 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `block px-3 py-3 text-base font-medium transition-colors ${
                  isActive
                    ? 'bg-[var(--jj-surface)] text-[var(--jj-ink)]'
                    : 'text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <div className="pt-3 border-t border-[var(--jj-border)]">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileOpen(false)}
              className="flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-medium bg-[var(--jj-ink)] text-white"
            >
              <MessageCircle className="w-4 h-4" />
              <span>{t.nav.whatsapp}</span>
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
