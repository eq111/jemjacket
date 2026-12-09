import { z } from 'zod';

const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (val) =>
      val === '' ||
      val.startsWith('/src/assets/') ||
      val.startsWith('/uploads/') ||
      /^https?:\/\//i.test(val),
    { message: 'URL must start with https://, http://, /uploads/, or /src/assets/' }
  );

export const categoryInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  nameEn: z.string().trim().min(2).max(120),
  nameAr: z.string().trim().min(2).max(120),
  descriptionEn: z.string().trim().max(500).default(''),
  descriptionAr: z.string().trim().max(500).default(''),
  imageUrl: safeUrlSchema.default(''),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean().default(true),
});

export const productImageInputSchema = z.object({
  url: safeUrlSchema.refine((v) => v.length > 0, 'Image URL is required'),
  altEn: z.string().trim().max(240).default(''),
  altAr: z.string().trim().max(240).default(''),
  angle: z.enum(['front', 'back', 'side', 'detail', 'embroidery', 'lifestyle']).default('front'),
  isPrimary: z.boolean().default(false),
  displayOrder: z.number().int().min(0).max(100).default(0),
});

export const productSizeInputSchema = z.object({
  sizeCode: z.string().trim().min(1).max(20),
  inStock: z.boolean().default(true),
  displayOrder: z.number().int().min(0).max(100).default(0),
});

export const productColorInputSchema = z.object({
  nameEn: z.string().trim().min(1).max(60),
  nameAr: z.string().trim().min(1).max(60),
  hexCode: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/, 'Invalid hex color'),
  displayOrder: z.number().int().min(0).max(100).default(0),
});

export const productSpecificationSchema = z.object({
  labelEn: z.string().trim().min(1).max(80),
  labelAr: z.string().trim().min(1).max(80),
  valueEn: z.string().trim().min(1).max(160),
  valueAr: z.string().trim().min(1).max(160),
});

export const productInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  sku: z.string().trim().min(2).max(60),
  categoryId: z.number().int().positive().nullable().optional(),
  nameEn: z.string().trim().min(2).max(160),
  nameAr: z.string().trim().min(2).max(160),
  shortDescriptionEn: z.string().trim().max(320).default(''),
  shortDescriptionAr: z.string().trim().max(320).default(''),
  fullDescriptionEn: z.string().trim().max(4000).default(''),
  fullDescriptionAr: z.string().trim().max(4000).default(''),
  materialEn: z.string().trim().max(240).default(''),
  materialAr: z.string().trim().max(240).default(''),
  priceJod: z.coerce.number().positive().max(99999),
  previousPriceJod: z.coerce.number().positive().max(99999).nullable().optional(),
  isAvailable: z.boolean().default(true),
  allowUnavailableInquiry: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  specifications: z.array(productSpecificationSchema).max(20).default([]),
  images: z.array(productImageInputSchema).max(12).default([]),
  sizes: z.array(productSizeInputSchema).max(12).default([]),
  colors: z.array(productColorInputSchema).max(12).default([]),
});

export const homepageSectionInputSchema = z.object({
  sectionKey: z.enum(['hero', 'brand_intro', 'editorial_banner', 'contact_cta']),
  headlineEn: z.string().trim().min(2).max(200),
  headlineAr: z.string().trim().min(2).max(200),
  subheadlineEn: z.string().trim().max(600).default(''),
  subheadlineAr: z.string().trim().max(600).default(''),
  ctaLabelEn: z.string().trim().max(80).default(''),
  ctaLabelAr: z.string().trim().max(80).default(''),
  secondaryCtaLabelEn: z.string().trim().max(80).default(''),
  secondaryCtaLabelAr: z.string().trim().max(80).default(''),
  imageUrl: safeUrlSchema.default(''),
  isEnabled: z.boolean().default(true),
});

export const brandValueSchema = z.object({
  titleEn: z.string().trim().min(1).max(120),
  titleAr: z.string().trim().min(1).max(120),
  bodyEn: z.string().trim().min(1).max(500),
  bodyAr: z.string().trim().min(1).max(500),
});

export const siteSettingsInputSchema = z.object({
  brandNameEn: z.string().trim().min(1).max(120),
  brandNameAr: z.string().trim().min(1).max(120),
  logoUrl: safeUrlSchema.default(''),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^[0-9]{8,16}$/, 'WhatsApp number must contain 8 to 16 digits with country code (e.g. 962790000000)'),
  instagramUrl: z
    .string()
    .trim()
    .max(300)
    .refine((val) => val === '' || /^https?:\/\//i.test(val), 'Invalid Instagram URL'),
  businessEmail: z.string().trim().email().max(160),
  locationEn: z.string().trim().min(2).max(160),
  locationAr: z.string().trim().min(2).max(160),
  defaultCurrency: z.enum(['JOD']).default('JOD'),
  defaultLanguage: z.enum(['ar', 'en']).default('ar'),
  aboutIntroEn: z.string().trim().max(2000).default(''),
  aboutIntroAr: z.string().trim().max(2000).default(''),
  aboutPhilosophyEn: z.string().trim().max(2000).default(''),
  aboutPhilosophyAr: z.string().trim().max(2000).default(''),
  aboutCraftEn: z.string().trim().max(2000).default(''),
  aboutCraftAr: z.string().trim().max(2000).default(''),
  aboutValues: z.array(brandValueSchema).max(6).default([]),
});

export const contactMessageInputSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .min(7)
    .max(24)
    .regex(/^[+0-9\s()-]{7,24}$/, 'Please enter a valid phone number'),
  message: z.string().trim().min(5).max(1500),
  locale: z.enum(['ar', 'en']).default('ar'),
  website: z.string().max(0).optional().default(''), // Honeypot field for anti-spam
});
