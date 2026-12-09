import React, { useEffect, useState } from 'react';
import { Upload } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { HomepageSectionRecord } from '../../types/catalog';

interface AdminHomepageTabProps {
  sections: HomepageSectionRecord[];
  onRefresh: () => Promise<void>;
  onNotify: (type: 'success' | 'error', msg: string) => void;
}

const SECTION_LABELS: Record<HomepageSectionRecord['sectionKey'], string> = {
  hero: 'Hero Banner',
  brand_intro: 'Brand Introduction',
  editorial_banner: 'Promotional Editorial Banner',
  contact_cta: 'Contact Call-to-Action',
};

export function AdminHomepageTab({
  sections,
  onRefresh,
  onNotify,
}: AdminHomepageTabProps) {
  const { getIdToken } = useAuth();
  const [drafts, setDrafts] = useState<HomepageSectionRecord[]>([]);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  useEffect(() => {
    setDrafts(sections);
  }, [sections]);

  const updateField = (
    key: HomepageSectionRecord['sectionKey'],
    field: keyof HomepageSectionRecord,
    value: string | boolean
  ) => {
    setDrafts((prev) =>
      prev.map((s) => (s.sectionKey === key ? { ...s, [field]: value } : s))
    );
  };

  const handleUpload = async (
    key: HomepageSectionRecord['sectionKey'],
    files: FileList | null
  ) => {
    if (!files || files.length === 0) return;
    setUploadingKey(key);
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
        updateField(key, 'imageUrl', data.files[0].url);
        onNotify('success', 'Section image uploaded. Remember to save the section.');
      }
    } catch (err: any) {
      onNotify('error', err?.message || 'Upload failed.');
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSave = async (section: HomepageSectionRecord) => {
    setSavingKey(section.sectionKey);
    try {
      const token = await getIdToken();
      const res = await fetch('/api/admin/homepage', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(section),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Failed to save section.');
      onNotify('success', `${SECTION_LABELS[section.sectionKey]} saved.`);
      await onRefresh();
    } catch (err: any) {
      onNotify('error', err?.message || 'Save failed.');
    } finally {
      setSavingKey(null);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-[var(--jj-ink)]">Homepage Sections</h2>
        <p className="text-sm text-[var(--jj-ink-soft)]">
          Customize headlines, bilingual descriptions, CTA buttons, and campaign imagery.
        </p>
      </div>

      <div className="space-y-6">
        {drafts.map((sec) => (
          <div
            key={sec.sectionKey}
            className="bg-[var(--jj-bg)] border border-[var(--jj-border)] p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[var(--jj-border)] pb-3">
              <h3 className="text-base font-bold text-[var(--jj-ink)]">
                {SECTION_LABELS[sec.sectionKey] || sec.sectionKey}
              </h3>
              <label className="inline-flex items-center gap-2 text-xs font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={sec.isEnabled}
                  onChange={(e) => updateField(sec.sectionKey, 'isEnabled', e.target.checked)}
                />
                <span>Visible on Homepage</span>
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[var(--jj-ink)]">Headline (English)</label>
                <input
                  type="text"
                  value={sec.headlineEn}
                  onChange={(e) => updateField(sec.sectionKey, 'headlineEn', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[var(--jj-ink)]">Headline (Arabic)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={sec.headlineAr}
                  onChange={(e) => updateField(sec.sectionKey, 'headlineAr', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[var(--jj-ink)]">Description (English)</label>
                <textarea
                  rows={2}
                  value={sec.subheadlineEn}
                  onChange={(e) => updateField(sec.sectionKey, 'subheadlineEn', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[var(--jj-ink)]">Description (Arabic)</label>
                <textarea
                  rows={2}
                  dir="rtl"
                  value={sec.subheadlineAr}
                  onChange={(e) => updateField(sec.sectionKey, 'subheadlineAr', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[var(--jj-ink)]">Primary CTA (EN)</label>
                <input
                  type="text"
                  value={sec.ctaLabelEn}
                  onChange={(e) => updateField(sec.sectionKey, 'ctaLabelEn', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-medium text-[var(--jj-ink)]">Primary CTA (AR)</label>
                <input
                  type="text"
                  dir="rtl"
                  value={sec.ctaLabelAr}
                  onChange={(e) => updateField(sec.sectionKey, 'ctaLabelAr', e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[var(--jj-border)]"
                />
              </div>
              <div className="space-y-1 md:col-span-2">
                <label className="block text-xs font-medium text-[var(--jj-ink)]">Section Image URL</label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    dir="ltr"
                    value={sec.imageUrl}
                    onChange={(e) => updateField(sec.sectionKey, 'imageUrl', e.target.value)}
                    className="flex-1 px-3 py-2 text-sm border border-[var(--jj-border)]"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[var(--jj-border)] bg-[var(--jj-surface)] cursor-pointer whitespace-nowrap">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{uploadingKey === sec.sectionKey ? '...' : 'Upload'}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="hidden"
                      onChange={(e) => handleUpload(sec.sectionKey, e.target.files)}
                    />
                  </label>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                disabled={savingKey === sec.sectionKey}
                onClick={() => handleSave(sec)}
                className="px-5 py-2 text-xs font-semibold bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] disabled:opacity-50 cursor-pointer"
              >
                {savingKey === sec.sectionKey ? 'Saving...' : 'Save Section'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
