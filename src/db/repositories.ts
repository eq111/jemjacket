import { and, asc, count, desc, eq, ilike, ne, or } from 'drizzle-orm';
import { db } from './index.ts';
import {
  categories,
  contactMessages,
  homepageSections,
  productColors,
  productImages,
  productSizes,
  products,
  siteSettings,
} from './schema.ts';
import { ensureSeeded } from './seed.ts';

export interface ProductQueryOptions {
  search?: string;
  categorySlug?: string;
  sort?: 'newest' | 'price_asc' | 'price_desc';
  featuredOnly?: boolean;
  availableOnly?: boolean;
  page?: number;
  limit?: number;
  includeUnpublished?: boolean;
}

export async function getPublicBootstrap() {
  try {
    await ensureSeeded();
    const [settingsRows, sectionRows, categoryRows, featuredRows] = await Promise.all([
      db.select().from(siteSettings).limit(1),
      db.select().from(homepageSections),
      db
        .select()
        .from(categories)
        .where(eq(categories.isPublished, true))
        .orderBy(asc(categories.displayOrder), asc(categories.id)),
      db.query.products.findMany({
        where: and(eq(products.isPublished, true), eq(products.isFeatured, true)),
        orderBy: [desc(products.createdAt)],
        limit: 6,
        with: {
          category: true,
          images: { orderBy: [asc(productImages.displayOrder), asc(productImages.id)] },
          sizes: { orderBy: [asc(productSizes.displayOrder), asc(productSizes.id)] },
          colors: { orderBy: [asc(productColors.displayOrder), asc(productColors.id)] },
        },
      }),
    ]);

    return {
      settings: settingsRows[0] || null,
      homepageSections: sectionRows,
      categories: categoryRows,
      featuredProducts: featuredRows,
    };
  } catch (error) {
    console.error('Database error in getPublicBootstrap:', error);
    throw new Error('Unable to load storefront data right now.', { cause: error });
  }
}

export async function listProducts(options: ProductQueryOptions) {
  try {
    await ensureSeeded();
    const page = Math.max(1, options.page || 1);
    const limit = Math.min(Math.max(1, options.limit || 12), 50);
    const offset = (page - 1) * limit;

    const conditions = [];
    if (!options.includeUnpublished) {
      conditions.push(eq(products.isPublished, true));
    }
    if (options.featuredOnly) {
      conditions.push(eq(products.isFeatured, true));
    }
    if (options.availableOnly) {
      conditions.push(eq(products.isAvailable, true));
    }
    if (options.categorySlug) {
      const cat = await db
        .select({ id: categories.id })
        .from(categories)
        .where(eq(categories.slug, options.categorySlug))
        .limit(1);
      if (!cat[0]) {
        return { items: [], total: 0, page, limit, totalPages: 1 };
      }
      conditions.push(eq(products.categoryId, cat[0].id));
    }
    if (options.search && options.search.trim().length > 0) {
      const term = `%${options.search.trim()}%`;
      conditions.push(
        or(
          ilike(products.nameEn, term),
          ilike(products.nameAr, term),
          ilike(products.sku, term)
        )!
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const orderClause =
      options.sort === 'price_asc'
        ? [asc(products.priceJod), desc(products.createdAt)]
        : options.sort === 'price_desc'
          ? [desc(products.priceJod), desc(products.createdAt)]
          : [desc(products.createdAt), desc(products.id)];

    const [{ total }] = await db
      .select({ total: count() })
      .from(products)
      .where(whereClause);

    const items = await db.query.products.findMany({
      where: whereClause,
      orderBy: orderClause,
      limit,
      offset,
      with: {
        category: true,
        images: { orderBy: [asc(productImages.displayOrder), asc(productImages.id)] },
        sizes: { orderBy: [asc(productSizes.displayOrder), asc(productSizes.id)] },
        colors: { orderBy: [asc(productColors.displayOrder), asc(productColors.id)] },
      },
    });

    return {
      items,
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  } catch (error) {
    console.error('Database error in listProducts:', error);
    throw new Error('Unable to load jacket catalog.', { cause: error });
  }
}

export async function getProductBySlug(slug: string, includeUnpublished = false) {
  try {
    await ensureSeeded();
    const product = await db.query.products.findFirst({
      where: includeUnpublished
        ? eq(products.slug, slug)
        : and(eq(products.slug, slug), eq(products.isPublished, true)),
      with: {
        category: true,
        images: { orderBy: [asc(productImages.displayOrder), asc(productImages.id)] },
        sizes: { orderBy: [asc(productSizes.displayOrder), asc(productSizes.id)] },
        colors: { orderBy: [asc(productColors.displayOrder), asc(productColors.id)] },
      },
    });

    if (!product) return null;

    const relatedConditions = [eq(products.isPublished, true), ne(products.id, product.id)];
    if (product.categoryId) {
      relatedConditions.push(eq(products.categoryId, product.categoryId));
    }

    let related = await db.query.products.findMany({
      where: and(...relatedConditions),
      orderBy: [desc(products.isFeatured), desc(products.createdAt)],
      limit: 4,
      with: {
        category: true,
        images: { orderBy: [asc(productImages.displayOrder), asc(productImages.id)] },
      },
    });

    if (related.length < 3) {
      const fallback = await db.query.products.findMany({
        where: and(eq(products.isPublished, true), ne(products.id, product.id)),
        orderBy: [desc(products.isFeatured), desc(products.createdAt)],
        limit: 4,
        with: {
          category: true,
          images: { orderBy: [asc(productImages.displayOrder), asc(productImages.id)] },
        },
      });
      const seen = new Set(related.map((r) => r.id));
      for (const item of fallback) {
        if (!seen.has(item.id) && related.length < 4) {
          related.push(item);
          seen.add(item.id);
        }
      }
    }

    return { product, related };
  } catch (error) {
    console.error('Database error in getProductBySlug:', error);
    throw new Error('Unable to load product details.', { cause: error });
  }
}

export async function getAdminOverviewStats() {
  try {
    await ensureSeeded();
    const [
      [{ totalProducts }],
      [{ publishedProducts }],
      [{ draftProducts }],
      [{ featuredProducts }],
      [{ unavailableProducts }],
      [{ totalCategories }],
      [{ unreadMessages }],
    ] = await Promise.all([
      db.select({ totalProducts: count() }).from(products),
      db.select({ publishedProducts: count() }).from(products).where(eq(products.isPublished, true)),
      db.select({ draftProducts: count() }).from(products).where(eq(products.isPublished, false)),
      db.select({ featuredProducts: count() }).from(products).where(eq(products.isFeatured, true)),
      db.select({ unavailableProducts: count() }).from(products).where(eq(products.isAvailable, false)),
      db.select({ totalCategories: count() }).from(categories),
      db.select({ unreadMessages: count() }).from(contactMessages).where(eq(contactMessages.isRead, false)),
    ]);

    return {
      totalProducts,
      publishedProducts,
      draftProducts,
      featuredProducts,
      unavailableProducts,
      totalCategories,
      unreadMessages,
    };
  } catch (error) {
    console.error('Database error in getAdminOverviewStats:', error);
    throw new Error('Unable to load dashboard metrics.', { cause: error });
  }
}

export async function getSitemapRecords() {
  try {
    await ensureSeeded();
    const [publishedProducts, publishedCategories] = await Promise.all([
      db
        .select({ slug: products.slug, updatedAt: products.updatedAt })
        .from(products)
        .where(eq(products.isPublished, true)),
      db
        .select({ slug: categories.slug, updatedAt: categories.updatedAt })
        .from(categories)
        .where(eq(categories.isPublished, true)),
    ]);
    return { publishedProducts, publishedCategories };
  } catch (error) {
    console.error('Database error in getSitemapRecords:', error);
    throw new Error('Unable to build sitemap.', { cause: error });
  }
}
