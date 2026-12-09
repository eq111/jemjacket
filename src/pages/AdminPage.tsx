import React, { useCallback, useEffect, useState } from 'react';
import {
  ExternalLink,
  FolderTree,
  Layout,
  LayoutDashboard,
  LogOut,
  Mail,
  Package,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { AdminCategoriesTab } from '../components/admin/AdminCategoriesTab';
import { AdminHomepageTab } from '../components/admin/AdminHomepageTab';
import { AdminMessagesTab } from '../components/admin/AdminMessagesTab';
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab';
import { AdminProductsTab } from '../components/admin/AdminProductsTab';
import { AdminSettingsTab } from '../components/admin/AdminSettingsTab';
import { SeoHead } from '../components/seo/SeoHead';
import { useAuth } from '../context/AuthContext';
import { useStorefront } from '../context/StorefrontContext';
import {
  AdminOverviewStats,
  CategoryRecord,
  HomepageSectionRecord,
  ProductRecord,
  SiteSettingsRecord,
} from '../types/catalog';

type AdminTab = 'overview' | 'products' | 'categories' | 'homepage' | 'settings' | 'messages';

export function AdminPage() {
  const {
    user,
    loading: authLoading,
    isAdmin,
    canClaimInitialAdmin,
    adminProfile,
    authError,
    signInWithGoogle,
    claimInitialAdmin,
    logout,
    getIdToken,
  } = useAuth();
  const { reloadBootstrap } = useStorefront();

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [stats, setStats] = useState<AdminOverviewStats | null>(null);
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [homepageSections, setHomepageSections] = useState<HomepageSectionRecord[]>([]);
  const [settings, setSettings] = useState<SiteSettingsRecord | null>(null);
  const [dataLoading, setDataLoading] = useState(false);
  const [createProductToken, setCreateProductToken] = useState(0);

  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    action: () => Promise<void>;
    busy: boolean;
  } | null>(null);

  const notify = useCallback((type: 'success' | 'error', msg: string) => {
    setToast({ type, msg });
    window.setTimeout(() => {
      setToast((prev) => (prev?.msg === msg ? null : prev));
    }, 4000);
  }, []);

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setDataLoading(true);
    try {
      const token = await getIdToken();
      const headers = { Authorization: `Bearer ${token}` };
      const [ovRes, prodRes, catRes, hpRes, setRes] = await Promise.all([
        fetch('/api/admin/overview', { headers }),
        fetch('/api/admin/products?limit=50', { headers }),
        fetch('/api/admin/categories', { headers }),
        fetch('/api/admin/homepage', { headers }),
        fetch('/api/admin/settings', { headers }),
      ]);

      if (ovRes.ok) setStats(await ovRes.json());
      if (prodRes.ok) {
        const pd = await prodRes.json();
        setProducts(pd.items || []);
      }
      if (catRes.ok) setCategories(await catRes.json());
      if (hpRes.ok) setHomepageSections(await hpRes.json());
      if (setRes.ok) setSettings(await setRes.json());
    } catch {
      notify('error', 'Failed to refresh dashboard data.');
    } finally {
      setDataLoading(false);
    }
  }, [isAdmin, getIdToken, notify]);

  useEffect(() => {
    if (isAdmin) {
      loadAdminData();
    }
  }, [isAdmin, loadAdminData]);

  const refreshAll = async () => {
    await Promise.all([loadAdminData(), reloadBootstrap()]);
  };

  const handleConfirmDelete = (title: string, action: () => Promise<void>) => {
    setConfirmState({ title, action, busy: false });
  };

  // Force clean LTR layout inside admin workspace for structured tables/forms
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[var(--jj-surface)] flex items-center justify-center p-6" dir="ltr">
        <p className="text-sm font-medium text-[var(--jj-ink-soft)]">Verifying administrator session...</p>
      </div>
    );
  }

  // Login Gate
  if (!user) {
    return (
      <>
        <SeoHead title="Admin Sign-In | Jemjacket" description="Jemjacket Admin Portal" />
        <div className="min-h-screen bg-[var(--jj-surface)] flex items-center justify-center p-4" dir="ltr">
          <div className="w-full max-w-md bg-[var(--jj-bg)] border border-[var(--jj-border)] p-8 space-y-6">
            <div className="space-y-2">
              <p className="text-xs font-semibold tracking-wider text-[var(--jj-ink-soft)]">
                JEMJACKET STUDIO
              </p>
              <h1 className="text-2xl font-bold text-[var(--jj-ink)]">Administrator Sign-In</h1>
              <p className="text-sm text-[var(--jj-ink-soft)] leading-relaxed">
                Sign in with your authorized Google account to manage the Jemjacket product catalog, photography, and settings.
              </p>
            </div>

            {authError && (
              <div role="alert" className="p-3 text-xs font-medium text-[var(--jj-danger)] bg-[var(--jj-surface)] border border-[var(--jj-danger)]">
                {authError}
              </div>
            )}

            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full py-3 px-4 text-sm font-semibold bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] transition-colors cursor-pointer"
            >
              Sign in with Google
            </button>

            <div className="pt-4 border-t border-[var(--jj-border)] flex justify-between text-xs text-[var(--jj-ink-soft)]">
              <Link to="/" className="hover:text-[var(--jj-ink)]">
                ← Back to Storefront
              </Link>
              <span>Protected Portal</span>
            </div>
          </div>
        </div>
      </>
    );
  }

  // First-Run Initial Admin Bootstrap Claim
  if (!isAdmin && canClaimInitialAdmin) {
    return (
      <div className="min-h-screen bg-[var(--jj-surface)] flex items-center justify-center p-4" dir="ltr">
        <div className="w-full max-w-md bg-[var(--jj-bg)] border border-[var(--jj-border)] p-8 space-y-6">
          <div className="space-y-2">
            <ShieldCheck className="w-7 h-7 text-[var(--jj-accent)]" />
            <h1 className="text-2xl font-bold text-[var(--jj-ink)]">Claim Initial Admin Access</h1>
            <p className="text-sm text-[var(--jj-ink-soft)] leading-relaxed">
              No administrator has been registered in the database yet. You are signed in as{' '}
              <span className="font-semibold text-[var(--jj-ink)]">{user.email}</span>. Claim initial store ownership below—public registration will immediately lock afterward.
            </p>
          </div>

          {authError && (
            <div role="alert" className="p-3 text-xs font-medium text-[var(--jj-danger)] border border-[var(--jj-danger)]">
              {authError}
            </div>
          )}

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={claimInitialAdmin}
              className="flex-1 py-3 px-4 text-sm font-semibold bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] cursor-pointer"
            >
              Claim Admin Access
            </button>
            <button
              type="button"
              onClick={logout}
              className="py-3 px-4 text-sm font-medium border border-[var(--jj-border)] cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Unauthorized Signed-In Account
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[var(--jj-surface)] flex items-center justify-center p-4" dir="ltr">
        <div className="w-full max-w-md bg-[var(--jj-bg)] border border-[var(--jj-border)] p-8 space-y-5">
          <h1 className="text-2xl font-bold text-[var(--jj-ink)]">Access Restricted</h1>
          <p className="text-sm text-[var(--jj-ink-soft)] leading-relaxed">
            The account <span className="font-semibold text-[var(--jj-ink)]">{user.email}</span> is not authorized to administer Jemjacket.
          </p>
          {authError && <p className="text-xs text-[var(--jj-danger)]">{authError}</p>}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={logout}
              className="px-5 py-2.5 text-xs font-semibold bg-[var(--jj-ink)] text-white cursor-pointer"
            >
              Sign Out
            </button>
            <Link to="/" className="px-4 py-2.5 text-xs font-medium border border-[var(--jj-border)]">
              Return to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'homepage', label: 'Homepage', icon: Layout },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'messages', label: 'Inquiries', icon: Mail },
  ];

  return (
    <>
      <SeoHead title="Admin Dashboard | Jemjacket" description="Jemjacket Catalog Administration" />
      <div className="min-h-screen bg-[var(--jj-surface)] flex flex-col lg:flex-row" dir="ltr">
        {/* Sidebar */}
        <aside className="lg:w-64 bg-[var(--jj-bg)] border-b lg:border-b-0 lg:border-e border-[var(--jj-border)] shrink-0 flex flex-col justify-between">
          <div>
            <div className="h-16 px-6 flex items-center justify-between border-b border-[var(--jj-border)]">
              <span className="text-base font-bold tracking-tight font-display">Jemjacket Admin</span>
            </div>

            <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto" aria-label="Admin Navigation">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`flex items-center gap-2.5 px-3.5 py-2.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[var(--jj-ink)] text-white'
                        : 'text-[var(--jj-ink-soft)] hover:bg-[var(--jj-surface)] hover:text-[var(--jj-ink)]'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="hidden lg:block p-4 border-t border-[var(--jj-border)] space-y-3">
            <div className="text-xs">
              <p className="font-semibold text-[var(--jj-ink)] truncate">{adminProfile?.displayName}</p>
              <p className="text-[var(--jj-ink-soft)] truncate">{adminProfile?.email}</p>
            </div>
            <div className="flex items-center gap-2">
              <Link
                to="/"
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium border border-[var(--jj-border)] hover:border-[var(--jj-ink)]"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Storefront</span>
              </Link>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium border border-[var(--jj-border)] text-[var(--jj-danger)] hover:bg-[var(--jj-danger)] hover:text-white transition-colors cursor-pointer"
                aria-label="Sign out"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 min-w-0 flex flex-col">
          <header className="h-16 bg-[var(--jj-bg)] border-b border-[var(--jj-border)] px-6 flex items-center justify-between gap-4">
            <p className="text-xs font-medium text-[var(--jj-ink-soft)]">
              Admin Studio / <span className="text-[var(--jj-ink)] capitalize">{activeTab}</span>
            </p>
            <div className="flex items-center gap-3 lg:hidden">
              <Link to="/" className="text-xs font-medium underline">
                Storefront
              </Link>
              <button type="button" onClick={logout} className="text-xs text-[var(--jj-danger)] font-medium">
                Sign Out
              </button>
            </div>
          </header>

          <main className="flex-1 p-4 sm:p-8 max-w-[1200px] w-full">
            {activeTab === 'overview' && (
              <AdminOverviewTab
                stats={stats}
                loading={dataLoading}
                onNavigateTab={(tab) => setActiveTab(tab)}
                onNewProduct={() => {
                  setActiveTab('products');
                  setCreateProductToken((n) => n + 1);
                }}
              />
            )}

            {activeTab === 'products' && (
              <AdminProductsTab
                products={products}
                categories={categories}
                onRefresh={refreshAll}
                onNotify={notify}
                onConfirmDelete={handleConfirmDelete}
                startCreateToken={createProductToken}
              />
            )}

            {activeTab === 'categories' && (
              <AdminCategoriesTab
                categories={categories}
                onRefresh={refreshAll}
                onNotify={notify}
                onConfirmDelete={handleConfirmDelete}
              />
            )}

            {activeTab === 'homepage' && (
              <AdminHomepageTab
                sections={homepageSections}
                onRefresh={refreshAll}
                onNotify={notify}
              />
            )}

            {activeTab === 'settings' && (
              <AdminSettingsTab
                settings={settings}
                onRefresh={refreshAll}
                onNotify={notify}
              />
            )}

            {activeTab === 'messages' && (
              <AdminMessagesTab
                onNotify={notify}
                onConfirmDelete={handleConfirmDelete}
                onStatsChange={loadAdminData}
              />
            )}
          </main>
        </div>
      </div>

      {/* Toast Notification */}
      {toast && (
        <div
          role="status"
          dir="ltr"
          className={`fixed bottom-5 end-5 z-50 px-5 py-3 text-xs font-semibold text-white shadow-lg ${
            toast.type === 'error' ? 'bg-[var(--jj-danger)]' : 'bg-[var(--jj-ink)]'
          }`}
        >
          {toast.msg}
        </div>
      )}

      {/* Confirmation Modal */}
      {confirmState && (
        <div
          className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          dir="ltr"
        >
          <div className="bg-[var(--jj-bg)] border border-[var(--jj-ink)] max-w-md w-full p-6 space-y-5">
            <h3 className="text-base font-bold text-[var(--jj-ink)]">Confirm Action</h3>
            <p className="text-sm text-[var(--jj-ink-soft)]">{confirmState.title}</p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={confirmState.busy}
                onClick={() => setConfirmState(null)}
                className="px-4 py-2 text-xs font-medium border border-[var(--jj-border)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={confirmState.busy}
                onClick={async () => {
                  setConfirmState((prev) => (prev ? { ...prev, busy: true } : null));
                  try {
                    await confirmState.action();
                  } catch (err: any) {
                    notify('error', err?.message || 'Action failed.');
                  } finally {
                    setConfirmState(null);
                  }
                }}
                className="px-4 py-2 text-xs font-semibold bg-[var(--jj-danger)] text-white cursor-pointer disabled:opacity-50"
              >
                {confirmState.busy ? 'Deleting...' : 'Confirm Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
