import React from 'react';
import { FolderTree, Layout, Mail, Package, Plus, Settings } from 'lucide-react';
import { AdminOverviewStats } from '../../types/catalog';

interface AdminOverviewTabProps {
  stats: AdminOverviewStats | null;
  loading: boolean;
  onNavigateTab: (tab: 'products' | 'categories' | 'homepage' | 'settings' | 'messages') => void;
  onNewProduct: () => void;
}

export function AdminOverviewTab({
  stats,
  loading,
  onNavigateTab,
  onNewProduct,
}: AdminOverviewTabProps) {
  const cards = [
    { label: 'Total Products', value: stats?.totalProducts ?? 0 },
    { label: 'Published Products', value: stats?.publishedProducts ?? 0 },
    { label: 'Draft Products', value: stats?.draftProducts ?? 0 },
    { label: 'Featured Jackets', value: stats?.featuredProducts ?? 0 },
    { label: 'Unavailable Items', value: stats?.unavailableProducts ?? 0 },
    { label: 'Categories', value: stats?.totalCategories ?? 0 },
    { label: 'Unread Inquiries', value: stats?.unreadMessages ?? 0 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[var(--jj-ink)]">Catalog Overview</h2>
          <p className="text-sm text-[var(--jj-ink-soft)]">
            Live inventory, category structure, and storefront readiness from PostgreSQL.
          </p>
        </div>
        <button
          type="button"
          onClick={onNewProduct}
          className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[var(--jj-ink)] text-white hover:bg-[var(--jj-accent)] transition-colors cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Jacket</span>
        </button>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="bg-[var(--jj-bg)] border border-[var(--jj-border)] p-5 space-y-2"
          >
            <p className="text-xs font-medium text-[var(--jj-ink-soft)]">{card.label}</p>
            {loading ? (
              <div className="h-8 w-14 bg-[var(--jj-surface)] animate-pulse" />
            ) : (
              <p className="text-2xl font-bold text-[var(--jj-ink)] tabular-nums">
                {card.value}
              </p>
            )}
          </div>
        ))}
      </div>

      {/* Quick Navigation Actions */}
      <div className="border-t border-[var(--jj-border)] pt-8 space-y-4">
        <h3 className="text-sm font-semibold text-[var(--jj-ink)]">Quick Management</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            type="button"
            onClick={() => onNavigateTab('products')}
            className="flex items-start gap-3 p-4 bg-[var(--jj-bg)] border border-[var(--jj-border)] hover:border-[var(--jj-ink)] text-start transition-colors cursor-pointer"
          >
            <Package className="w-5 h-5 text-[var(--jj-ink)] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[var(--jj-ink)]">Manage Products</p>
              <p className="text-xs text-[var(--jj-ink-soft)] mt-0.5">
                Edit jackets, pricing, sizes, and photo galleries
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('categories')}
            className="flex items-start gap-3 p-4 bg-[var(--jj-bg)] border border-[var(--jj-border)] hover:border-[var(--jj-ink)] text-start transition-colors cursor-pointer"
          >
            <FolderTree className="w-5 h-5 text-[var(--jj-ink)] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[var(--jj-ink)]">Manage Categories</p>
              <p className="text-xs text-[var(--jj-ink-soft)] mt-0.5">
                Organize collections and display order
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('homepage')}
            className="flex items-start gap-3 p-4 bg-[var(--jj-bg)] border border-[var(--jj-border)] hover:border-[var(--jj-ink)] text-start transition-colors cursor-pointer"
          >
            <Layout className="w-5 h-5 text-[var(--jj-ink)] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[var(--jj-ink)]">Homepage Content</p>
              <p className="text-xs text-[var(--jj-ink-soft)] mt-0.5">
                Update hero headline, imagery, and editorial copy
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('settings')}
            className="flex items-start gap-3 p-4 bg-[var(--jj-bg)] border border-[var(--jj-border)] hover:border-[var(--jj-ink)] text-start transition-colors cursor-pointer"
          >
            <Settings className="w-5 h-5 text-[var(--jj-ink)] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[var(--jj-ink)]">Store Settings</p>
              <p className="text-xs text-[var(--jj-ink-soft)] mt-0.5">
                Configure WhatsApp number, email, and brand details
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('messages')}
            className="flex items-start gap-3 p-4 bg-[var(--jj-bg)] border border-[var(--jj-border)] hover:border-[var(--jj-ink)] text-start transition-colors cursor-pointer"
          >
            <Mail className="w-5 h-5 text-[var(--jj-ink)] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-[var(--jj-ink)]">Contact Inquiries</p>
              <p className="text-xs text-[var(--jj-ink-soft)] mt-0.5">
                Review messages submitted through the Contact page
              </p>
            </div>
          </button>
        </div>
      </div>
    </div>
  );
}
