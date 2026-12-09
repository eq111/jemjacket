import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getDictionary } from '../i18n/messages';
import {
  CategoryRecord,
  HomepageSectionRecord,
  Locale,
  ProductRecord,
  SiteSettingsRecord,
} from '../types/catalog';

interface StorefrontContextValue {
  locale: Locale;
  setLocale: (loc: Locale) => void;
  toggleLocale: () => void;
  t: ReturnType<typeof getDictionary>;
  settings: SiteSettingsRecord | null;
  homepageSections: HomepageSectionRecord[];
  categories: CategoryRecord[];
  featuredProducts: ProductRecord[];
  loading: boolean;
  error: string | null;
  reloadBootstrap: () => Promise<void>;
}

const StorefrontContext = createContext<StorefrontContextValue | null>(null);

const LOCALE_STORAGE_KEY = 'jemjacket_locale';

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'ar';
  const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  if (stored === 'en' || stored === 'ar') return stored;
  return 'ar';
}

export function StorefrontProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(readInitialLocale);
  const [hasExplicitUserPreference, setHasExplicitUserPreference] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return stored === 'en' || stored === 'ar';
  });
  const [settings, setSettings] = useState<SiteSettingsRecord | null>(null);
  const [homepageSections, setHomepageSections] = useState<HomepageSectionRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<ProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    setHasExplicitUserPreference(true);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    }
  }, []);

  const toggleLocale = useCallback(() => {
    setLocale(locale === 'ar' ? 'en' : 'ar');
  }, [locale, setLocale]);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr';
  }, [locale]);

  const reloadBootstrap = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/public/bootstrap');
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || 'Failed to load storefront data.');
      }
      const data = await res.json();
      setSettings(data.settings || null);
      setHomepageSections(data.homepageSections || []);
      setCategories(data.categories || []);
      setFeaturedProducts(data.featuredProducts || []);
      if (!hasExplicitUserPreference && data.settings?.defaultLanguage) {
        setLocaleState(data.settings.defaultLanguage);
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to connect to catalog server.');
    } finally {
      setLoading(false);
    }
  }, [hasExplicitUserPreference]);

  useEffect(() => {
    reloadBootstrap();
  }, [reloadBootstrap]);

  const t = useMemo(() => getDictionary(locale), [locale]);

  return (
    <StorefrontContext.Provider
      value={{
        locale,
        setLocale,
        toggleLocale,
        t,
        settings,
        homepageSections,
        categories,
        featuredProducts,
        loading,
        error,
        reloadBootstrap,
      }}
    >
      {children}
    </StorefrontContext.Provider>
  );
}

export function useStorefront() {
  const ctx = useContext(StorefrontContext);
  if (!ctx) throw new Error('useStorefront must be used inside StorefrontProvider');
  return ctx;
}
