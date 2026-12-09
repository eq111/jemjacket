import React, { useState } from 'react';
import { CheckCircle2, Instagram, Mail, MapPin, MessageCircle } from 'lucide-react';
import { SeoHead } from '../components/seo/SeoHead';
import { useStorefront } from '../context/StorefrontContext';
import { buildGeneralWhatsappUrl } from '../lib/whatsapp';

export function ContactPage() {
  const { locale, t, settings } = useStorefront();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState(''); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const brandName = locale === 'ar'
    ? settings?.brandNameAr || 'جيم جاكيت'
    : settings?.brandNameEn || 'Jemjacket';

  const whatsappHref = buildGeneralWhatsappUrl(
    settings?.whatsappNumber || '962790000000',
    locale
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSent(false);
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone,
          message,
          locale,
          website,
        }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(body.error || 'Unable to send message.');
      }
      setSent(true);
      setName('');
      setPhone('');
      setMessage('');
    } catch (err: any) {
      setError(err?.message || 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead
        title={`${t.contact.title} | ${brandName}`}
        description={t.contact.subtitle}
        canonicalPath="/contact"
      />

      <div className="max-w-[1320px] mx-auto px-4 sm:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Contact Details */}
          <div className="lg:col-span-5 space-y-8">
            <div className="space-y-3">
              <p className="text-xs font-semibold tracking-wider text-[var(--jj-ink-soft)]">
                {t.contact.eyebrow}
              </p>
              <h1 className="text-3xl sm:text-4xl font-bold text-[var(--jj-ink)]">
                {t.contact.title}
              </h1>
              <p className="text-base text-[var(--jj-ink-soft)] leading-relaxed">
                {t.contact.subtitle}
              </p>
            </div>

            <div className="divide-y divide-[var(--jj-border)] border-y border-[var(--jj-border)]">
              <div className="py-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[var(--jj-ink-soft)]">
                    {t.contact.whatsappLabel}
                  </p>
                  <p className="text-sm font-semibold text-[var(--jj-ink)] font-mono-tabular" dir="ltr">
                    +{settings?.whatsappNumber || '962790000000'}
                  </p>
                </div>
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[var(--jj-accent)] text-white hover:bg-[var(--jj-accent-hover)] transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>{t.contact.whatsappAction}</span>
                </a>
              </div>

              {settings?.instagramUrl && (
                <div className="py-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[var(--jj-ink-soft)]">
                      {t.contact.instagramLabel}
                    </p>
                    <a
                      href={settings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-medium text-[var(--jj-ink)] hover:underline"
                      dir="ltr"
                    >
                      {settings.instagramUrl}
                    </a>
                  </div>
                  <Instagram className="w-4 h-4 text-[var(--jj-ink-soft)] shrink-0" />
                </div>
              )}

              {settings?.businessEmail && (
                <div className="py-5 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-medium text-[var(--jj-ink-soft)]">
                      {t.contact.emailLabel}
                    </p>
                    <a
                      href={`mailto:${settings.businessEmail}`}
                      className="text-sm font-medium text-[var(--jj-ink)] hover:underline"
                      dir="ltr"
                    >
                      {settings.businessEmail}
                    </a>
                  </div>
                  <Mail className="w-4 h-4 text-[var(--jj-ink-soft)] shrink-0" />
                </div>
              )}

              <div className="py-5 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[var(--jj-ink-soft)]">
                    {t.contact.locationLabel}
                  </p>
                  <p className="text-sm font-medium text-[var(--jj-ink)]">
                    {locale === 'ar' ? settings?.locationAr : settings?.locationEn}
                  </p>
                </div>
                <MapPin className="w-4 h-4 text-[var(--jj-ink-soft)] shrink-0" />
              </div>
            </div>
          </div>

          {/* Contact Inquiry Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="bg-[var(--jj-surface)] border border-[var(--jj-border)] p-6 sm:p-10 space-y-5"
            >
              <h2 className="text-xl font-bold text-[var(--jj-ink)]">
                {t.contact.formTitle}
              </h2>

              {/* Anti-spam honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="contact-website">Website</label>
                <input
                  id="contact-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-name" className="block text-xs font-medium text-[var(--jj-ink)]">
                  {t.contact.nameLabel}
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={100}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--jj-bg)] border border-[var(--jj-border)] text-[var(--jj-ink)]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-phone" className="block text-xs font-medium text-[var(--jj-ink)]">
                  {t.contact.phoneLabel}
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+962 79 000 0000"
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--jj-bg)] border border-[var(--jj-border)] text-[var(--jj-ink)]"
                />
              </div>

              <div className="space-y-1.5">
                <label htmlFor="contact-message" className="block text-xs font-medium text-[var(--jj-ink)]">
                  {t.contact.messageLabel}
                </label>
                <textarea
                  id="contact-message"
                  required
                  minLength={5}
                  maxLength={1500}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[var(--jj-bg)] border border-[var(--jj-border)] text-[var(--jj-ink)]"
                />
              </div>

              {error && (
                <p role="alert" className="text-xs font-medium text-[var(--jj-danger)]">
                  {error}
                </p>
              )}

              {sent && (
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--jj-success)] bg-white border border-[var(--jj-border)] p-3">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{t.contact.successMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 text-sm font-medium bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] transition-colors disabled:opacity-50 cursor-pointer"
              >
                {submitting ? t.contact.submitting : t.contact.submitButton}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
