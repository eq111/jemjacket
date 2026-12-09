import React from 'react';
import { Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStorefront } from '../../context/StorefrontContext';
import { buildGeneralWhatsappUrl } from '../../lib/whatsapp';

export function SiteFooter() {
  const { locale, t, settings } = useStorefront();

  const brandName = locale === 'ar'
    ? settings?.brandNameAr || 'جيم جاكيت'
    : settings?.brandNameEn || 'Jemjacket';

  const location = locale === 'ar'
    ? settings?.locationAr || 'عمّان، الأردن'
    : settings?.locationEn || 'Amman, Jordan';

  const whatsappHref = buildGeneralWhatsappUrl(
    settings?.whatsappNumber || '962790000000',
    locale
  );

  return (
    <footer className="bg-[var(--jj-surface)] border-t border-[var(--jj-border)] mt-20">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-14 grid grid-cols-1 md:grid-cols-12 gap-10">
        <div className="md:col-span-5 space-y-3">
          <Link to="/" className="text-xl font-semibold tracking-tight text-[var(--jj-ink)] font-display inline-block">
            {brandName}
          </Link>
          <p className="text-sm text-[var(--jj-ink-soft)] max-w-sm leading-relaxed">
            {t.footer.tagline}
          </p>
          <div className="flex items-center gap-2 text-xs text-[var(--jj-ink-soft)] pt-1">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{location}</span>
          </div>
        </div>

        <div className="md:col-span-3 space-y-3">
          <h3 className="text-xs font-semibold tracking-wider text-[var(--jj-ink)]">
            {t.footer.navigation}
          </h3>
          <ul className="space-y-2.5 text-sm text-[var(--jj-ink-soft)]">
            <li>
              <Link to="/" className="hover:text-[var(--jj-ink)] transition-colors">
                {t.nav.home}
              </Link>
            </li>
            <li>
              <Link to="/shop" className="hover:text-[var(--jj-ink)] transition-colors">
                {t.nav.shop}
              </Link>
            </li>
            <li>
              <Link to="/about" className="hover:text-[var(--jj-ink)] transition-colors">
                {t.nav.about}
              </Link>
            </li>
            <li>
              <Link to="/contact" className="hover:text-[var(--jj-ink)] transition-colors">
                {t.nav.contact}
              </Link>
            </li>
          </ul>
        </div>

        <div className="md:col-span-4 space-y-3">
          <h3 className="text-xs font-semibold tracking-wider text-[var(--jj-ink)]">
            {t.footer.connect}
          </h3>
          <div className="space-y-2.5 text-sm text-[var(--jj-ink-soft)]">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-[var(--jj-ink)] transition-colors"
            >
              <MessageCircle className="w-4 h-4 shrink-0" />
              <span>{t.contact.whatsappAction}</span>
            </a>
            {settings?.instagramUrl && (
              <a
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 hover:text-[var(--jj-ink)] transition-colors"
              >
                <Instagram className="w-4 h-4 shrink-0" />
                <span>@jemjacket.jo</span>
              </a>
            )}
            {settings?.businessEmail && (
              <a
                href={`mailto:${settings.businessEmail}`}
                className="flex items-center gap-2 hover:text-[var(--jj-ink)] transition-colors"
              >
                <Mail className="w-4 h-4 shrink-0" />
                <span dir="ltr">{settings.businessEmail}</span>
              </a>
            )}
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--jj-border)]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--jj-ink-soft)]">
          <p>
            © {new Date().getFullYear()} {brandName}. {t.footer.rights}
          </p>
          <Link
            to="/admin"
            className="hover:text-[var(--jj-ink)] transition-colors"
          >
            {t.nav.admin}
          </Link>
        </div>
      </div>
    </footer>
  );
}
