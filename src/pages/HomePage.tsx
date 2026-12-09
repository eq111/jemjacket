import React from 'react';
import { ArrowLeft, ArrowRight, Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/products/ProductCard';
import { SeoHead } from '../components/seo/SeoHead';
import { ResilientImage } from '../components/ui/ResilientImage';
import { useStorefront } from '../context/StorefrontContext';
import { buildGeneralWhatsappUrl } from '../lib/whatsapp';

export function HomePage() {
  const { locale, t, settings, homepageSections, categories, featuredProducts, loading, error, reloadBootstrap } =
    useStorefront();

  const sectionByKey = (key: string) =>
    homepageSections.find((s) => s.sectionKey === key);

  const hero = sectionByKey('hero');
  const brandIntro = sectionByKey('brand_intro');
  const editorialBanner = sectionByKey('editorial_banner');
  const contactCta = sectionByKey('contact_cta');

  const brandName = locale === 'ar'
    ? settings?.brandNameAr || 'جيم جاكيت'
    : settings?.brandNameEn || 'Jemjacket';

  const whatsappHref = buildGeneralWhatsappUrl(
    settings?.whatsappNumber || '962790000000',
    locale
  );

  const ArrowIcon = locale === 'ar' ? ArrowLeft : ArrowRight;

  if (error) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-24 text-center space-y-4">
        <p className="text-lg font-medium text-[var(--jj-ink)]">{t.shop.errorTitle}</p>
        <p className="text-sm text-[var(--jj-ink-soft)]">{error}</p>
        <button
          type="button"
          onClick={reloadBootstrap}
          className="px-5 py-2.5 text-sm font-medium bg-[var(--jj-ink)] text-white cursor-pointer"
        >
          {t.shop.retry}
        </button>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${brandName} | ${locale === 'ar' ? 'جاكيتات معاصرة — عمّان، الأردن' : 'Contemporary Outerwear Atelier — Amman, Jordan'}`}
        description={
          locale === 'ar'
            ? hero?.subheadlineAr || 'اكتشف تشكيلة جيم جاكيت في الأردن.'
            : hero?.subheadlineEn || 'Explore curated leather, varsity, bomber, and denim jackets from Jemjacket in Jordan.'
        }
        canonicalPath="/"
        imageUrl={hero?.imageUrl}
      />

      {/* 1. Editorial Hero Showcase */}
      {(!hero || hero.isEnabled) && (
        <section className="border-b border-[var(--jj-border)] bg-[var(--jj-surface)]">
          <div className="max-w-[1320px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch">
            <div className="lg:col-span-5 px-4 sm:px-8 lg:px-12 py-12 lg:py-20 flex flex-col justify-center gap-6">
              <p className="text-xs font-medium tracking-wider text-[var(--jj-ink-soft)]">
                {locale === 'ar' ? settings?.locationAr || 'عمّان، الأردن' : settings?.locationEn || 'Amman, Jordan'}
              </p>

              <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-[1.15] text-[var(--jj-ink)]">
                {loading ? (
                  <span className="inline-block h-10 w-4/5 bg-[var(--jj-surface-muted)] animate-pulse" />
                ) : locale === 'ar' ? (
                  hero?.headlineAr
                ) : (
                  hero?.headlineEn
                )}
              </h1>

              <p className="text-base text-[var(--jj-ink-soft)] leading-relaxed max-w-xl">
                {locale === 'ar' ? hero?.subheadlineAr : hero?.subheadlineEn}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] transition-colors whitespace-nowrap"
                >
                  <span>
                    {(locale === 'ar' ? hero?.ctaLabelAr : hero?.ctaLabelEn) || t.nav.shop}
                  </span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>

                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-[var(--jj-ink)] text-[var(--jj-ink)] hover:bg-[var(--jj-ink)] hover:text-white transition-colors whitespace-nowrap"
                >
                  <span>
                    {(locale === 'ar' ? hero?.secondaryCtaLabelAr : hero?.secondaryCtaLabelEn) || t.nav.contact}
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[420px] lg:min-h-[560px]">
              <ResilientImage
                src={hero?.imageUrl}
                alt={(locale === 'ar' ? hero?.headlineAr : hero?.headlineEn) || brandName}
                aspectClassName="w-full h-full"
                className="w-full h-full object-cover"
                priority
              />
            </div>
          </div>
        </section>
      )}

      {/* 2. Featured Collections */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 sm:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--jj-ink)]">
              {t.home.collectionsTitle}
            </h2>
            <p className="text-sm text-[var(--jj-ink-soft)]">
              {t.home.collectionsSubtitle}
            </p>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--jj-ink)] hover:text-[var(--jj-accent)] transition-colors whitespace-nowrap"
          >
            <span>{t.home.viewAll}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 sm:gap-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-[var(--jj-surface)] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 sm:gap-6">
            {categories.map((cat) => {
              const title = locale === 'ar' ? cat.nameAr : cat.nameEn;
              return (
                <Link
                  key={cat.id}
                  to={`/shop?category=${encodeURIComponent(cat.slug)}`}
                  className="group relative block overflow-hidden bg-[var(--jj-surface)] border border-[var(--jj-border)] aspect-[3/4]"
                >
                  <ResilientImage
                    src={cat.imageUrl}
                    alt={title}
                    aspectClassName="w-full h-full"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 pt-12">
                    <h3 className="text-sm sm:text-base font-semibold text-white">
                      {title}
                    </h3>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. Featured Jackets Grid */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-8 pb-16 sm:pb-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pt-8 border-t border-[var(--jj-border)]">
          <div className="space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-bold text-[var(--jj-ink)]">
              {t.home.featuredTitle}
            </h2>
            <p className="text-sm text-[var(--jj-ink-soft)]">
              {t.home.featuredSubtitle}
            </p>
          </div>
          <Link
            to="/shop?featured=true"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--jj-ink)] hover:text-[var(--jj-accent)] transition-colors whitespace-nowrap"
          >
            <span>{t.home.viewAll}</span>
            <ArrowIcon className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="aspect-[3/4] bg-[var(--jj-surface)] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 4. Brand Introduction + Promotional Editorial Banner */}
      {((!brandIntro || brandIntro.isEnabled) || (!editorialBanner || editorialBanner.isEnabled)) && (
        <section className="border-y border-[var(--jj-border)] bg-[var(--jj-surface)]">
          <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-16 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <h2 className="text-2xl sm:text-3xl font-bold text-[var(--jj-ink)] leading-snug">
                {locale === 'ar' ? brandIntro?.headlineAr : brandIntro?.headlineEn}
              </h2>
              <p className="text-base text-[var(--jj-ink-soft)] leading-relaxed">
                {locale === 'ar' ? brandIntro?.subheadlineAr : brandIntro?.subheadlineEn}
              </p>
              {editorialBanner?.isEnabled && (
                <p className="text-sm text-[var(--jj-ink-soft)] leading-relaxed pt-3 border-t border-[var(--jj-border)]">
                  {locale === 'ar' ? editorialBanner.subheadlineAr : editorialBanner.subheadlineEn}
                </p>
              )}
              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] transition-colors"
                >
                  <span>
                    {(locale === 'ar' ? brandIntro?.ctaLabelAr : brandIntro?.ctaLabelEn) || t.nav.about}
                  </span>
                  <ArrowIcon className="w-4 h-4" />
                </Link>
                <Link
                  to="/shop"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--jj-ink)] underline underline-offset-4 hover:text-[var(--jj-accent)]"
                >
                  <span>
                    {(locale === 'ar' ? editorialBanner?.ctaLabelAr : editorialBanner?.ctaLabelEn) || t.home.viewAll}
                  </span>
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7 aspect-[16/9] overflow-hidden border border-[var(--jj-border)]">
              <ResilientImage
                src={editorialBanner?.imageUrl || brandIntro?.imageUrl}
                alt={(locale === 'ar' ? editorialBanner?.headlineAr : editorialBanner?.headlineEn) || brandName}
                aspectClassName="w-full h-full"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </section>
      )}

      {/* 5. Direct Contact CTA */}
      {(!contactCta || contactCta.isEnabled) && (
        <section className="max-w-[1320px] mx-auto px-4 sm:px-8 pt-16 sm:pt-20">
          <div className="border border-[var(--jj-border)] p-8 sm:p-12 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-2.5 max-w-2xl">
              <h2 className="text-2xl font-bold text-[var(--jj-ink)]">
                {locale === 'ar' ? contactCta?.headlineAr : contactCta?.headlineEn}
              </h2>
              <p className="text-sm sm:text-base text-[var(--jj-ink-soft)] leading-relaxed">
                {locale === 'ar' ? contactCta?.subheadlineAr : contactCta?.subheadlineEn}
              </p>
              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-[var(--jj-ink-soft)]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  {locale === 'ar' ? settings?.locationAr : settings?.locationEn}
                </span>
                {settings?.businessEmail && (
                  <a href={`mailto:${settings.businessEmail}`} className="inline-flex items-center gap-1.5 hover:text-[var(--jj-ink)]">
                    <Mail className="w-3.5 h-3.5" />
                    <span dir="ltr">{settings.businessEmail}</span>
                  </a>
                )}
                {settings?.instagramUrl && (
                  <a
                    href={settings.instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[var(--jj-ink)]"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    <span>Instagram</span>
                  </a>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[var(--jj-accent)] text-white hover:bg-[var(--jj-accent-hover)] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {(locale === 'ar' ? contactCta?.ctaLabelAr : contactCta?.ctaLabelEn) || t.contact.whatsappAction}
                </span>
              </a>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium border border-[var(--jj-border)] text-[var(--jj-ink)] hover:border-[var(--jj-ink)] transition-colors whitespace-nowrap"
              >
                <span>
                  {(locale === 'ar' ? contactCta?.secondaryCtaLabelAr : contactCta?.secondaryCtaLabelEn) || t.nav.contact}
                </span>
              </Link>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
