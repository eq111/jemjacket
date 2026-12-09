export type Locale = 'ar' | 'en';

export interface CategoryRecord {
  id: number;
  slug: string;
  nameEn: string;
  nameAr: string;
  descriptionEn: string;
  descriptionAr: string;
  imageUrl: string;
  displayOrder: number;
  isPublished: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export type ImageAngle = 'front' | 'back' | 'side' | 'detail' | 'embroidery' | 'lifestyle';

export interface ProductImageRecord {
  id?: number;
  productId?: number;
  url: string;
  altEn: string;
  altAr: string;
  angle: ImageAngle;
  isPrimary: boolean;
  displayOrder: number;
}

export interface ProductSizeRecord {
  id?: number;
  productId?: number;
  sizeCode: string;
  inStock: boolean;
  displayOrder: number;
}

export interface ProductColorRecord {
  id?: number;
  productId?: number;
  nameEn: string;
  nameAr: string;
  hexCode: string;
  displayOrder: number;
}

export interface ProductSpecRecord {
  labelEn: string;
  labelAr: string;
  valueEn: string;
  valueAr: string;
}

export interface ProductRecord {
  id: number;
  slug: string;
  sku: string;
  categoryId: number | null;
  category?: CategoryRecord | null;
  nameEn: string;
  nameAr: string;
  shortDescriptionEn: string;
  shortDescriptionAr: string;
  fullDescriptionEn: string;
  fullDescriptionAr: string;
  materialEn: string;
  materialAr: string;
  priceJod: string;
  previousPriceJod: string | null;
  isAvailable: boolean;
  allowUnavailableInquiry: boolean;
  isFeatured: boolean;
  isPublished: boolean;
  specifications: ProductSpecRecord[];
  images: ProductImageRecord[];
  sizes: ProductSizeRecord[];
  colors: ProductColorRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface BrandValueRecord {
  titleEn: string;
  titleAr: string;
  bodyEn: string;
  bodyAr: string;
}

export interface SiteSettingsRecord {
  id: number;
  brandNameEn: string;
  brandNameAr: string;
  logoUrl: string;
  whatsappNumber: string;
  instagramUrl: string;
  businessEmail: string;
  locationEn: string;
  locationAr: string;
  defaultCurrency: 'JOD';
  defaultLanguage: Locale;
  aboutIntroEn: string;
  aboutIntroAr: string;
  aboutPhilosophyEn: string;
  aboutPhilosophyAr: string;
  aboutCraftEn: string;
  aboutCraftAr: string;
  aboutValues: BrandValueRecord[];
}

export interface HomepageSectionRecord {
  id?: number;
  sectionKey: 'hero' | 'brand_intro' | 'editorial_banner' | 'contact_cta';
  headlineEn: string;
  headlineAr: string;
  subheadlineEn: string;
  subheadlineAr: string;
  ctaLabelEn: string;
  ctaLabelAr: string;
  secondaryCtaLabelEn: string;
  secondaryCtaLabelAr: string;
  imageUrl: string;
  isEnabled: boolean;
}

export interface AdminOverviewStats {
  totalProducts: number;
  publishedProducts: number;
  draftProducts: number;
  featuredProducts: number;
  unavailableProducts: number;
  totalCategories: number;
  unreadMessages: number;
}

export interface ContactMessageRecord {
  id: number;
  name: string;
  phone: string;
  message: string;
  locale: Locale;
  isRead: boolean;
  createdAt: string;
}
