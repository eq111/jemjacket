import 'dotenv/config';
import { asc, desc, eq } from 'drizzle-orm';
import express, { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import {
  getAdminOverviewStats,
  getProductBySlug,
  getPublicBootstrap,
  getSitemapRecords,
  listProducts,
} from './src/db/repositories.ts';
import {
  adminUsers,
  categories,
  contactMessages,
  homepageSections,
  productColors,
  productImages,
  productSizes,
  products,
  siteSettings,
} from './src/db/schema.ts';
import { ensureSeeded } from './src/db/seed.ts';
import {
  deleteUploadedImageIfManaged,
  getStorageConfig,
  resolveSafeUploadPath,
  saveUploadedImage,
} from './src/lib/storage.ts';
import {
  categoryInputSchema,
  contactMessageInputSchema,
  homepageSectionInputSchema,
  productInputSchema,
  siteSettingsInputSchema,
} from './src/lib/validation.ts';
import {
  AuthRequest,
  createRateLimiter,
  requireAdmin,
  resolveAdminAccount,
  verifyFirebaseUser,
} from './src/middleware/auth.ts';

const app = express();
const PORT = 3000;

app.set('trust proxy', 1);
app.use(express.json({ limit: '2mb' }));

const storageConfig = getStorageConfig();
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: storageConfig.maxBytes,
    files: 8,
  },
});

const authLimiter = createRateLimiter('admin-auth', 25, 15 * 60 * 1000);
const contactLimiter = createRateLimiter('contact-form', 8, 15 * 60 * 1000);

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// Serve uploaded photography safely with path confinement
app.get('/uploads/:filename', (req, res) => {
  const safePath = resolveSafeUploadPath(req.params.filename);
  if (!safePath) {
    return res.status(400).json({ error: 'Invalid file path' });
  }
  return res.sendFile(safePath, (err) => {
    if (err && !res.headersSent) {
      res.status(404).json({ error: 'Image not found' });
    }
  });
});

// SEO: robots.txt & sitemap.xml
app.get('/robots.txt', (req, res) => {
  const baseUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
    ? process.env.APP_URL.replace(/\/$/, '')
    : `${req.protocol}://${req.get('host')}`;
  res.type('text/plain').send(
    `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nSitemap: ${baseUrl}/sitemap.xml\n`
  );
});

app.get('/sitemap.xml', async (req, res) => {
  try {
    const baseUrl = process.env.APP_URL && process.env.APP_URL !== 'MY_APP_URL'
      ? process.env.APP_URL.replace(/\/$/, '')
      : `${req.protocol}://${req.get('host')}`;
    const { publishedProducts, publishedCategories } = await getSitemapRecords();
    const staticPaths = ['/', '/shop', '/about', '/contact'];

    const urls = [
      ...staticPaths.map((p) => `<url><loc>${escapeXml(baseUrl + p)}</loc><changefreq>weekly</changefreq></url>`),
      ...publishedCategories.map(
        (c) => `<url><loc>${escapeXml(`${baseUrl}/shop?category=${encodeURIComponent(c.slug)}`)}</loc><lastmod>${c.updatedAt.toISOString()}</lastmod></url>`
      ),
      ...publishedProducts.map(
        (p) => `<url><loc>${escapeXml(`${baseUrl}/shop/${encodeURIComponent(p.slug)}`)}</loc><lastmod>${p.updatedAt.toISOString()}</lastmod></url>`
      ),
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`;
    res.type('application/xml').send(xml);
  } catch (error) {
    console.error('Sitemap generation failed:', error);
    res.status(500).type('text/plain').send('Error generating sitemap');
  }
});

// Public Storefront Endpoints
app.get('/api/public/bootstrap', async (_req, res) => {
  try {
    const data = await getPublicBootstrap();
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load storefront data.' });
  }
});

app.get('/api/public/products', async (req, res) => {
  try {
    const sortParam = req.query.sort;
    const sort =
      sortParam === 'price_asc' || sortParam === 'price_desc' ? sortParam : 'newest';

    const result = await listProducts({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      categorySlug: typeof req.query.category === 'string' ? req.query.category : undefined,
      sort,
      featuredOnly: req.query.featured === 'true',
      availableOnly: req.query.available === 'true',
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 12,
      includeUnpublished: false,
    });
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load products.' });
  }
});

app.get('/api/public/products/:slug', async (req, res) => {
  try {
    const result = await getProductBySlug(req.params.slug, false);
    if (!result) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    return res.json(result);
  } catch (error: any) {
    return res.status(500).json({ error: error.message || 'Failed to load product.' });
  }
});

app.post('/api/contact', contactLimiter, async (req, res) => {
  const parsed = contactMessageInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Please check your contact form inputs.',
    });
  }

  // Honeypot anti-spam trap: silently accept if filled by bot without persisting
  if (parsed.data.website && parsed.data.website.length > 0) {
    return res.status(201).json({ ok: true });
  }

  try {
    await ensureSeeded();
    const [created] = await db
      .insert(contactMessages)
      .values({
        name: parsed.data.name,
        phone: parsed.data.phone,
        message: parsed.data.message,
        locale: parsed.data.locale,
      })
      .returning();
    return res.status(201).json({ ok: true, id: created.id });
  } catch (error) {
    console.error('Contact message insert failed:', error);
    return res.status(500).json({ error: 'Unable to submit message right now.' });
  }
});

// Admin Auth & Bootstrap
app.get('/api/admin/auth/me', authLimiter, verifyFirebaseUser, async (req: AuthRequest, res) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  try {
    const { admin, canClaimInitialAdmin } = await resolveAdminAccount(req.user);
    return res.json({
      authenticated: true,
      isAdmin: Boolean(admin),
      canClaimInitialAdmin,
      email: req.user.email || '',
      displayName: req.user.name || req.user.email || '',
      admin,
    });
  } catch (error) {
    console.error('Failed to resolve admin status:', error);
    return res.status(500).json({ error: 'Unable to verify administrator session.' });
  }
});

app.post('/api/admin/auth/claim', authLimiter, verifyFirebaseUser, async (req: AuthRequest, res) => {
  if (!req.user || !req.user.email) {
    return res.status(400).json({ error: 'Authenticated Google account with verified email is required.' });
  }

  const configured = (process.env.ADMIN_EMAIL || '').trim();
  if (configured.length > 0) {
    return res.status(403).json({
      error: 'Administrator access is controlled by environment configuration.',
    });
  }

  try {
    const email = req.user.email.trim().toLowerCase();
    const displayName = req.user.name || email.split('@')[0] || 'Admin';

    const claimed = await db.transaction(async (tx) => {
      const existing = await tx.select().from(adminUsers).limit(1);
      if (existing.length > 0) {
        return null;
      }
      const [inserted] = await tx
        .insert(adminUsers)
        .values({
          uid: req.user!.uid,
          email,
          displayName,
          role: 'admin',
        })
        .returning();
      return inserted;
    });

    if (!claimed) {
      return res.status(403).json({
        error: 'An administrator account has already been claimed.',
      });
    }

    return res.status(201).json({ ok: true, admin: claimed });
  } catch (error) {
    console.error('Admin claim failed:', error);
    return res.status(500).json({ error: 'Unable to claim initial administrator account.' });
  }
});

// Admin Protected Routes
app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
  try {
    const stats = await getAdminOverviewStats();
    res.json(stats);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load dashboard overview.' });
  }
});

app.get('/api/admin/products', requireAdmin, async (req, res) => {
  try {
    const result = await listProducts({
      search: typeof req.query.search === 'string' ? req.query.search : undefined,
      categorySlug: typeof req.query.category === 'string' ? req.query.category : undefined,
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 50,
      includeUnpublished: true,
    });
    res.json(result);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to load admin products.' });
  }
});

app.post('/api/admin/products', requireAdmin, async (req, res) => {
  const parsed = productInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid product data.',
      issues: parsed.error.issues,
    });
  }

  const data = parsed.data;
  try {
    const created = await db.transaction(async (tx) => {
      const [product] = await tx
        .insert(products)
        .values({
          slug: data.slug,
          sku: data.sku,
          categoryId: data.categoryId ?? null,
          nameEn: data.nameEn,
          nameAr: data.nameAr,
          shortDescriptionEn: data.shortDescriptionEn,
          shortDescriptionAr: data.shortDescriptionAr,
          fullDescriptionEn: data.fullDescriptionEn,
          fullDescriptionAr: data.fullDescriptionAr,
          materialEn: data.materialEn,
          materialAr: data.materialAr,
          priceJod: data.priceJod.toFixed(2),
          previousPriceJod: data.previousPriceJod ? data.previousPriceJod.toFixed(2) : null,
          isAvailable: data.isAvailable,
          allowUnavailableInquiry: data.allowUnavailableInquiry,
          isFeatured: data.isFeatured,
          isPublished: data.isPublished,
          specifications: data.specifications,
        })
        .returning();

      if (data.images.length > 0) {
        const hasPrimary = data.images.some((i) => i.isPrimary);
        await tx.insert(productImages).values(
          data.images.map((img, idx) => ({
            productId: product.id,
            url: img.url,
            altEn: img.altEn,
            altAr: img.altAr,
            angle: img.angle,
            isPrimary: hasPrimary ? img.isPrimary : idx === 0,
            displayOrder: idx,
          }))
        );
      }

      if (data.sizes.length > 0) {
        await tx.insert(productSizes).values(
          data.sizes.map((s, idx) => ({
            productId: product.id,
            sizeCode: s.sizeCode,
            inStock: s.inStock,
            displayOrder: idx,
          }))
        );
      }

      if (data.colors.length > 0) {
        await tx.insert(productColors).values(
          data.colors.map((c, idx) => ({
            productId: product.id,
            nameEn: c.nameEn,
            nameAr: c.nameAr,
            hexCode: c.hexCode,
            displayOrder: idx,
          }))
        );
      }

      return product;
    });

    const full = await db.query.products.findFirst({
      where: eq(products.id, created.id),
      with: {
        category: true,
        images: { orderBy: [asc(productImages.displayOrder)] },
        sizes: { orderBy: [asc(productSizes.displayOrder)] },
        colors: { orderBy: [asc(productColors.displayOrder)] },
      },
    });

    return res.status(201).json(full);
  } catch (error: any) {
    if (error?.code === '23505') {
      return res.status(409).json({ error: 'A product with this slug or SKU already exists.' });
    }
    console.error('Failed to create product:', error);
    return res.status(500).json({ error: 'Unable to create product.' });
  }
});

app.put('/api/admin/products/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }

  const parsed = productInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid product data.',
      issues: parsed.error.issues,
    });
  }

  const data = parsed.data;
  try {
    const existing = await db.select({ id: products.id }).from(products).where(eq(products.id, id)).limit(1);
    if (!existing[0]) {
      return res.status(404).json({ error: 'Product not found.' });
    }

    await db.transaction(async (tx) => {
      await tx
        .update(products)
        .set({
          slug: data.slug,
          sku: data.sku,
          categoryId: data.categoryId ?? null,
          nameEn: data.nameEn,
          nameAr: data.nameAr,
          shortDescriptionEn: data.shortDescriptionEn,
          shortDescriptionAr: data.shortDescriptionAr,
          fullDescriptionEn: data.fullDescriptionEn,
          fullDescriptionAr: data.fullDescriptionAr,
          materialEn: data.materialEn,
          materialAr: data.materialAr,
          priceJod: data.priceJod.toFixed(2),
          previousPriceJod: data.previousPriceJod ? data.previousPriceJod.toFixed(2) : null,
          isAvailable: data.isAvailable,
          allowUnavailableInquiry: data.allowUnavailableInquiry,
          isFeatured: data.isFeatured,
          isPublished: data.isPublished,
          specifications: data.specifications,
          updatedAt: new Date(),
        })
        .where(eq(products.id, id));

      await tx.delete(productImages).where(eq(productImages.productId, id));
      if (data.images.length > 0) {
        const hasPrimary = data.images.some((i) => i.isPrimary);
        await tx.insert(productImages).values(
          data.images.map((img, idx) => ({
            productId: id,
            url: img.url,
            altEn: img.altEn,
            altAr: img.altAr,
            angle: img.angle,
            isPrimary: hasPrimary ? img.isPrimary : idx === 0,
            displayOrder: idx,
          }))
        );
      }

      await tx.delete(productSizes).where(eq(productSizes.productId, id));
      if (data.sizes.length > 0) {
        await tx.insert(productSizes).values(
          data.sizes.map((s, idx) => ({
            productId: id,
            sizeCode: s.sizeCode,
            inStock: s.inStock,
            displayOrder: idx,
          }))
        );
      }

      await tx.delete(productColors).where(eq(productColors.productId, id));
      if (data.colors.length > 0) {
        await tx.insert(productColors).values(
          data.colors.map((c, idx) => ({
            productId: id,
            nameEn: c.nameEn,
            nameAr: c.nameAr,
            hexCode: c.hexCode,
            displayOrder: idx,
          }))
        );
      }
    });

    const updated = await db.query.products.findFirst({
      where: eq(products.id, id),
      with: {
        category: true,
        images: { orderBy: [asc(productImages.displayOrder)] },
        sizes: { orderBy: [asc(productSizes.displayOrder)] },
        colors: { orderBy: [asc(productColors.displayOrder)] },
      },
    });

    return res.json(updated);
  } catch (error: any) {
    if (error?.code === '23505') {
      return res.status(409).json({ error: 'Another product already uses this slug or SKU.' });
    }
    console.error('Failed to update product:', error);
    return res.status(500).json({ error: 'Unable to update product.' });
  }
});

app.delete('/api/admin/products/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }
  try {
    const imgs = await db
      .select({ url: productImages.url })
      .from(productImages)
      .where(eq(productImages.productId, id));
    const [deleted] = await db.delete(products).where(eq(products.id, id)).returning();
    if (!deleted) {
      return res.status(404).json({ error: 'Product not found.' });
    }
    for (const img of imgs) {
      await deleteUploadedImageIfManaged(img.url);
    }
    return res.json({ ok: true });
  } catch (error) {
    console.error('Failed to delete product:', error);
    return res.status(500).json({ error: 'Unable to delete product.' });
  }
});

// Admin Categories
app.get('/api/admin/categories', requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(categories)
      .orderBy(asc(categories.displayOrder), asc(categories.id));
    res.json(rows);
  } catch (error) {
    console.error('Failed to fetch categories:', error);
    res.status(500).json({ error: 'Unable to load categories.' });
  }
});

app.post('/api/admin/categories', requireAdmin, async (req, res) => {
  const parsed = categoryInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid category data.',
    });
  }
  try {
    const [created] = await db.insert(categories).values(parsed.data).returning();
    return res.status(201).json(created);
  } catch (error: any) {
    if (error?.code === '23505') {
      return res.status(409).json({ error: 'A category with this slug already exists.' });
    }
    console.error('Failed to create category:', error);
    return res.status(500).json({ error: 'Unable to create category.' });
  }
});

app.put('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid category ID.' });
  }
  const parsed = categoryInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid category data.',
    });
  }
  try {
    const [updated] = await db
      .update(categories)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(categories.id, id))
      .returning();
    if (!updated) {
      return res.status(404).json({ error: 'Category not found.' });
    }
    return res.json(updated);
  } catch (error: any) {
    if (error?.code === '23505') {
      return res.status(409).json({ error: 'Another category already uses this slug.' });
    }
    console.error('Failed to update category:', error);
    return res.status(500).json({ error: 'Unable to update category.' });
  }
});

app.delete('/api/admin/categories/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid category ID.' });
  }
  try {
    const [deleted] = await db.delete(categories).where(eq(categories.id, id)).returning();
    if (!deleted) {
      return res.status(404).json({ error: 'Category not found.' });
    }
    return res.json({ ok: true });
  } catch (error) {
    console.error('Failed to delete category:', error);
    return res.status(500).json({ error: 'Unable to delete category.' });
  }
});

// Admin Homepage Sections
app.get('/api/admin/homepage', requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const rows = await db.select().from(homepageSections);
    res.json(rows);
  } catch (error) {
    console.error('Failed to fetch homepage sections:', error);
    res.status(500).json({ error: 'Unable to load homepage sections.' });
  }
});

app.put('/api/admin/homepage', requireAdmin, async (req, res) => {
  const parsed = homepageSectionInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid homepage section data.',
    });
  }
  const data = parsed.data;
  try {
    const [updated] = await db
      .insert(homepageSections)
      .values({
        ...data,
        updatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: homepageSections.sectionKey,
        set: {
          headlineEn: data.headlineEn,
          headlineAr: data.headlineAr,
          subheadlineEn: data.subheadlineEn,
          subheadlineAr: data.subheadlineAr,
          ctaLabelEn: data.ctaLabelEn,
          ctaLabelAr: data.ctaLabelAr,
          secondaryCtaLabelEn: data.secondaryCtaLabelEn,
          secondaryCtaLabelAr: data.secondaryCtaLabelAr,
          imageUrl: data.imageUrl,
          isEnabled: data.isEnabled,
          updatedAt: new Date(),
        },
      })
      .returning();
    return res.json(updated);
  } catch (error) {
    console.error('Failed to save homepage section:', error);
    return res.status(500).json({ error: 'Unable to save homepage section.' });
  }
});

// Admin Site Settings
app.get('/api/admin/settings', requireAdmin, async (_req, res) => {
  try {
    await ensureSeeded();
    const [row] = await db.select().from(siteSettings).limit(1);
    res.json(row || null);
  } catch (error) {
    console.error('Failed to fetch settings:', error);
    res.status(500).json({ error: 'Unable to load site settings.' });
  }
});

app.put('/api/admin/settings', requireAdmin, async (req, res) => {
  const parsed = siteSettingsInputSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid settings payload.',
    });
  }
  try {
    const existing = await db.select({ id: siteSettings.id }).from(siteSettings).limit(1);
    if (existing[0]) {
      const [updated] = await db
        .update(siteSettings)
        .set({ ...parsed.data, updatedAt: new Date() })
        .where(eq(siteSettings.id, existing[0].id))
        .returning();
      return res.json(updated);
    }
    const [created] = await db.insert(siteSettings).values(parsed.data).returning();
    return res.json(created);
  } catch (error) {
    console.error('Failed to save site settings:', error);
    return res.status(500).json({ error: 'Unable to save site settings.' });
  }
});

// Admin Contact Messages
app.get('/api/admin/messages', requireAdmin, async (_req, res) => {
  try {
    const rows = await db
      .select()
      .from(contactMessages)
      .orderBy(desc(contactMessages.createdAt));
    res.json(rows);
  } catch (error) {
    console.error('Failed to load contact messages:', error);
    res.status(500).json({ error: 'Unable to load contact inquiries.' });
  }
});

app.patch('/api/admin/messages/:id/read', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }
  try {
    const [updated] = await db
      .update(contactMessages)
      .set({ isRead: true })
      .where(eq(contactMessages.id, id))
      .returning();
    if (!updated) return res.status(404).json({ error: 'Message not found.' });
    return res.json(updated);
  } catch (error) {
    console.error('Failed to mark message read:', error);
    return res.status(500).json({ error: 'Unable to update message.' });
  }
});

app.delete('/api/admin/messages/:id', requireAdmin, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({ error: 'Invalid message ID.' });
  }
  try {
    const [deleted] = await db.delete(contactMessages).where(eq(contactMessages.id, id)).returning();
    if (!deleted) return res.status(404).json({ error: 'Message not found.' });
    return res.json({ ok: true });
  } catch (error) {
    console.error('Failed to delete message:', error);
    return res.status(500).json({ error: 'Unable to delete message.' });
  }
});

// Admin Multi-Image Upload
app.post('/api/admin/upload', requireAdmin, upload.array('files', 8), async (req, res) => {
  const files = req.files as Express.Multer.File[] | undefined;
  if (!files || files.length === 0) {
    return res.status(400).json({ error: 'No image files were uploaded.' });
  }
  try {
    const uploaded = [];
    for (const file of files) {
      const saved = await saveUploadedImage(file.buffer);
      uploaded.push(saved);
    }
    return res.status(201).json({ files: uploaded });
  } catch (error: any) {
    return res.status(400).json({ error: error.message || 'Image upload failed.' });
  }
});

app.use((err: any, _req: Request, res: Response, next: NextFunction) => {
  if (err instanceof multer.MulterError) {
    return res.status(400).json({ error: `Upload error: ${err.message}` });
  }
  if (err) {
    console.error('Unhandled server error:', err);
    return res.status(500).json({ error: 'An unexpected server error occurred.' });
  }
  return next();
});

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Jemjacket server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
