import React, { useCallback, useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/products/ProductCard';
import { SeoHead } from '../components/seo/SeoHead';
import { useStorefront } from '../context/StorefrontContext';
import { ProductRecord } from '../types/catalog';

export function ShopPage() {
  const { locale, t, categories, settings } = useStorefront();
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = searchParams.get('category') || '';
  const searchParam = searchParams.get('search') || '';
  const sortParam = (searchParams.get('sort') || 'newest') as 'newest' | 'price_asc' | 'price_desc';
  const featuredParam = searchParams.get('featured') === 'true';
  const availableParam = searchParams.get('available') === 'true';
  const pageParam = Math.max(1, Number(searchParams.get('page')) || 1);

  const [searchInput, setSearchInput] = useState(searchParam);
  const [items, setItems] = useState<ProductRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setSearchInput(searchParam);
  }, [searchParam]);

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const next = new URLSearchParams(searchParams);
      for (const [k, v] of Object.entries(updates)) {
        if (!v) next.delete(k);
        else next.set(k, v);
      }
      if (!('page' in updates)) {
        next.delete('page');
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  // Debounced search sync
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (searchInput.trim() !== searchParam.trim()) {
        updateParams({ search: searchInput.trim() || null });
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, searchParam, updateParams]);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams();
      if (categoryParam) qs.set('category', categoryParam);
      if (searchParam) qs.set('search', searchParam);
      if (sortParam) qs.set('sort', sortParam);
      if (featuredParam) qs.set('featured', 'true');
      if (availableParam) qs.set('available', 'true');
      qs.set('page', String(pageParam));
      qs.set('limit', '9');

      const res = await fetch(`/api/public/products?${qs.toString()}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to load catalog.');
      }
      const data = await res.json();
      setItems(data.items || []);
      setTotal(data.total || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err: any) {
      setError(err?.message || 'Unable to fetch catalog.');
    } finally {
      setLoading(false);
    }
  }, [categoryParam, searchParam, sortParam, featuredParam, availableParam, pageParam]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const brandName = locale === 'ar'
    ? settings?.brandNameAr || 'جيم جاكيت'
    : settings?.brandNameEn || 'Jemjacket';

  const hasFilters = Boolean(categoryParam || searchParam || featuredParam || availableParam || sortParam !== 'newest');

  return (
    <>
      <SeoHead
        title={`${t.shop.title} | ${brandName}`}
        description={t.shop.subtitle}
        canonicalPath="/shop"
      />

      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-10 sm:py-14">
        {/* Page Header */}
        <div className="pb-8 border-b border-[var(--jj-border)] flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-1.5">
            <h1 className="text-3xl sm:text-4xl font-bold text-[var(--jj-ink)]">
              {t.shop.title}
            </h1>
            <p className="text-sm sm:text-base text-[var(--jj-ink-soft)]">
              {t.shop.subtitle}
            </p>
          </div>
          <p className="text-xs font-medium text-[var(--jj-ink-soft)] tabular-nums">
            {total} {t.shop.resultsCount}
          </p>
        </div>

        {/* Category Filter Tabs */}
        <div className="py-5 border-b border-[var(--jj-border)] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => updateParams({ category: null })}
            className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
              !categoryParam
                ? 'bg-[var(--jj-ink)] text-white'
                : 'bg-[var(--jj-surface)] text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)]'
            }`}
          >
            {t.shop.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateParams({ category: cat.slug })}
              className={`px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                categoryParam === cat.slug
                  ? 'bg-[var(--jj-ink)] text-white'
                  : 'bg-[var(--jj-surface)] text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)]'
              }`}
            >
              {locale === 'ar' ? cat.nameAr : cat.nameEn}
            </button>
          ))}
        </div>

        {/* Search, Sort & Attribute Filters */}
        <div className="py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-[var(--jj-ink-soft)] absolute top-1/2 -translate-y-1/2 start-3.5 pointer-events-none" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.shop.searchPlaceholder}
              aria-label={t.shop.searchPlaceholder}
              className="w-full ps-10 pe-9 py-2.5 text-sm bg-[var(--jj-bg)] border border-[var(--jj-border)] text-[var(--jj-ink)] placeholder:text-[var(--jj-ink-soft)] focus:border-[var(--jj-ink)]"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                className="absolute top-1/2 -translate-y-1/2 end-2.5 p-1 text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)] cursor-pointer"
                aria-label={t.shop.resetFilters}
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => updateParams({ featured: featuredParam ? null : 'true' })}
              className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                featuredParam
                  ? 'border-[var(--jj-ink)] bg-[var(--jj-surface)] text-[var(--jj-ink)]'
                  : 'border-[var(--jj-border)] text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)]'
              }`}
            >
              {t.shop.featuredOnly}
            </button>

            <button
              type="button"
              onClick={() => updateParams({ available: availableParam ? null : 'true' })}
              className={`px-3.5 py-2 text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer ${
                availableParam
                  ? 'border-[var(--jj-ink)] bg-[var(--jj-surface)] text-[var(--jj-ink)]'
                  : 'border-[var(--jj-border)] text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)]'
              }`}
            >
              {t.shop.availableOnly}
            </button>

            <div className="inline-flex items-center gap-2 border border-[var(--jj-border)] px-3 py-2 bg-[var(--jj-bg)]">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[var(--jj-ink-soft)]" />
              <select
                value={sortParam}
                onChange={(e) => updateParams({ sort: e.target.value })}
                aria-label="Sort products"
                className="text-xs font-medium text-[var(--jj-ink)] bg-transparent focus:outline-none cursor-pointer"
              >
                <option value="newest">{t.shop.sortNewest}</option>
                <option value="price_asc">{t.shop.sortPriceAsc}</option>
                <option value="price_desc">{t.shop.sortPriceDesc}</option>
              </select>
            </div>

            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchParams(new URLSearchParams());
                }}
                className="px-3 py-2 text-xs font-medium text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)] underline underline-offset-4 cursor-pointer"
              >
                {t.shop.resetFilters}
              </button>
            )}
          </div>
        </div>

        {/* Catalog Grid States */}
        {error ? (
          <div className="py-20 text-center border border-[var(--jj-border)] bg-[var(--jj-surface)] space-y-4">
            <p className="text-base font-semibold text-[var(--jj-ink)]">{t.shop.errorTitle}</p>
            <p className="text-sm text-[var(--jj-ink-soft)]">{error}</p>
            <button
              type="button"
              onClick={fetchProducts}
              className="px-5 py-2.5 text-xs font-medium bg-[var(--jj-ink)] text-white cursor-pointer"
            >
              {t.shop.retry}
            </button>
          </div>
        ) : loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 pt-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="border border-[var(--jj-border)]">
                <div className="aspect-[3/4] bg-[var(--jj-surface)] animate-pulse" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-1/3 bg-[var(--jj-surface)] animate-pulse" />
                  <div className="h-5 w-3/4 bg-[var(--jj-surface)] animate-pulse" />
                  <div className="h-4 w-1/4 bg-[var(--jj-surface)] animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center border border-[var(--jj-border)] bg-[var(--jj-surface)] space-y-4 px-4">
            <p className="text-lg font-semibold text-[var(--jj-ink)]">{t.shop.emptyTitle}</p>
            <p className="text-sm text-[var(--jj-ink-soft)] max-w-md mx-auto">
              {t.shop.emptyBody}
            </p>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  setSearchParams(new URLSearchParams());
                }}
                className="px-5 py-2.5 text-xs font-medium bg-[var(--jj-ink)] text-white cursor-pointer"
              >
                {t.shop.resetFilters}
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 pt-2">
              {items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="pt-12 flex items-center justify-center gap-4">
                <button
                  type="button"
                  disabled={pageParam <= 1}
                  onClick={() => updateParams({ page: String(pageParam - 1) })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[var(--jj-border)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  {locale === 'ar' ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
                  <span>{t.shop.previousPage}</span>
                </button>
                <span className="text-xs font-medium text-[var(--jj-ink-soft)] tabular-nums">
                  {t.shop.pageLabel} {pageParam} {t.shop.ofLabel} {totalPages}
                </span>
                <button
                  type="button"
                  disabled={pageParam >= totalPages}
                  onClick={() => updateParams({ page: String(pageParam + 1) })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[var(--jj-border)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>{t.shop.nextPage}</span>
                  {locale === 'ar' ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
