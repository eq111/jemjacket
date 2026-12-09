import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  jsonb,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';

export interface ProductSpecification {
  labelEn: string;
  labelAr: string;
  valueEn: string;
  valueAr: string;
}

export interface BrandValueItem {
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
}

export const adminUsers = pgTable('admin_users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull().unique(),
  displayName: text('display_name').default('').notNull(),
  role: text('role').default('admin').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const categories = pgTable(
  'categories',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    nameEn: text('name_en').notNull(),
    nameAr: text('name_ar').notNull(),
    descriptionEn: text('description_en').default('').notNull(),
    descriptionAr: text('description_ar').default('').notNull(),
    imageUrl: text('image_url').default('').notNull(),
    displayOrder: integer('display_order').default(0).notNull(),
    isPublished: boolean('is_published').default(true).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('categories_order_idx').on(table.displayOrder)]
);

export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    sku: text('sku').notNull().unique(),
    categoryId: integer('category_id').references(() => categories.id, {
      onDelete: 'set null',
    }),
    nameEn: text('name_en').notNull(),
    nameAr: text('name_ar').notNull(),
    shortDescriptionEn: text('short_description_en').default('').notNull(),
    shortDescriptionAr: text('short_description_ar').default('').notNull(),
    fullDescriptionEn: text('full_description_en').default('').notNull(),
    fullDescriptionAr: text('full_description_ar').default('').notNull(),
    materialEn: text('material_en').default('').notNull(),
    materialAr: text('material_ar').default('').notNull(),
    priceJod: numeric('price_jod', { precision: 10, scale: 2 }).notNull(),
    previousPriceJod: numeric('previous_price_jod', { precision: 10, scale: 2 }),
    isAvailable: boolean('is_available').default(true).notNull(),
    allowUnavailableInquiry: boolean('allow_unavailable_inquiry').default(false).notNull(),
    isFeatured: boolean('is_featured').default(false).notNull(),
    isPublished: boolean('is_published').default(true).notNull(),
    specifications: jsonb('specifications')
      .$type<ProductSpecification[]>()
      .default([])
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('products_category_idx').on(table.categoryId),
    index('products_published_featured_idx').on(table.isPublished, table.isFeatured),
  ]
);

export const productImages = pgTable(
  'product_images',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    url: text('url').notNull(),
    altEn: text('alt_en').default('').notNull(),
    altAr: text('alt_ar').default('').notNull(),
    angle: text('angle').default('front').notNull(),
    isPrimary: boolean('is_primary').default(false).notNull(),
    displayOrder: integer('display_order').default(0).notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('product_images_product_idx').on(table.productId, table.displayOrder)]
);

export const productSizes = pgTable(
  'product_sizes',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    sizeCode: text('size_code').notNull(),
    inStock: boolean('in_stock').default(true).notNull(),
    displayOrder: integer('display_order').default(0).notNull(),
  },
  (table) => [index('product_sizes_product_idx').on(table.productId, table.displayOrder)]
);

export const productColors = pgTable(
  'product_colors',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    nameEn: text('name_en').notNull(),
    nameAr: text('name_ar').notNull(),
    hexCode: text('hex_code').notNull(),
    displayOrder: integer('display_order').default(0).notNull(),
  },
  (table) => [index('product_colors_product_idx').on(table.productId, table.displayOrder)]
);

export const siteSettings = pgTable('site_settings', {
  id: serial('id').primaryKey(),
  brandNameEn: text('brand_name_en').default('Jemjacket').notNull(),
  brandNameAr: text('brand_name_ar').default('جيم جاكيت').notNull(),
  logoUrl: text('logo_url').default('').notNull(),
  whatsappNumber: text('whatsapp_number').default('962790000000').notNull(),
  instagramUrl: text('instagram_url').default('https://instagram.com/jemjacket.jo').notNull(),
  businessEmail: text('business_email').default('studio@jemjacket.jo').notNull(),
  locationEn: text('location_en').default('Amman, Jordan').notNull(),
  locationAr: text('location_ar').default('عمّان، الأردن').notNull(),
  defaultCurrency: text('default_currency').default('JOD').notNull(),
  defaultLanguage: text('default_language').default('ar').notNull(),
  aboutIntroEn: text('about_intro_en').default('').notNull(),
  aboutIntroAr: text('about_intro_ar').default('').notNull(),
  aboutPhilosophyEn: text('about_philosophy_en').default('').notNull(),
  aboutPhilosophyAr: text('about_philosophy_ar').default('').notNull(),
  aboutCraftEn: text('about_craft_en').default('').notNull(),
  aboutCraftAr: text('about_craft_ar').default('').notNull(),
  aboutValues: jsonb('about_values')
    .$type<BrandValueItem[]>()
    .default([])
    .notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const homepageSections = pgTable('homepage_sections', {
  id: serial('id').primaryKey(),
  sectionKey: text('section_key').notNull().unique(),
  headlineEn: text('headline_en').notNull(),
  headlineAr: text('headline_ar').notNull(),
  subheadlineEn: text('subheadline_en').default('').notNull(),
  subheadlineAr: text('subheadline_ar').default('').notNull(),
  ctaLabelEn: text('cta_label_en').default('').notNull(),
  ctaLabelAr: text('cta_label_ar').default('').notNull(),
  secondaryCtaLabelEn: text('secondary_cta_label_en').default('').notNull(),
  secondaryCtaLabelAr: text('secondary_cta_label_ar').default('').notNull(),
  imageUrl: text('image_url').default('').notNull(),
  isEnabled: boolean('is_enabled').default(true).notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  phone: text('phone').notNull(),
  message: text('message').notNull(),
  locale: text('locale').default('ar').notNull(),
  isRead: boolean('is_read').default(false).notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const categoriesRelations = relations(categories, ({ many }) => ({
  products: many(products),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, {
    fields: [products.categoryId],
    references: [categories.id],
  }),
  images: many(productImages),
  sizes: many(productSizes),
  colors: many(productColors),
}));

export const productImagesRelations = relations(productImages, ({ one }) => ({
  product: one(products, {
    fields: [productImages.productId],
    references: [products.id],
  }),
}));

export const productSizesRelations = relations(productSizes, ({ one }) => ({
  product: one(products, {
    fields: [productSizes.productId],
    references: [products.id],
  }),
}));

export const productColorsRelations = relations(productColors, ({ one }) => ({
  product: one(products, {
    fields: [productColors.productId],
    references: [products.id],
  }),
}));
