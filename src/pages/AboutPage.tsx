import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SeoHead } from '../components/seo/SeoHead';
import { ResilientImage } from '../components/ui/ResilientImage';
import { useStorefront } from '../context/StorefrontContext';

export function AboutPage() {
  const { locale, t, settings, homepageSections } = useStorefront();

  const brandName = locale === 'ar'
    ? settings?.brandNameAr || 'جيم جاكيت'
    : settings?.brandNameEn || 'Jemjacket';

  const atelierImage =
    homepageSections.find((s) => s.sectionKey === 'editorial_banner')?.imageUrl ||
    homepageSections.find((s) => s.sectionKey === 'hero')?.imageUrl;

  const ArrowIcon = locale === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <>
      <SeoHead
        title={`${t.about.title} | ${brandName}`}
        description={locale === 'ar' ? settings?.aboutIntroAr || t.about.title : settings?.aboutIntroEn || t.about.title}
        canonicalPath="/about"
      />

      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 sm:py-16 space-y-16">
        {/* Header + Intro */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold tracking-wider text-[var(--jj-ink-soft)]">
              {t.about.eyebrow}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-[var(--jj-ink)]">
              {t.about.title}
            </h1>
            <p className="text-base text-[var(--jj-ink-soft)] leading-relaxed">
              {locale === 'ar' ? settings?.aboutIntroAr : settings?.aboutIntroEn}
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] transition-colors"
            >
              <span>{t.about.exploreCta}</span>
              <ArrowIcon className="w-4 h-4" />
            </Link>
          </div>

          <div className="lg:col-span-6 aspect-[16/10] border border-[var(--jj-border)] overflow-hidden bg-[var(--jj-surface)]">
            <ResilientImage
              src={atelierImage}
              alt={brandName}
              aspectClassName="w-full h-full"
              className="w-full h-full object-cover"
              priority
            />
          </div>
        </div>

        {/* Philosophy & Craftsmanship */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12 border-t border-[var(--jj-border)]">
          <section className="space-y-3 bg-[var(--jj-surface)] border border-[var(--jj-border)] p-8">
            <h2 className="text-xl font-bold text-[var(--jj-ink)]">
              {t.about.philosophyHeading}
            </h2>
            <p className="text-sm sm:text-base text-[var(--jj-ink-soft)] leading-relaxed">
              {locale === 'ar' ? settings?.aboutPhilosophyAr : settings?.aboutPhilosophyEn}
            </p>
          </section>

          <section className="space-y-3 bg-[var(--jj-surface)] border border-[var(--jj-border)] p-8">
            <h2 className="text-xl font-bold text-[var(--jj-ink)]">
              {t.about.craftHeading}
            </h2>
            <p className="text-sm sm:text-base text-[var(--jj-ink-soft)] leading-relaxed">
              {locale === 'ar' ? settings?.aboutCraftAr : settings?.aboutCraftEn}
            </p>
          </section>
        </div>

        {/* Brand Values */}
        {settings?.aboutValues && settings.aboutValues.length > 0 && (
          <section className="pt-12 border-t border-[var(--jj-border)] space-y-8">
            <h2 className="text-2xl font-bold text-[var(--jj-ink)]">
              {t.about.valuesHeading}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {settings.aboutValues.map((val, idx) => (
                <div key={idx} className="border border-[var(--jj-border)] p-6 space-y-2.5">
                  <span className="text-xs font-mono-tabular text-[var(--jj-ink-soft)]">
                    0{idx + 1}.
                  </span>
                  <h3 className="text-lg font-semibold text-[var(--jj-ink)]">
                    {locale === 'ar' ? val.titleAr : val.titleEn}
                  </h3>
                  <p className="text-sm text-[var(--jj-ink-soft)] leading-relaxed">
                    {locale === 'ar' ? val.bodyAr : val.bodyEn}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
