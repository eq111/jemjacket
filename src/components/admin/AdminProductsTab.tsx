import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatPriceJod } from '../../lib/whatsapp';
import {
  CategoryRecord,
  ImageAngle,
  ProductColorRecord,
  ProductImageRecord,
  ProductRecord,
  ProductSizeRecord,
  ProductSpecRecord,
} from '../../types/catalog';
import { ResilientImage } from '../ui/ResilientImage';

interface AdminProductsTabProps {
  products: ProductRecord[];
  categories: CategoryRecord[];
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
  onConfirmDelete: (title: string, action: () => Promise<void>) => void;
  startCreateToken?: number;
}

interface ProductFormState {
  slug: string;
  sku: string;
  categoryId: number | null;
  nameEn: string;
  nameAr: string;
  shortDescriptionEn: string;
  shortDescriptionAr: string;
  fullDescriptionEn: string;
  fullDescriptionAr: string;
  materialEn: string;
  materialAr: string;
  priceJod: string;
  previousPriceJod: string;
  isAvailable: boolean;
  allowUnavailableInquiry: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  specifications: ProductSpecRecord[];
  images: ProductImageRecord[];
  sizes: ProductSizeRecord[];
  colors: ProductColorRecord[];
}

const DEFAULT_SIZES: ProductSizeRecord[] = [
  { sizeCode: 'S', inStock: true, displayOrder: 0 },
  { sizeCode: 'M', inStock: true, displayOrder: 1 },
  { sizeCode: 'L', inStock: true, displayOrder: 2 },
  { sizeCode: 'XL', inStock: true, displayOrder: 3 },
];

function createBlankProductForm(): ProductFormState {
  return {
    slug: '',
    sku: '',
    categoryId: null,
    nameEn: '',
    nameAr: '',
    shortDescriptionEn: '',
    shortDescriptionAr: '',
    fullDescriptionEn: '',
    fullDescriptionAr: '',
    materialEn: '',
    materialAr: '',
    priceJod: '',
    previousPriceJod: '',
    isAvailable: true,
    allowUnavailableInquiry: false,
    isFeatured: false,
    isPublished: true,
    specifications: [],
    images: [],
    sizes: [...DEFAULT_SIZES],
    colors: [],
  };
}

export function AdminProductsTab({
  products,
  categories,
  onRefresh,
  onNotify,
  onConfirmDelete,
  startCreateToken,
}: AdminProductsTabProps) {
  const { getIdToken } = useAuth();
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState<ProductFormState>(createBlankProductForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newSizeCode, setNewSizeCode] = useState('');
  const [manualImageUrl, setManualImageUrl] = useState('');

  React.useEffect(() => {
    if (startCreateToken && startCreateToken > 0) {
      setEditingId('new');
      setForm(createBlankProductForm());
    }
  }, [startCreateToken]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.nameEn.toLowerCase().includes(q) ||
        p.nameAr.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
    );
  }, [products, search]);

  const openCreate = () => {
    setEditingId('new');
    setForm(createBlankProductForm());
  };

  const openEdit = (p: ProductRecord) => {
    setEditingId(p.id);
    setForm({
      slug: p.slug,
      sku: p.sku,
      categoryId: p.categoryId,
      nameEn: p.nameEn,
      nameAr: p.nameAr,
      shortDescriptionEn: p.shortDescriptionEn,
      shortDescriptionAr: p.shortDescriptionAr,
      fullDescriptionEn: p.fullDescriptionEn,
      fullDescriptionAr: p.fullDescriptionAr,
      materialEn: p.materialEn,
      materialAr: p.materialAr,
      priceJod: String(p.priceJod),
      previousPriceJod: p.previousPriceJod ? String(p.previousPriceJod) : '',
      isAvailable: p.isAvailable,
      allowUnavailableInquiry: p.allowUnavailableInquiry,
      isFeatured: p.isFeatured,
      isPublished: p.isPublished,
      specifications: p.specifications || [],
      images: [...(p.images || [])].sort((a, b) => a.displayOrder - b.displayOrder),
      sizes: [...(p.sizes || [])].sort((a, b) => a.displayOrder - b.displayOrder),
      colors: [...(p.colors || [])].sort((a, b) => a.displayOrder - b.displayOrder),
    });
  };

  const handleMultiImageUpload = async (files: FileList | null, replaceIndex?: number) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const token = await getIdToken();
      const body = new FormData();
      for (const f of Array.from(files)) {
        body.append('files', f);
      }
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Image upload failed.');

      const uploadedUrls: string[] = (data.files || []).map((f: any) => f.url);
      if (uploadedUrls.length === 0) return;

      setForm((prev) => {
        if (typeof replaceIndex === 'number' && prev.images[replaceIndex]) {
          const next = [...prev.images];
          next[replaceIndex] = { ...next[replaceIndex], url: uploadedUrls[0] };
          return { ...prev, images: next };
        }
        const startOrder = prev.images.length;
        const added: ProductImageRecord[] = uploadedUrls.map((url, idx) => ({
          url,
          altEn: prev.nameEn ? `${prev.nameEn} photo ${startOrder + idx + 1}` : '',
          altAr: prev.nameAr ? `${prev.nameAr} صورة ${startOrder + idx + 1}` : '',
          angle: idx === 0 && startOrder === 0 ? 'front' : 'detail',
          isPrimary: prev.images.length === 0 && idx === 0,
          displayOrder: startOrder + idx,
        }));
        return { ...prev, images: [...prev.images, ...added] };
      });
      onNotify('success', `${uploadedUrls.length} image(s) uploaded.`);
    } catch (err: any) {
      onNotify('error', err?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const addImageByUrl = () => {
    const trimmed = manualImageUrl.trim();
    if (!trimmed) return;
    setForm((prev) => ({
      ...prev,
      images: [
        ...prev.images,
        {
          url: trimmed,
          altEn: prev.nameEn || '',
          altAr: prev.nameAr || '',
          angle: prev.images.length === 0 ? 'front' : 'detail',
          isPrimary: prev.images.length === 0,
          displayOrder: prev.images.length,
        },
      ],
    }));
    setManualImageUrl('');
  };

  const moveImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= form.images.length) return;
    const next = [...form.images];
    [next[idx], next[target]] = [next[target], next[idx]];
    setForm((prev) => ({
      ...prev,
      images: next.map((img, i) => ({ ...img, displayOrder: i })),
    }));
  };

  const setPrimaryImage = (idx: number) => {
    setForm((prev) => ({
      ...prev,
      images: prev.images.map((img, i) => ({ ...img, isPrimary: i === idx })),
    }));
  };

  const removeImage = (idx: number) => {
    setForm((prev) => {
      const filtered = prev.images.filter((_, i) => i !== idx);
      if (filtered.length > 0 && !filtered.some((i) => i.isPrimary)) {
        filtered[0] = { ...filtered[0], isPrimary: true };
      }
      return {
        ...prev,
        images: filtered.map((img, i) => ({ ...img, displayOrder: i })),
      };
    });
  };

  const handleQuickUpdate = async (product: ProductRecord, patch: Partial<ProductRecord>) => {
    try {
      const token = await getIdToken();
      const payload = {
        slug: product.slug,
        sku: product.sku,
        categoryId: product.categoryId,
        nameEn: product.nameEn,
        nameAr: product.nameAr,
        shortDescriptionEn: product.shortDescriptionEn,
        shortDescriptionAr: product.shortDescriptionAr,
        fullDescriptionEn: product.fullDescriptionEn,
        fullDescriptionAr: product.fullDescriptionAr,
        materialEn: product.materialEn,
        materialAr: product.materialAr,
        priceJod: Number(product.priceJod),
        previousPriceJod: product.previousPriceJod ? Number(product.previousPriceJod) : null,
        isAvailable: patch.isAvailable ?? product.isAvailable,
        allowUnavailableInquiry: product.allowUnavailableInquiry,
        isFeatured: patch.isFeatured ?? product.isFeatured,
        isPublished: patch.isPublished ?? product.isPublished,
        specifications: product.specifications || [],
        images: product.images || [],
        sizes: product.sizes || [],
        colors: product.colors || [],
      };
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error('Unable to update status.');
      onNotify('success', 'Product status updated.');
      await onRefresh();
    } catch (err: any) {
      onNotify('error', err?.message || 'Status update failed.');
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getIdToken();
      const isNew = editingId === 'new';
      const url = isNew ? '/api/admin/products' : `/api/admin/products/${editingId}`;
      const payload = {
        ...form,
        priceJod: Number(form.priceJod),
        previousPriceJod: form.previousPriceJod.trim() ? Number(form.previousPriceJod) : null,
        images: form.images.map((img, i) => ({ ...img, displayOrder: i })),
        sizes: form.sizes.map((s, i) => ({ ...s, displayOrder: i })),
        colors: form.colors.map((c, i) => ({ ...c, displayOrder: i })),
      };

      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save product.');
      onNotify('success', isNew ? 'Jacket added to catalog.' : 'Jacket updated.');
      setEditingId(null);
      await onRefresh();
    } catch (err: any) {
      onNotify('error', err?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (product: ProductRecord) => {
    onConfirmDelete(`Delete "${product.nameEn}" (${product.sku}) permanently?`, async () => {
      const token = await getIdToken();
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Delete failed.');
      }
      onNotify('success', 'Product deleted.');
      await onRefresh();
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--jj-ink)]">Products ({products.length})</h2>
          <p className="text-sm text-[var(--jj-ink-soft)]">
            Manage jacket catalog entries, pricing in JOD, sizes, colors, and photography galleries.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Jacket</span>
        </button>
      </div>

      {/* Product Editor Form */}
      {editingId !== null && (
        <form
          onSubmit={handleSaveProduct}
          className="bg-[var(--jj-bg)] border border-[var(--jj-ink)] p-6 space-y-8"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[var(--jj-border)]">
            <h3 className="text-lg font-bold text-[var(--jj-ink)]">
              {editingId === 'new' ? 'Create New Jacket' : `Edit Jacket (${form.sku})`}
            </h3>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="p-1.5 text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)] cursor-pointer"
              aria-label="Close product editor"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Core Identity */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium">Product Name (English)</label>
              <input
                type="text"
                required
                value={form.nameEn}
                onChange={(e) => {
                  const val = e.target.value;
                  setForm((prev) => ({
                    ...prev,
                    nameEn: val,
                    slug:
                      editingId === 'new'
                        ? val
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')
                            .replace(/^-|-$/g, '')
                        : prev.slug,
                  }));
                }}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium">Product Name (Arabic)</label>
              <input
                type="text"
                required
                dir="rtl"
                value={form.nameAr}
                onChange={(e) => setForm((p) => ({ ...p, nameAr: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium">URL Slug</label>
              <input
                type="text"
                required
                dir="ltr"
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value.toLowerCase() }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)] font-mono-tabular"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium">SKU</label>
              <input
                type="text"
                required
                dir="ltr"
                value={form.sku}
                onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value.toUpperCase() }))}
                placeholder="JJ-LTH-011"
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)] font-mono-tabular"
              />
            </div>
          </div>

          {/* Pricing, Category & Status Flags */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium">Category</label>
              <select
                value={form.categoryId ?? ''}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    categoryId: e.target.value ? Number(e.target.value) : null,
                  }))
                }
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)] bg-[var(--jj-bg)]"
              >
                <option value="">Unassigned</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.nameEn} — {cat.nameAr}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium">Price (JOD)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                dir="ltr"
                value={form.priceJod}
                onChange={(e) => setForm((p) => ({ ...p, priceJod: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)] tabular-nums"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-medium">Previous Price (JOD, Optional)</label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                dir="ltr"
                value={form.previousPriceJod}
                onChange={(e) => setForm((p) => ({ ...p, previousPriceJod: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)] tabular-nums"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 bg-[var(--jj-surface)] border border-[var(--jj-border)] p-4">
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.isPublished}
                onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
              />
              <span>Published on Storefront</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
              />
              <span>Featured on Homepage</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) => setForm((p) => ({ ...p, isAvailable: e.target.checked }))}
              />
              <span>In Stock / Available</span>
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={form.allowUnavailableInquiry}
                onChange={(e) =>
                  setForm((p) => ({ ...p, allowUnavailableInquiry: e.target.checked }))
                }
              />
              <span>Allow WhatsApp Inquiry When Unavailable</span>
            </label>
          </div>

          {/* Descriptions & Materials */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium">Short Description (English)</label>
              <input
                type="text"
                value={form.shortDescriptionEn}
                onChange={(e) => setForm((p) => ({ ...p, shortDescriptionEn: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium">Short Description (Arabic)</label>
              <input
                type="text"
                dir="rtl"
                value={form.shortDescriptionAr}
                onChange={(e) => setForm((p) => ({ ...p, shortDescriptionAr: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium">Full Description (English)</label>
              <textarea
                rows={3}
                value={form.fullDescriptionEn}
                onChange={(e) => setForm((p) => ({ ...p, fullDescriptionEn: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium">Full Description (Arabic)</label>
              <textarea
                rows={3}
                dir="rtl"
                value={form.fullDescriptionAr}
                onChange={(e) => setForm((p) => ({ ...p, fullDescriptionAr: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium">Material (English)</label>
              <input
                type="text"
                value={form.materialEn}
                onChange={(e) => setForm((p) => ({ ...p, materialEn: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium">Material (Arabic)</label>
              <input
                type="text"
                dir="rtl"
                value={form.materialAr}
                onChange={(e) => setForm((p) => ({ ...p, materialAr: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
              />
            </div>
          </div>

          {/* Multi-Image Upload & Gallery Manager */}
          <div className="space-y-4 border-t border-[var(--jj-border)] pt-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="text-sm font-bold text-[var(--jj-ink)]">
                  Product Photography ({form.images.length})
                </h4>
                <p className="text-xs text-[var(--jj-ink-soft)]">
                  Upload multiple JPEG, PNG, or WebP photos (up to 5MB each), set the primary photo, reorder, and label angles.
                </p>
              </div>
              <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploading ? 'Uploading...' : 'Upload Photos'}</span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  disabled={uploading}
                  onChange={(e) => handleMultiImageUpload(e.target.files)}
                />
              </label>
            </div>

            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={manualImageUrl}
                onChange={(e) => setManualImageUrl(e.target.value)}
                placeholder="Or paste an image URL (/uploads/... or https://...)"
                className="flex-1 px-3 py-2 text-xs border border-[var(--jj-border)]"
              />
              <button
                type="button"
                onClick={addImageByUrl}
                className="px-3.5 py-2 text-xs font-medium border border-[var(--jj-border)] hover:border-[var(--jj-ink)] cursor-pointer"
              >
                Add URL
              </button>
            </div>

            {form.images.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {form.images.map((img, idx) => (
                  <div
                    key={idx}
                    className={`border p-3 space-y-2.5 ${
                      img.isPrimary ? 'border-[var(--jj-ink)] bg-[var(--jj-surface)]' : 'border-[var(--jj-border)]'
                    }`}
                  >
                    <div className="aspect-[3/4] bg-[var(--jj-surface-muted)] overflow-hidden">
                      <ResilientImage
                        src={img.url}
                        alt={img.altEn || form.nameEn || 'Jacket image'}
                        aspectClassName="w-full h-full"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <select
                        value={img.angle}
                        onChange={(e) => {
                          const angle = e.target.value as ImageAngle;
                          setForm((p) => ({
                            ...p,
                            images: p.images.map((item, i) =>
                              i === idx ? { ...item, angle } : item
                            ),
                          }));
                        }}
                        className="px-2 py-1.5 text-xs border border-[var(--jj-border)] bg-white"
                      >
                        <option value="front">Front View</option>
                        <option value="back">Back View</option>
                        <option value="side">Side View</option>
                        <option value="detail">Close-Up Detail</option>
                        <option value="embroidery">Embroidery</option>
                        <option value="lifestyle">Lifestyle</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => setPrimaryImage(idx)}
                        className={`px-2 py-1.5 text-xs font-medium border cursor-pointer ${
                          img.isPrimary
                            ? 'bg-[var(--jj-ink)] text-white border-[var(--jj-ink)]'
                            : 'bg-white border-[var(--jj-border)] text-[var(--jj-ink)]'
                        }`}
                      >
                        {img.isPrimary ? 'Primary Photo' : 'Set Primary'}
                      </button>
                    </div>

                    <input
                      type="text"
                      placeholder="Alt text (English)"
                      value={img.altEn}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((p) => ({
                          ...p,
                          images: p.images.map((item, i) =>
                            i === idx ? { ...item, altEn: val } : item
                          ),
                        }));
                      }}
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[var(--jj-border)]"
                    />

                    <input
                      type="text"
                      dir="rtl"
                      placeholder="وصف الصورة (عربي)"
                      value={img.altAr}
                      onChange={(e) => {
                        const val = e.target.value;
                        setForm((p) => ({
                          ...p,
                          images: p.images.map((item, i) =>
                            i === idx ? { ...item, altAr: val } : item
                          ),
                        }));
                      }}
                      className="w-full px-2 py-1.5 text-xs bg-white border border-[var(--jj-border)]"
                    />

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveImage(idx, -1)}
                          className="p-1.5 border border-[var(--jj-border)] bg-white disabled:opacity-40 cursor-pointer"
                          aria-label="Move image up"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === form.images.length - 1}
                          onClick={() => moveImage(idx, 1)}
                          className="p-1.5 border border-[var(--jj-border)] bg-white disabled:opacity-40 cursor-pointer"
                          aria-label="Move image down"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <label className="px-2 py-1 text-xs border border-[var(--jj-border)] bg-white cursor-pointer">
                          Replace
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            className="hidden"
                            onChange={(e) => handleMultiImageUpload(e.target.files, idx)}
                          />
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="p-1.5 text-[var(--jj-danger)] border border-[var(--jj-border)] bg-white cursor-pointer"
                        aria-label="Remove image"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Sizes & Colors */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 border-t border-[var(--jj-border)] pt-6">
            {/* Sizes */}
            <div className="space-y-3">
              <h4 className="text-sm font-bold text-[var(--jj-ink)]">Available Sizes</h4>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={newSizeCode}
                  onChange={(e) => setNewSizeCode(e.target.value.toUpperCase())}
                  placeholder="Add size (e.g. XXL or 48)"
                  className="flex-1 px-3 py-2 text-xs border border-[var(--jj-border)]"
                />
                <button
                  type="button"
                  onClick={() => {
                    const code = newSizeCode.trim();
                    if (!code) return;
                    if (form.sizes.some((s) => s.sizeCode === code)) return;
                    setForm((p) => ({
                      ...p,
                      sizes: [
                        ...p.sizes,
                        { sizeCode: code, inStock: true, displayOrder: p.sizes.length },
                      ],
                    }));
                    setNewSizeCode('');
                  }}
                  className="px-3 py-2 text-xs font-medium border border-[var(--jj-border)] cursor-pointer"
                >
                  Add Size
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {form.sizes.map((size, idx) => (
                  <div
                    key={idx}
                    className="inline-flex items-center gap-2 px-3 py-1.5 border border-[var(--jj-border)] bg-[var(--jj-surface)] text-xs"
                  >
                    <span className="font-semibold">{size.sizeCode}</span>
                    <label className="inline-flex items-center gap-1 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={size.inStock}
                        onChange={(e) =>
                          setForm((p) => ({
                            ...p,
                            sizes: p.sizes.map((s, i) =>
                              i === idx ? { ...s, inStock: e.target.checked } : s
                            ),
                          }))
                        }
                      />
                      <span>Stock</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          sizes: p.sizes.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-[var(--jj-danger)] cursor-pointer"
                      aria-label={`Remove size ${size.sizeCode}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Colors */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-[var(--jj-ink)]">Colors</h4>
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      colors: [
                        ...p.colors,
                        {
                          nameEn: 'Black',
                          nameAr: 'أسود',
                          hexCode: '#141414',
                          displayOrder: p.colors.length,
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[var(--jj-border)] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Color</span>
                </button>
              </div>
              <div className="space-y-2">
                {form.colors.map((color, idx) => (
                  <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                    <input
                      type="color"
                      value={color.hexCode}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          colors: p.colors.map((c, i) =>
                            i === idx ? { ...c, hexCode: e.target.value } : c
                          ),
                        }))
                      }
                      className="col-span-2 h-9 w-full border border-[var(--jj-border)] cursor-pointer"
                    />
                    <input
                      type="text"
                      placeholder="Name (EN)"
                      value={color.nameEn}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          colors: p.colors.map((c, i) =>
                            i === idx ? { ...c, nameEn: e.target.value } : c
                          ),
                        }))
                      }
                      className="col-span-4 px-2.5 py-2 text-xs border border-[var(--jj-border)]"
                    />
                    <input
                      type="text"
                      dir="rtl"
                      placeholder="الاسم (AR)"
                      value={color.nameAr}
                      onChange={(e) =>
                        setForm((p) => ({
                          ...p,
                          colors: p.colors.map((c, i) =>
                            i === idx ? { ...c, nameAr: e.target.value } : c
                          ),
                        }))
                      }
                      className="col-span-5 px-2.5 py-2 text-xs border border-[var(--jj-border)]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          colors: p.colors.filter((_, i) => i !== idx),
                        }))
                      }
                      className="col-span-1 p-2 text-[var(--jj-danger)] cursor-pointer"
                      aria-label="Remove color"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Flexible Specifications */}
          <div className="space-y-3 border-t border-[var(--jj-border)] pt-6">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-[var(--jj-ink)]">Specifications</h4>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    specifications: [
                      ...p.specifications,
                      { labelEn: '', labelAr: '', valueEn: '', valueAr: '' },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[var(--jj-border)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Specification</span>
              </button>
            </div>

            {form.specifications.map((spec, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-9 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Label (EN)"
                  value={spec.labelEn}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      specifications: p.specifications.map((s, i) =>
                        i === idx ? { ...s, labelEn: e.target.value } : s
                      ),
                    }))
                  }
                  className="md:col-span-2 px-2.5 py-2 text-xs border border-[var(--jj-border)]"
                />
                <input
                  type="text"
                  dir="rtl"
                  placeholder="التسمية (AR)"
                  value={spec.labelAr}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      specifications: p.specifications.map((s, i) =>
                        i === idx ? { ...s, labelAr: e.target.value } : s
                      ),
                    }))
                  }
                  className="md:col-span-2 px-2.5 py-2 text-xs border border-[var(--jj-border)]"
                />
                <input
                  type="text"
                  placeholder="Value (EN)"
                  value={spec.valueEn}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      specifications: p.specifications.map((s, i) =>
                        i === idx ? { ...s, valueEn: e.target.value } : s
                      ),
                    }))
                  }
                  className="md:col-span-2 px-2.5 py-2 text-xs border border-[var(--jj-border)]"
                />
                <input
                  type="text"
                  dir="rtl"
                  placeholder="القيمة (AR)"
                  value={spec.valueAr}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      specifications: p.specifications.map((s, i) =>
                        i === idx ? { ...s, valueAr: e.target.value } : s
                      ),
                    }))
                  }
                  className="md:col-span-2 px-2.5 py-2 text-xs border border-[var(--jj-border)]"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      specifications: p.specifications.filter((_, i) => i !== idx),
                    }))
                  }
                  className="md:col-span-1 p-2 text-[var(--jj-danger)] cursor-pointer"
                  aria-label="Remove specification"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-3 pt-4 border-t border-[var(--jj-border)]">
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 text-xs font-semibold bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving Jacket...' : 'Save Jacket'}
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-3 text-xs font-medium border border-[var(--jj-border)] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Search Bar */}
      <div className="relative max-w-sm">
        <Search className="w-4 h-4 text-[var(--jj-ink-soft)] absolute top-1/2 -translate-y-1/2 start-3 pointer-events-none" />
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter products by name or SKU..."
          className="w-full ps-9 pe-3 py-2 text-sm bg-[var(--jj-bg)] border border-[var(--jj-border)]"
        />
      </div>

      {/* Products Data Grid */}
      <div className="bg-[var(--jj-bg)] border border-[var(--jj-border)] overflow-x-auto">
        <table className="w-full text-sm text-start">
          <thead className="bg-[var(--jj-surface)] border-b border-[var(--jj-border)] text-xs text-[var(--jj-ink-soft)]">
            <tr>
              <th className="py-3 px-4 text-start font-semibold">Jacket</th>
              <th className="py-3 px-4 text-start font-semibold">SKU</th>
              <th className="py-3 px-4 text-start font-semibold">Category</th>
              <th className="py-3 px-4 text-end font-semibold">Price</th>
              <th className="py-3 px-4 text-start font-semibold">Availability</th>
              <th className="py-3 px-4 text-start font-semibold">Visibility</th>
              <th className="py-3 px-4 text-end font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--jj-border)]">
            {filteredProducts.map((p) => {
              const primary = p.images?.find((i) => i.isPrimary) || p.images?.[0];
              return (
                <tr key={p.id} className="hover:bg-[var(--jj-surface)]/50">
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-12 bg-[var(--jj-surface)] border border-[var(--jj-border)] shrink-0 overflow-hidden">
                        <ResilientImage
                          src={primary?.url}
                          alt={p.nameEn}
                          aspectClassName="w-full h-full"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-[var(--jj-ink)] line-clamp-1">{p.nameEn}</p>
                        <p className="text-xs text-[var(--jj-ink-soft)] line-clamp-1">{p.nameAr}</p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 font-mono-tabular text-xs text-[var(--jj-ink-soft)]" dir="ltr">
                    {p.sku}
                  </td>
                  <td className="py-3 px-4 text-xs text-[var(--jj-ink-soft)]">
                    {p.category?.nameEn || '—'}
                  </td>
                  <td className="py-3 px-4 text-end font-semibold tabular-nums" dir="ltr">
                    {formatPriceJod(p.priceJod)}
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <button
                      type="button"
                      onClick={() => handleQuickUpdate(p, { isAvailable: !p.isAvailable })}
                      className={`font-medium underline-offset-4 hover:underline cursor-pointer ${
                        p.isAvailable ? 'text-[var(--jj-success)]' : 'text-[var(--jj-danger)]'
                      }`}
                    >
                      {p.isAvailable ? 'In Stock' : 'Unavailable'}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleQuickUpdate(p, { isPublished: !p.isPublished })}
                        title={p.isPublished ? 'Unpublish' : 'Publish'}
                        className="inline-flex items-center gap-1 px-2 py-1 border border-[var(--jj-border)] cursor-pointer"
                      >
                        {p.isPublished ? (
                          <>
                            <Eye className="w-3 h-3 text-[var(--jj-success)]" />
                            <span>Live</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3 h-3 text-[var(--jj-ink-soft)]" />
                            <span>Draft</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleQuickUpdate(p, { isFeatured: !p.isFeatured })}
                        title="Toggle Featured"
                        className={`p-1.5 border border-[var(--jj-border)] cursor-pointer ${
                          p.isFeatured ? 'bg-[var(--jj-ink)] text-white' : 'text-[var(--jj-ink-soft)]'
                        }`}
                      >
                        <Star className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-end">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => openEdit(p)}
                        className="p-2 border border-[var(--jj-border)] text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)] cursor-pointer"
                        aria-label={`Edit ${p.nameEn}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(p)}
                        className="p-2 border border-[var(--jj-border)] text-[var(--jj-danger)] hover:bg-[var(--jj-danger)] hover:text-white transition-colors cursor-pointer"
                        aria-label={`Delete ${p.nameEn}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
