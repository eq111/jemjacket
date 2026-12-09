import React, { useState } from 'react';
import { Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { CategoryRecord } from '../../types/catalog';
import { ResilientImage } from '../ui/ResilientImage';

interface AdminCategoriesTabProps {
  categories: CategoryRecord[];
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
  onConfirmDelete: (title: string, action: () => Promise<void>) => void;
}

const emptyForm = {
  slug: '',
  nameEn: '',
  nameAr: '',
  descriptionEn: '',
  descriptionAr: '',
  imageUrl: '',
  displayOrder: 0,
  isPublished: true,
};

export function AdminCategoriesTab({
  categories,
  onRefresh,
  onNotify,
  onConfirmDelete,
}: AdminCategoriesTabProps) {
  const { getIdToken } = useAuth();
  const [editingId, setEditingId] = useState<number | 'new' | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const openCreate = () => {
    setEditingId('new');
    setForm({ ...emptyForm, displayOrder: categories.length + 1 });
  };

  const openEdit = (cat: CategoryRecord) => {
    setEditingId(cat.id);
    setForm({
      slug: cat.slug,
      nameEn: cat.nameEn,
      nameAr: cat.nameAr,
      descriptionEn: cat.descriptionEn,
      descriptionAr: cat.descriptionAr,
      imageUrl: cat.imageUrl,
      displayOrder: cat.displayOrder,
      isPublished: cat.isPublished,
    });
  };

  const handleImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const token = await getIdToken();
      const body = new FormData();
      body.append('files', files[0]);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Upload failed.');
      if (data.files?.[0]?.url) {
        setForm((prev) => ({ ...prev, imageUrl: data.files[0].url }));
        onNotify('success', 'Category image uploaded.');
      }
    } catch (err: any) {
      onNotify('error', err?.message || 'Upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getIdToken();
      const isNew = editingId === 'new';
      const url = isNew ? '/api/admin/categories' : `/api/admin/categories/${editingId}`;
      const res = await fetch(url, {
        method: isNew ? 'POST' : 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          displayOrder: Number(form.displayOrder) || 0,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Unable to save category.');
      onNotify('success', isNew ? 'Category created.' : 'Category updated.');
      setEditingId(null);
      await onRefresh();
    } catch (err: any) {
      onNotify('error', err?.message || 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (cat: CategoryRecord) => {
    onConfirmDelete(
      `Delete category "${cat.nameEn}"? Products in this category will stay in the catalog unassigned.`,
      async () => {
        const token = await getIdToken();
        const res = await fetch(`/api/admin/categories/${cat.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || 'Failed to delete category.');
        }
        onNotify('success', 'Category deleted.');
        await onRefresh();
      }
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--jj-ink)]">Categories</h2>
          <p className="text-sm text-[var(--jj-ink-soft)]">
            Create and order jacket categories. Deleting a category keeps its products intact.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add Category</span>
        </button>
      </div>

      {editingId !== null && (
        <form
          onSubmit={handleSubmit}
          className="bg-[var(--jj-bg)] border border-[var(--jj-ink)] p-6 space-y-5"
        >
          <div className="flex items-center justify-between pb-3 border-b border-[var(--jj-border)]">
            <h3 className="text-base font-bold text-[var(--jj-ink)]">
              {editingId === 'new' ? 'New Category' : 'Edit Category'}
            </h3>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="p-1 text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)] cursor-pointer"
              aria-label="Close form"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[var(--jj-ink)]">Name (English)</label>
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
              <label className="block text-xs font-medium text-[var(--jj-ink)]">Name (Arabic)</label>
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
              <label className="block text-xs font-medium text-[var(--jj-ink)]">URL Slug</label>
              <input
                type="text"
                required
                dir="ltr"
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value.toLowerCase() }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)] font-mono-tabular"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[var(--jj-ink)]">Description (English)</label>
              <textarea
                rows={2}
                value={form.descriptionEn}
                onChange={(e) => setForm((p) => ({ ...p, descriptionEn: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
              />
            </div>
            <div className="space-y-1">
              <label className="block text-xs font-medium text-[var(--jj-ink)]">Description (Arabic)</label>
              <textarea
                rows={2}
                dir="rtl"
                value={form.descriptionAr}
                onChange={(e) => setForm((p) => ({ ...p, descriptionAr: e.target.value }))}
                className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
            <div className="space-y-1 md:col-span-2">
              <label className="block text-xs font-medium text-[var(--jj-ink)]">Category Image URL or Upload</label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  dir="ltr"
                  value={form.imageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, imageUrl: e.target.value }))}
                  placeholder="/uploads/... or /src/assets/..."
                  className="flex-1 px-3 py-2 text-sm border border-[var(--jj-border)]"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[var(--jj-border)] bg-[var(--jj-surface)] hover:border-[var(--jj-ink)] cursor-pointer whitespace-nowrap">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploading ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => handleImageUpload(e.target.files)}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[var(--jj-ink)]">Display Order</label>
                <input
                  type="number"
                  min={0}
                  value={form.displayOrder}
                  onChange={(e) => setForm((p) => ({ ...p, displayOrder: Number(e.target.value) }))}
                  className="w-full px-3 py-2 text-sm border border-[var(--jj-border)] tabular-nums"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-medium text-[var(--jj-ink)] pb-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm((p) => ({ ...p, isPublished: e.target.checked }))}
                />
                <span>Published</span>
              </label>
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 text-xs font-semibold bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Saving...' : 'Save Category'}
            </button>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="px-4 py-2.5 text-xs font-medium border border-[var(--jj-border)] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Categories Table */}
      <div className="bg-[var(--jj-bg)] border border-[var(--jj-border)] overflow-x-auto">
        <table className="w-full text-sm text-start">
          <thead className="bg-[var(--jj-surface)] border-b border-[var(--jj-border)] text-xs text-[var(--jj-ink-soft)]">
            <tr>
              <th className="py-3 px-4 text-start font-semibold">Category</th>
              <th className="py-3 px-4 text-start font-semibold">Slug</th>
              <th className="py-3 px-4 text-end font-semibold">Order</th>
              <th className="py-3 px-4 text-start font-semibold">Status</th>
              <th className="py-3 px-4 text-end font-semibold">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--jj-border)]">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-[var(--jj-surface)]/50">
                <td className="py-3 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-12 bg-[var(--jj-surface)] border border-[var(--jj-border)] shrink-0 overflow-hidden">
                      <ResilientImage
                        src={cat.imageUrl}
                        alt={cat.nameEn}
                        aspectClassName="w-full h-full"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div>
                      <p className="font-semibold text-[var(--jj-ink)]">{cat.nameEn}</p>
                      <p className="text-xs text-[var(--jj-ink-soft)]">{cat.nameAr}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 px-4 font-mono-tabular text-xs text-[var(--jj-ink-soft)]" dir="ltr">
                  {cat.slug}
                </td>
                <td className="py-3 px-4 text-end tabular-nums">{cat.displayOrder}</td>
                <td className="py-3 px-4 text-xs">
                  <span className={cat.isPublished ? 'text-[var(--jj-success)] font-medium' : 'text-[var(--jj-ink-soft)]'}>
                    {cat.isPublished ? 'Published' : 'Hidden'}
                  </span>
                </td>
                <td className="py-3 px-4 text-end">
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="p-2 text-[var(--jj-ink-soft)] hover:text-[var(--jj-ink)] border border-[var(--jj-border)] cursor-pointer"
                      aria-label={`Edit ${cat.nameEn}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(cat)}
                      className="p-2 text-[var(--jj-danger)] hover:bg-[var(--jj-danger)] hover:text-white border border-[var(--jj-border)] transition-colors cursor-pointer"
                      aria-label={`Delete ${cat.nameEn}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
