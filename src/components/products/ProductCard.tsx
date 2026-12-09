import React from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStorefront } from '../../context/StorefrontContext';
import { formatPriceJod } from '../../lib/whatsapp';
import { ProductRecord } from '../../types/catalog';
import { ResilientImage } from '../ui/ResilientImage';

export function ProductCard({ product }: { product: ProductRecord }) {
  const { locale, t } = useStorefront();

  const name = locale === 'ar' ? product.nameAr : product.nameEn;
  const categoryName = product.category
    ? locale === 'ar'
      ? product.category.nameAr
      : product.category.nameEn
    : '';

  const primaryImage =
    product.images?.find((i) => i.isPrimary) || product.images?.[0];

  const ArrowIcon = locale === 'ar' ? ArrowLeft : ArrowRight;

  return (
    <article className="group flex flex-col bg-[var(--jj-bg)] border border-[var(--jj-border)] transition-transform duration-200 hover:-translate-y-0.5">
      <Link
        to={`/shop/${product.slug}`}
        className="block relative overflow-hidden bg-[var(--jj-surface)] aspect-[3/4]"
      >
        <ResilientImage
          src={primaryImage?.url}
          alt={(locale === 'ar' ? primaryImage?.altAr : primaryImage?.altEn) || name}
          aspectClassName="w-full h-full"
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </Link>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-1.5">
          {/* Clean unboxed inline metadata — zero pill clutter */}
          <div className="flex items-center gap-2 text-xs text-[var(--jj-ink-soft)]">
            {categoryName && <span>{categoryName}</span>}
            {categoryName && <span aria-hidden="true">·</span>}
            <span
              className={
                product.isAvailable
                  ? 'text-[var(--jj-success)] font-medium'
                  : 'text-[var(--jj-danger)] font-medium'
              }
            >
              {product.isAvailable ? t.home.available : t.home.unavailable}
            </span>
          </div>

          <h3 className="text-base font-semibold text-[var(--jj-ink)] leading-snug line-clamp-2">
            <Link to={`/shop/${product.slug}`} className="hover:underline underline-offset-4">
              {name}
            </Link>
          </h3>
        </div>

        <div className="pt-2 border-t border-[var(--jj-border)] flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2" dir="ltr">
            <span className="text-sm font-semibold text-[var(--jj-ink)] tabular-nums">
              {formatPriceJod(product.priceJod)}
            </span>
            {product.previousPriceJod && Number(product.previousPriceJod) > Number(product.priceJod) && (
              <span className="text-xs text-[var(--jj-ink-soft)] line-through tabular-nums">
                {formatPriceJod(product.previousPriceJod)}
              </span>
            )}
          </div>

          <Link
            to={`/shop/${product.slug}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--jj-ink)] hover:text-[var(--jj-accent)] transition-colors whitespace-nowrap shrink-0"
          >
            <span>{t.home.viewDetails}</span>
            <ArrowIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
