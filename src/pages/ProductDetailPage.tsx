import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  MessageCircle,
  X,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../components/products/ProductCard';
import { SeoHead } from '../components/seo/SeoHead';
import { ResilientImage } from '../components/ui/ResilientImage';
import { useStorefront } from '../context/StorefrontContext';
import { buildProductWhatsappUrl, formatPriceJod } from '../lib/whatsapp';
import { ProductRecord } from '../types/catalog';

export function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { locale, t, settings } = useStorefront();

  const [product, setProduct] = useState<ProductRecord | null>(null);
  const [related, setRelated] = useState<ProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [sizeError, setSizeError] = useState(false);

  const loadProduct = useCallback(async () => {
    if (!slug) return;
    setLoading(true);
    setError(null);
    setActiveImageIdx(0);
    setSelectedSize('');
    setSizeError(false);

    try {
      const res = await fetch(`/api/public/products/${encodeURIComponent(slug)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Product not found.');
      }
      const data = await res.json();
      setProduct(data.product);
      setRelated(data.related || []);
      if (data.product?.colors?.length > 0) {
        const firstColor = data.product.colors[0];
        setSelectedColor(locale === 'ar' ? firstColor.nameAr : firstColor.nameEn);
      } else {
        setSelectedColor('');
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to load product.');
      setProduct(null);
    } finally {
      setLoading(false);
    }
  }, [slug, locale]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  // Keyboard support for zoom modal
  useEffect(() => {
    if (!zoomOpen || !product) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomOpen(false);
      if (e.key === 'ArrowRight') {
        setActiveImageIdx((prev) => (prev + 1) % Math.max(1, product.images.length));
      }
      if (e.key === 'ArrowLeft') {
        setActiveImageIdx(
          (prev) => (prev - 1 + Math.max(1, product.images.length)) % Math.max(1, product.images.length)
        );
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [zoomOpen, product]);

  const brandName = locale === 'ar'
    ? settings?.brandNameAr || 'جيم جاكيت'
    : settings?.brandNameEn || 'Jemjacket';

  const productName = product ? (locale === 'ar' ? product.nameAr : product.nameEn) : '';
  const shortDesc = product ? (locale === 'ar' ? product.shortDescriptionAr : product.shortDescriptionEn) : '';
  const fullDesc = product ? (locale === 'ar' ? product.fullDescriptionAr : product.fullDescriptionEn) : '';
  const material = product ? (locale === 'ar' ? product.materialAr : product.materialEn) : '';
  const categoryName = product?.category
    ? locale === 'ar'
      ? product.category.nameAr
      : product.category.nameEn
    : '';

  const images = useMemo(() => {
    if (!product?.images) return [];
    return [...product.images].sort((a, b) => {
      if (a.isPrimary !== b.isPrimary) return a.isPrimary ? -1 : 1;
      return a.displayOrder - b.displayOrder;
    });
  }, [product]);

  const activeImage = images[activeImageIdx] || images[0];
  const canInquire = Boolean(product && (product.isAvailable || product.allowUnavailableInquiry));

  const structuredData = useMemo(() => {
    if (!product) return null;
    return {
      '@context': 'https://schema.org/',
      '@type': 'Product',
      name: productName,
      sku: product.sku,
      description: shortDesc || fullDesc,
      image: images.map((i) =>
        i.url.startsWith('http') ? i.url : `${window.location.origin}${i.url}`
      ),
      brand: {
        '@type': 'Brand',
        name: brandName,
      },
      offers: {
        '@type': 'Offer',
        priceCurrency: 'JOD',
        price: Number(product.priceJod).toFixed(2),
        availability: product.isAvailable
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
        url: window.location.href,
      },
    };
  }, [product, productName, shortDesc, fullDesc, images, brandName]);

  const handleWhatsappOrder = () => {
    if (!product || !canInquire) return;
    if (product.sizes.length > 0 && !selectedSize) {
      setSizeError(true);
      return;
    }
    setSizeError(false);

    const url = buildProductWhatsappUrl({
      phoneNumber: settings?.whatsappNumber || '962790000000',
      productName,
      sku: product.sku,
      size: selectedSize || 'One Size',
      color: selectedColor || undefined,
      productUrl: window.location.href,
      locale,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const BackIcon = locale === 'ar' ? ArrowRight : ArrowLeft;

  if (loading) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
        <div className="lg:col-span-7 aspect-[3/4] bg-[var(--jj-surface)] animate-pulse" />
        <div className="lg:col-span-5 space-y-5">
          <div className="h-4 w-1/3 bg-[var(--jj-surface)] animate-pulse" />
          <div className="h-9 w-4/5 bg-[var(--jj-surface)] animate-pulse" />
          <div className="h-6 w-1/4 bg-[var(--jj-surface)] animate-pulse" />
          <div className="h-32 w-full bg-[var(--jj-surface)] animate-pulse" />
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-24 text-center space-y-4">
        <p className="text-xl font-semibold text-[var(--jj-ink)]">{error || t.shop.errorTitle}</p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[var(--jj-ink)] text-white"
        >
          <BackIcon className="w-4 h-4" />
          <span>{t.product.backToShop}</span>
        </Link>
      </div>
    );
  }

  return (
    <>
      <SeoHead
        title={`${productName} | ${brandName}`}
        description={shortDesc || fullDesc || productName}
        canonicalPath={`/shop/${product.slug}`}
        imageUrl={activeImage?.url}
        structuredData={structuredData}
      />

      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="mb-8">
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-xs font-medium text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)] transition-colors"
          >
            <BackIcon className="w-3.5 h-3.5" />
            <span>{t.product.backToShop}</span>
          </Link>
        </div>

        {/* Main 2-Column Sticky Product Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          {/* Gallery Column */}
          <div className="lg:col-span-7 space-y-4 lg:sticky lg:top-24">
            <div className="relative bg-[var(--jj-surface)] border border-[var(--jj-border)] aspect-[3/4] overflow-hidden group">
              <ResilientImage
                src={activeImage?.url}
                alt={(locale === 'ar' ? activeImage?.altAr : activeImage?.altEn) || productName}
                aspectClassName="w-full h-full"
                className="w-full h-full object-cover cursor-zoom-in"
                priority
              />

              <button
                type="button"
                onClick={() => setZoomOpen(true)}
                className="absolute bottom-4 end-4 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[var(--jj-bg)]/95 text-[var(--jj-ink)] border border-[var(--jj-border)] hover:border-[var(--jj-ink)] transition-colors cursor-pointer"
                aria-label={t.product.enlargeImage}
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>{t.product.enlargeImage}</span>
              </button>

              {activeImage?.angle && (
                <span className="absolute bottom-4 start-4 px-2.5 py-1 text-xs font-medium bg-[var(--jj-bg)]/90 text-[var(--jj-ink)]">
                  {t.product.angles[activeImage.angle] || activeImage.angle}
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-6 gap-3">
                {images.map((img, idx) => (
                  <button
                    key={img.id ?? idx}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    className={`relative aspect-[3/4] overflow-hidden border transition-all cursor-pointer ${
                      idx === activeImageIdx
                        ? 'border-[var(--jj-ink)] ring-1 ring-[var(--jj-ink)]'
                        : 'border-[var(--jj-border)] opacity-75 hover:opacity-100'
                    }`}
                    aria-label={`${productName} ${t.product.angles[img.angle] || ''}`}
                  >
                    <ResilientImage
                      src={img.url}
                      alt={(locale === 'ar' ? img.altAr : img.altEn) || productName}
                      aspectClassName="w-full h-full"
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Contiguous Purchase & Specification Module */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3 pb-6 border-b border-[var(--jj-border)]">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--jj-ink-soft)]">
                {categoryName && <span>{categoryName}</span>}
                {categoryName && <span aria-hidden="true">·</span>}
                <span className="font-mono-tabular" dir="ltr">
                  {t.product.sku}: {product.sku}
                </span>
                <span aria-hidden="true">·</span>
                <span
                  className={
                    product.isAvailable
                      ? 'text-[var(--jj-success)] font-medium'
                      : 'text-[var(--jj-danger)] font-medium'
                  }
                >
                  {product.isAvailable ? t.product.available : t.product.unavailable}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-[var(--jj-ink)] leading-tight">
                {productName}
              </h1>

              <div className="flex items-baseline gap-3 pt-1" dir="ltr">
                <span className="text-2xl font-bold text-[var(--jj-ink)] tabular-nums">
                  {formatPriceJod(product.priceJod)}
                </span>
                {product.previousPriceJod &&
                  Number(product.previousPriceJod) > Number(product.priceJod) && (
                    <span className="text-base text-[var(--jj-ink-soft)] line-through tabular-nums">
                      {formatPriceJod(product.previousPriceJod)}
                    </span>
                  )}
              </div>

              {shortDesc && (
                <p className="text-sm sm:text-base text-[var(--jj-ink-soft)] leading-relaxed pt-1">
                  {shortDesc}
                </p>
              )}
            </div>

            {/* Color Selector */}
            {product.colors && product.colors.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--jj-ink)]">
                    {t.product.selectColor}
                  </span>
                  <span className="text-[var(--jj-ink-soft)]">{selectedColor}</span>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  {product.colors.map((color, idx) => {
                    const label = locale === 'ar' ? color.nameAr : color.nameEn;
                    const active = selectedColor === label;
                    return (
                      <button
                        key={color.id ?? idx}
                        type="button"
                        onClick={() => setSelectedColor(label)}
                        className={`inline-flex items-center gap-2 px-3 py-2 text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'border-[var(--jj-ink)] bg-[var(--jj-surface)] text-[var(--jj-ink)] font-medium'
                            : 'border-[var(--jj-border)] text-[var(--jj-ink-soft)] hover:border-[var(--jj-ink)]'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 border border-black/20 shrink-0"
                          style={{ backgroundColor: color.hexCode }}
                        />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Size Selector */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[var(--jj-ink)]">
                    {t.product.selectSize}
                  </span>
                </div>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                  {product.sizes.map((size, idx) => {
                    const active = selectedSize === size.sizeCode;
                    return (
                      <button
                        key={size.id ?? idx}
                        type="button"
                        disabled={!size.inStock}
                        onClick={() => {
                          setSelectedSize(size.sizeCode);
                          setSizeError(false);
                        }}
                        className={`py-2.5 text-sm font-medium border transition-colors cursor-pointer disabled:opacity-35 disabled:line-through disabled:cursor-not-allowed ${
                          active
                            ? 'border-[var(--jj-ink)] bg-[var(--jj-ink)] text-white'
                            : 'border-[var(--jj-border)] bg-[var(--jj-bg)] text-[var(--jj-ink)] hover:border-[var(--jj-ink)]'
                        }`}
                      >
                        {size.sizeCode}
                      </button>
                    );
                  })}
                </div>
                {sizeError && (
                  <p role="alert" className="text-xs font-medium text-[var(--jj-danger)]">
                    {t.product.sizeRequiredError}
                  </p>
                )}
              </div>
            )}

            {/* Availability Notice & WhatsApp Action */}
            <div className="space-y-3 pt-2">
              {!product.isAvailable && (
                <p className="text-xs text-[var(--jj-ink-soft)] bg-[var(--jj-surface)] border border-[var(--jj-border)] p-3">
                  {product.allowUnavailableInquiry
                    ? t.product.unavailableInquiryNote
                    : t.product.unavailableDisabledNote}
                </p>
              )}

              <button
                type="button"
                disabled={!canInquire}
                onClick={handleWhatsappOrder}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 text-sm font-semibold bg-[var(--jj-accent)] text-white hover:bg-[var(--jj-accent-hover)] transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>
                  {!product.isAvailable && product.allowUnavailableInquiry
                    ? t.product.preInquiryWhatsapp
                    : t.product.orderWhatsapp}
                </span>
              </button>
            </div>

            {/* Description, Material & Specifications */}
            <div className="pt-6 border-t border-[var(--jj-border)] space-y-6">
              {fullDesc && (
                <p className="text-sm text-[var(--jj-ink-soft)] leading-relaxed whitespace-pre-line">
                  {fullDesc}
                </p>
              )}

              {material && (
                <div className="space-y-1">
                  <h2 className="text-xs font-semibold text-[var(--jj-ink)]">
                    {t.product.material}
                  </h2>
                  <p className="text-sm text-[var(--jj-ink-soft)]">{material}</p>
                </div>
              )}

              {product.specifications && product.specifications.length > 0 && (
                <div className="space-y-2.5">
                  <h2 className="text-xs font-semibold text-[var(--jj-ink)]">
                    {t.product.specifications}
                  </h2>
                  <dl className="divide-y divide-[var(--jj-border)] border-y border-[var(--jj-border)] text-sm">
                    {product.specifications.map((spec, idx) => (
                      <div key={idx} className="py-2.5 flex items-center justify-between gap-4">
                        <dt className="text-[var(--jj-ink-soft)]">
                          {locale === 'ar' ? spec.labelAr : spec.labelEn}
                        </dt>
                        <dd className="font-medium text-[var(--jj-ink)] text-end">
                          {locale === 'ar' ? spec.valueAr : spec.valueEn}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products */}
        {related.length > 0 && (
          <section className="mt-20 pt-12 border-t border-[var(--jj-border)]">
            <h2 className="text-2xl font-bold text-[var(--jj-ink)] mb-8">
              {t.product.relatedTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Enlarged Photo Lightbox Modal */}
      {zoomOpen && activeImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={productName}
          onClick={() => setZoomOpen(false)}
        >
          <button
            type="button"
            onClick={() => setZoomOpen(false)}
            className="absolute top-4 end-4 w-11 h-11 flex items-center justify-center bg-white/10 text-white hover:bg-white/20 cursor-pointer"
            aria-label={t.product.closeZoom}
          >
            <X className="w-5 h-5" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImageIdx((prev) => (prev - 1 + images.length) % images.length);
                }}
                className="absolute start-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                aria-label="Previous image"
              >
                {locale === 'ar' ? <ChevronRight className="w-6 h-6" /> : <ChevronLeft className="w-6 h-6" />}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImageIdx((prev) => (prev + 1) % images.length);
                }}
                className="absolute end-4 top-1/2 -translate-y-1/2 w-11 h-11 flex items-center justify-center bg-white/10 text-white hover:bg-white/20 cursor-pointer"
                aria-label="Next image"
              >
                {locale === 'ar' ? <ChevronLeft className="w-6 h-6" /> : <ChevronRight className="w-6 h-6" />}
              </button>
            </>
          )}

          <div className="max-h-[88vh] max-w-4xl w-full flex items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <img
              src={activeImage.url}
              alt={(locale === 'ar' ? activeImage.altAr : activeImage.altEn) || productName}
              referrerPolicy="no-referrer"
              className="max-h-[86vh] w-auto object-contain"
            />
          </div>
        </div>
      )}
    </>
  );
}
