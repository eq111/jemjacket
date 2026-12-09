import React, { useEffect, useState } from 'react';
import { Plus, Trash2, Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { BrandValueRecord, SiteSettingsRecord } from '../../types/catalog';

interface AdminSettingsTabProps {
  settings: SiteSettingsRecord | null;
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}

export function AdminSettingsTab({
  settings,
  onRefresh,
  onNotify,
}: AdminSettingsTabProps) {
  const { getIdToken } = useAuth();
  const [form, setForm] = useState<SiteSettingsRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  if (!form) {
    return <div className="p-8 text-sm text-[var(--jj-ink-soft)]">Loading settings...</div>;
  }

  const handleLogoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploadingLogo(true);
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
      if (!res.ok) throw new Error(data.error || 'Logo upload failed.');
      if (data.files?.[0]?.url) {
        setForm((prev) => (prev ? { ...prev, logoUrl: data.files[0].url } : prev));
        onNotify('success', 'Logo uploaded. Save settings to publish.');
      }
    } catch (err: any) {
      onNotify('error', err?.message || 'Upload failed.');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Unable to save settings.');
      onNotify('success', 'Website settings updated.');
      await onRefresh();
    } catch (err: any) {
      onNotify('error', err?.message || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  const updateValueItem = (idx: number, patch: Partial<BrandValueRecord>) => {
    setForm((prev) => {
      if (!prev) return prev;
      const next = [...prev.aboutValues];
      next[idx] = { ...next[idx], ...patch };
      return { ...prev, aboutValues: next };
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div>
        <h2 className="text-xl font-bold text-[var(--jj-ink)]">Website & Business Settings</h2>
        <p className="text-sm text-[var(--jj-ink-soft)]">
          Changes take effect immediately across the public storefront and WhatsApp ordering links.
        </p>
      </div>

      {/* Identity & Channels */}
      <div className="bg-[var(--jj-bg)] border border-[var(--jj-border)] p-6 space-y-5">
        <h3 className="text-sm font-bold text-[var(--jj-ink)] border-b border-[var(--jj-border)] pb-3">
          Brand Identity & Contact Channels
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium">Brand Name (English)</label>
            <input
              type="text"
              required
              value={form.brandNameEn}
              onChange={(e) => setForm({ ...form, brandNameEn: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Brand Name (Arabic)</label>
            <input
              type="text"
              required
              dir="rtl"
              value={form.brandNameAr}
              onChange={(e) => setForm({ ...form, brandNameAr: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium">WhatsApp Business Number (Digits + Country Code)</label>
            <input
              type="text"
              required
              dir="ltr"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value.replace(/[^0-9]/g, '') })}
              placeholder="962790000000"
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)] font-mono-tabular"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Business Email</label>
            <input
              type="email"
              required
              dir="ltr"
              value={form.businessEmail}
              onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Instagram URL</label>
            <input
              type="url"
              dir="ltr"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium">Location (English)</label>
            <input
              type="text"
              required
              value={form.locationEn}
              onChange={(e) => setForm({ ...form, locationEn: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Location (Arabic)</label>
            <input
              type="text"
              required
              dir="rtl"
              value={form.locationAr}
              onChange={(e) => setForm({ ...form, locationAr: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Default Language</label>
            <select
              value={form.defaultLanguage}
              onChange={(e) => setForm({ ...form, defaultLanguage: e.target.value as 'ar' | 'en' })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)] bg-[var(--jj-bg)]"
            >
              <option value="ar">Arabic (RTL)</option>
              <option value="en">English (LTR)</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Custom Logo URL (Optional)</label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                dir="ltr"
                value={form.logoUrl}
                onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
                placeholder="Wordmark used if blank"
                className="flex-1 px-3 py-2 text-sm border border-[var(--jj-border)]"
              />
              <label className="inline-flex items-center gap-1 px-2.5 py-2 text-xs border border-[var(--jj-border)] bg-[var(--jj-surface)] cursor-pointer shrink-0">
                <Upload className="w-3.5 h-3.5" />
                <span>{uploadingLogo ? '...' : 'Upload'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleLogoUpload(e.target.files)}
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* About Page Copy */}
      <div className="bg-[var(--jj-bg)] border border-[var(--jj-border)] p-6 space-y-5">
        <h3 className="text-sm font-bold text-[var(--jj-ink)] border-b border-[var(--jj-border)] pb-3">
          About Us Page Content
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-xs font-medium">Brand Intro (English)</label>
            <textarea
              rows={3}
              value={form.aboutIntroEn}
              onChange={(e) => setForm({ ...form, aboutIntroEn: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Brand Intro (Arabic)</label>
            <textarea
              rows={3}
              dir="rtl"
              value={form.aboutIntroAr}
              onChange={(e) => setForm({ ...form, aboutIntroAr: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Brand Philosophy (English)</label>
            <textarea
              rows={3}
              value={form.aboutPhilosophyEn}
              onChange={(e) => setForm({ ...form, aboutPhilosophyEn: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Brand Philosophy (Arabic)</label>
            <textarea
              rows={3}
              dir="rtl"
              value={form.aboutPhilosophyAr}
              onChange={(e) => setForm({ ...form, aboutPhilosophyAr: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Craftsmanship (English)</label>
            <textarea
              rows={3}
              value={form.aboutCraftEn}
              onChange={(e) => setForm({ ...form, aboutCraftEn: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
          <div className="space-y-1">
            <label className="block text-xs font-medium">Craftsmanship (Arabic)</label>
            <textarea
              rows={3}
              dir="rtl"
              value={form.aboutCraftAr}
              onChange={(e) => setForm({ ...form, aboutCraftAr: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
            />
          </div>
        </div>

        {/* Values */}
        <div className="space-y-3 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold">Brand Values ({form.aboutValues.length})</span>
            {form.aboutValues.length < 6 && (
              <button
                type="button"
                onClick={() =>
                  setForm({
                    ...form,
                    aboutValues: [
                      ...form.aboutValues,
                      { titleEn: '', titleAr: '', bodyEn: '', bodyAr: '' },
                    ],
                  })
                }
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs border border-[var(--jj-border)] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Value</span>
              </button>
            )}
          </div>

          {form.aboutValues.map((val, idx) => (
            <div key={idx} className="border border-[var(--jj-border)] p-4 space-y-3 bg-[var(--jj-surface)]">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono-tabular">Value 0{idx + 1}</span>
                <button
                  type="button"
                  onClick={() =>
                    setForm({
                      ...form,
                      aboutValues: form.aboutValues.filter((_, i) => i !== idx),
                    })
                  }
                  className="text-xs text-[var(--jj-danger)] inline-flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Remove</span>
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Title (EN)"
                  value={val.titleEn}
                  onChange={(e) => updateValueItem(idx, { titleEn: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[var(--jj-border)]"
                />
                <input
                  type="text"
                  dir="rtl"
                  placeholder="Title (AR)"
                  value={val.titleAr}
                  onChange={(e) => updateValueItem(idx, { titleAr: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[var(--jj-border)]"
                />
                <textarea
                  rows={2}
                  placeholder="Body (EN)"
                  value={val.bodyEn}
                  onChange={(e) => updateValueItem(idx, { bodyEn: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[var(--jj-border)]"
                />
                <textarea
                  rows={2}
                  dir="rtl"
                  placeholder="Body (AR)"
                  value={val.bodyAr}
                  onChange={(e) => updateValueItem(idx, { bodyAr: e.target.value })}
                  className="px-3 py-2 text-xs bg-white border border-[var(--jj-border)]"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 text-xs font-semibold bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] disabled:opacity-50 cursor-pointer"
        >
          {saving ? 'Saving Settings...' : 'Save All Settings'}
        </button>
      </div>
    </form>
  );
}
