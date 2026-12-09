import { count } from 'drizzle-orm';
import { db } from './index.ts';
import {
  categories,
  homepageSections,
  productColors,
  productImages,
  productSizes,
  products,
  siteSettings,
} from './schema.ts';

let seedPromise: Promise<void> | null = null;

const IMAGES = {
  hero: '/src/assets/images/hero_jemjacket_editorial_1796791979514.jpg',
  atelier: '/src/assets/images/editorial_atelier_banner_1796791980127.jpg',
  leather: '/src/assets/images/jacket_leather_obsidian_1796791980138.jpg',
  varsity: '/src/assets/images/jacket_varsity_amman_1796791980333.jpg',
  bomber: '/src/assets/images/jacket_bomber_desert_1796791980745.jpg',
  denim: '/src/assets/images/jacket_denim_raw_1796791981335.jpg',
};

export async function ensureSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runSeedIfEmpty().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

async function runSeedIfEmpty(): Promise<void> {
  const [{ total: settingsCount }] = await db.select({ total: count() }).from(siteSettings);
  if (settingsCount === 0) {
    await db.insert(siteSettings).values({
      brandNameEn: 'Jemjacket',
      brandNameAr: 'جيم جاكيت',
      logoUrl: '',
      whatsappNumber: '962790000000',
      instagramUrl: 'https://instagram.com/jemjacket.jo',
      businessEmail: 'studio@jemjacket.jo',
      locationEn: 'Amman, Jordan',
      locationAr: 'عمّان، الأردن',
      defaultCurrency: 'JOD',
      defaultLanguage: 'ar',
      aboutIntroEn:
        'Replaceable Brand Intro: Jemjacket is a Jordan-based outerwear house focused on structured silhouettes, durable textiles, and versatile everyday layering built for Amman winters and transitional evenings.',
      aboutIntroAr:
        'مقدمة العلامة التجارية (نص قابل للتعديل): جيم جاكيت علامة أردنية متخصصة في الجاكيتات المعاصرة، تجمع بين القصّات الهندسية الدقيقة والخامات المتينة لتناسب أجواء عمّان وإطلالاتك اليومية.',
      aboutPhilosophyEn:
        'Replaceable Philosophy: Rather than chasing fleeting seasonal trends, each piece is curated around clean proportions, tactile fabrics, and effortless wearability from morning commutes to late-night outings.',
      aboutPhilosophyAr:
        'فلسفة العلامة (نص قابل للتعديل): بدلاً من ملاحقة الصيحات العابرة، نركّز في كل قطعة على توازن القصّة وجودة الملمس وسهولة التنسيق من ساعات الصباح وحتى المساء.',
      aboutCraftEn:
        'Replaceable Craftsmanship Note: Every jacket in our catalog is selected or tailored with close attention to hardware weight, seam reinforcement, lining breathability, and balanced shoulder structure.',
      aboutCraftAr:
        'الحرفية والجودة (نص قابل للتعديل): يتم اختيار وتجهيز كل جاكيت في مجموعتنا بعناية فائقة لتفاصيل السحّابات المعدنية، متانة الخياطة، تهوية البطانة، وثبات تصميم الأكتاف.',
      aboutValues: [
        {
          titleEn: 'Honest Materials',
          titleAr: 'خامات مختارة بعناية',
          bodyEn: 'Sample Value: Heavyweight wool blends, supple leathers, dense cotton twills, and reliable brushed hardware.',
          bodyAr: 'قيمة تجريبية: صوف ثقيل، جلد طبيعي مرن، أقمشة قطنية متماسكة، وإكسسوارات معدنية متينة.',
        },
        {
          titleEn: 'Tailored Fit in Jordan',
          titleAr: 'قصّات عملية للسوق الأردني',
          bodyEn: 'Sample Value: Proportions tested for comfortable layering across mild autumn days and crisp winter nights.',
          bodyAr: 'قيمة تجريبية: مقاسات مدروسة توفر الراحة والانسيابية في مختلف الأوقات والمواسم.',
        },
        {
          titleEn: 'Direct Personal Service',
          titleAr: 'تواصل مباشر ومخصص',
          bodyEn: 'Sample Value: One-on-one sizing guidance and order coordination directly through WhatsApp in Amman and all governorates.',
          bodyAr: 'قيمة تجريبية: استشارة فورية لاختيار المقاس المناسب وتنسيق الطلب مباشرة عبر واتساب في عمّان وكافة المحافظات.',
        },
      ],
    });
  }

  const [{ total: sectionsCount }] = await db.select({ total: count() }).from(homepageSections);
  if (sectionsCount === 0) {
    await db.insert(homepageSections).values([
      {
        sectionKey: 'hero',
        headlineEn: 'Architectural Outerwear, Built for the Streets of Amman',
        headlineAr: 'جاكيتات بتصميم معماري متقن، صُنعت لإطلالات عمّان المعاصرة',
        subheadlineEn:
          'Explore curated leather moto, heavyweight varsity, technical bomber, and raw selvedge denim jackets—ordered directly with personal sizing support on WhatsApp.',
        subheadlineAr:
          'اكتشف تشكيلتنا المختارة من جاكيتات الجلد، الفارسيتي، البومبر، والدنيم الخام — مع تنسيق مباشر للطلب والمقاس عبر واتساب.',
        ctaLabelEn: 'Explore Collection',
        ctaLabelAr: 'استكشف التشكيلة',
        secondaryCtaLabelEn: 'Contact Us',
        secondaryCtaLabelAr: 'تواصل معنا',
        imageUrl: IMAGES.hero,
        isEnabled: true,
      },
      {
        sectionKey: 'brand_intro',
        headlineEn: 'Form, Weight, and Everyday Confidence',
        headlineAr: 'توازن القصّة، متانة الخامة، وحضور واثق كل يوم',
        subheadlineEn:
          'Jemjacket focuses exclusively on outerwear. From full-grain leather to structured wool and technical twill, every silhouette is vetted for lasting fit and clean proportions.',
        subheadlineAr:
          'تركّز جيم جاكيت بشكل كامل على عالم الجاكيتات. من الجلد المتين إلى الصوف المهيكل وأقمشة النايلون التقنية، ننتقي كل تصميم بعناية ليمنحك مظهرًا متماسكًا يدوم طويلاً.',
        ctaLabelEn: 'Our Brand Story',
        ctaLabelAr: 'تعرّف على قصتنا',
        secondaryCtaLabelEn: '',
        secondaryCtaLabelAr: '',
        imageUrl: IMAGES.atelier,
        isEnabled: true,
      },
      {
        sectionKey: 'editorial_banner',
        headlineEn: 'Precision Hardware. Unhurried Silhouettes.',
        headlineAr: 'تفاصيل معدنية دقيقة وقصّات لا تتقيّد بموسم',
        subheadlineEn:
          'Every piece in the Jemjacket catalog can be reserved or inquired about directly via WhatsApp with guidance on measurements and delivery across Jordan.',
        subheadlineAr:
          'يمكنك الاستفسار عن أي قطعة في متجر جيم جاكيت وحجزها مباشرة عبر واتساب مع مساعدة فورية في تحديد المقاس والتوصيل داخل الأردن.',
        ctaLabelEn: 'Browse Full Catalog',
        ctaLabelAr: 'تصفح الكتالوج الكامل',
        secondaryCtaLabelEn: '',
        secondaryCtaLabelAr: '',
        imageUrl: IMAGES.atelier,
        isEnabled: true,
      },
      {
        sectionKey: 'contact_cta',
        headlineEn: 'Need Sizing Advice or Delivery Details in Jordan?',
        headlineAr: 'هل تحتاج مساعدة في اختيار المقاس أو معرفة تفاصيل التوصيل في الأردن؟',
        subheadlineEn:
          'Message our team directly on WhatsApp or follow our latest drops on Instagram. Same-day response from our Amman studio.',
        subheadlineAr:
          'راسل فريقنا مباشرة عبر واتساب أو تابع أحدث الإصدارات على إنستغرام. استجابة سريعة من استوديو جيم جاكيت في عمّان.',
        ctaLabelEn: 'Chat on WhatsApp',
        ctaLabelAr: 'تحدث عبر واتساب',
        secondaryCtaLabelEn: 'Contact Page',
        secondaryCtaLabelAr: 'صفحة التواصل',
        imageUrl: '',
        isEnabled: true,
      },
    ]);
  }

  const [{ total: catCount }] = await db.select({ total: count() }).from(categories);
  if (catCount === 0) {
    const insertedCategories = await db
      .insert(categories)
      .values([
        {
          slug: 'leather-jackets',
          nameEn: 'Leather Jackets',
          nameAr: 'جاكيتات الجلد',
          descriptionEn: 'Structured moto and minimalist blouson silhouettes in supple full-grain and matte finishes.',
          descriptionAr: 'جاكيتات موتو وبلاوزون بلمسات جلدية متينة وتشطيبات مطفية أنيقة.',
          imageUrl: IMAGES.leather,
          displayOrder: 1,
          isPublished: true,
        },
        {
          slug: 'varsity-jackets',
          nameEn: 'Varsity Jackets',
          nameAr: 'جاكيتات الفارسيتي',
          descriptionEn: 'Heavyweight Melton wool bodies paired with contrast sleeves and tonal ribbing.',
          descriptionAr: 'تصاميم صوف ثقيلة بأكمام متباينة وحياكة محكمة مستوحاة من الستريت وير المعاصر.',
          imageUrl: IMAGES.varsity,
          displayOrder: 2,
          isPublished: true,
        },
        {
          slug: 'bomber-jackets',
          nameEn: 'Bomber Jackets',
          nameAr: 'جاكيتات البومبر',
          descriptionEn: 'Technical nylon twill and insulated flight jackets designed for versatile layering.',
          descriptionAr: 'جاكيتات بومبر عملية من النايلون التقني والقطن المبطن للإطلالات اليومية.',
          imageUrl: IMAGES.bomber,
          displayOrder: 3,
          isPublished: true,
        },
        {
          slug: 'denim-jackets',
          nameEn: 'Denim Jackets',
          nameAr: 'جاكيتات الدنيم',
          descriptionEn: 'Raw selvedge and washed heavyweight cotton denim truckers with tailored hardware.',
          descriptionAr: 'جاكيتات دنيم خام ومغسولة بأوزان ثقيلة وقصّات هندسية متقنة.',
          imageUrl: IMAGES.denim,
          displayOrder: 4,
          isPublished: true,
        },
        {
          slug: 'custom-designs',
          nameEn: 'Custom Designs',
          nameAr: 'تصاميم خاصة',
          descriptionEn: 'Limited-batch outerwear editions and bespoke color-block studio releases.',
          descriptionAr: 'إصدارات محدودة وتصاميم حصرية من استوديو جيم جاكيت.',
          imageUrl: IMAGES.hero,
          displayOrder: 5,
          isPublished: true,
        },
      ])
      .returning();

    const catMap = new Map(insertedCategories.map((c) => [c.slug, c.id]));

    const sampleProducts = [
      {
        slug: 'obsidian-moto-leather-jacket',
        sku: 'JJ-LTH-001',
        categoryId: catMap.get('leather-jackets') ?? null,
        nameEn: 'Obsidian Moto Leather Jacket (Sample)',
        nameAr: 'جاكيت موتو جلد أوبسيديان (عينة)',
        shortDescriptionEn: 'Asymmetric matte black calfskin moto silhouette with ribbed shoulder articulation.',
        shortDescriptionAr: 'جاكيت جلد أسود مطفي بقصّة موتو كلاسيكية وتفاصيل أكتاف مبطنة.',
        fullDescriptionEn:
          'Sample Product Description: Crafted with a structured asymmetric front zip, reinforced shoulder ribbing, and brushed gunmetal hardware. Lined in breathable matte viscose twill for comfortable wearing over knitwear or tees.',
        fullDescriptionAr:
          'وصف منتج تجريبي: يتميز بسحّاب أمامي مائل، وتفاصيل خياطة بارزة على الأكتاف، وإكسسوارات معدنية بلون الرصاص المطفي مع بطانة داخلية مريحة تسمح بالتهوية.',
        materialEn: '100% Full-Grain Matte Calfskin · Viscose Twill Lining',
        materialAr: 'جلد طبيعي مطفي 100% · بطانة فسكوز ناعمة',
        priceJod: '145.00',
        previousPriceJod: '170.00',
        isAvailable: true,
        allowUnavailableInquiry: false,
        isFeatured: true,
        isPublished: true,
        specifications: [
          { labelEn: 'Fit', labelAr: 'القصّة', valueEn: 'Structured Regular', valueAr: 'قصّة متوازنة مهيكلة' },
          { labelEn: 'Hardware', labelAr: 'السحّابات', valueEn: 'Brushed Gunmetal YKK', valueAr: 'معدن مطفي عالي التحمل' },
          { labelEn: 'Care', labelAr: 'العناية', valueEn: 'Specialist Leather Clean', valueAr: 'تنظيف متخصص للجلد' },
        ],
        images: [
          { url: IMAGES.leather, altEn: 'Obsidian Moto Leather Jacket front studio view', altAr: 'جاكيت موتو جلد أوبسيديان - الواجهة الأمامية', angle: 'front' as const, isPrimary: true, displayOrder: 0 },
          { url: IMAGES.hero, altEn: 'Obsidian Moto Leather Jacket worn editorial view', altAr: 'جاكيت موتو جلد أوبسيديان - إطلالة خارجية', angle: 'lifestyle' as const, isPrimary: false, displayOrder: 1 },
          { url: IMAGES.atelier, altEn: 'Studio garment rack detail', altAr: 'تفاصيل من استوديو جيم جاكيت', angle: 'detail' as const, isPrimary: false, displayOrder: 2 },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [
          { nameEn: 'Obsidian Black', nameAr: 'أسود مطفي', hexCode: '#141414' },
        ],
      },
      {
        slug: 'amman-wool-varsity-jacket',
        sku: 'JJ-VRS-002',
        categoryId: catMap.get('varsity-jackets') ?? null,
        nameEn: 'Amman Heritage Wool Varsity (Sample)',
        nameAr: 'جاكيت فارسيتي عمّان الصوفي (عينة)',
        shortDescriptionEn: 'Heavyweight charcoal Melton wool body with warm stone-cream sleeves and striped knit trim.',
        shortDescriptionAr: 'جسم من الصوف الثقيل باللون الفحمي مع أكمام كريمية وحواف محبوكة.',
        fullDescriptionEn:
          'Sample Product Description: Built with 620gsm wool-blend torso paneling, contrast pebbled leather sleeves, custom chest chenille crest, and snap-button storm placket.',
        fullDescriptionAr:
          'وصف منتج تجريبي: مصنوع من مزيج صوف ثقيل الوزن مع أكمام جلدية بلون كريمي دافئ، وتطريز بارز على الصدر مع أزرار كبس معدنية متينة.',
        materialEn: '80% Melton Wool, 20% Nylon · Contrast Leather Sleeves',
        materialAr: '80% صوف ميلتون، 20% نايلون · أكمام جلد متباينة',
        priceJod: '95.00',
        previousPriceJod: '115.00',
        isAvailable: true,
        allowUnavailableInquiry: false,
        isFeatured: true,
        isPublished: true,
        specifications: [
          { labelEn: 'Fit', labelAr: 'القصّة', valueEn: 'Slightly Boxy Streetwear', valueAr: 'قصّة ستريت وير مريحة' },
          { labelEn: 'Pockets', labelAr: 'الجيوب', valueEn: '2 Welt Front + 1 Interior', valueAr: 'جيبان أماميان + جيب داخلي' },
          { labelEn: 'Warmth', labelAr: 'الدفء', valueEn: 'Heavy Winter Layer', valueAr: 'مناسب لأجواء الشتاء الباردة' },
        ],
        images: [
          { url: IMAGES.varsity, altEn: 'Amman Heritage Wool Varsity front view', altAr: 'جاكيت فارسيتي عمّان - الواجهة الأمامية', angle: 'front' as const, isPrimary: true, displayOrder: 0 },
          { url: IMAGES.atelier, altEn: 'Varsity jackets on studio rail', altAr: 'جاكيتات الفارسيتي على الحامل في الاستوديو', angle: 'lifestyle' as const, isPrimary: false, displayOrder: 1 },
        ],
        sizes: ['S', 'M', 'L', 'XL', 'XXL'],
        colors: [
          { nameEn: 'Charcoal / Cream', nameAr: 'فحمي / كريمي', hexCode: '#36383B' },
          { nameEn: 'Deep Espresso', nameAr: 'بني داكن', hexCode: '#3B2C26' },
        ],
      },
      {
        slug: 'desert-olive-ma1-bomber',
        sku: 'JJ-BMB-003',
        categoryId: catMap.get('bomber-jackets') ?? null,
        nameEn: 'Desert Olive Flight Bomber (Sample)',
        nameAr: 'جاكيت بومبر زيتوني صحراوي (عينة)',
        shortDescriptionEn: 'Water-repellent Japanese nylon twill flight bomber with sculpted sleeve utility pocket.',
        shortDescriptionAr: 'جاكيت بومبر من النايلون الياباني المقاوم للماء مع جيب عملي على الكم.',
        fullDescriptionEn:
          'Sample Product Description: Clean architectural take on the classic MA-1 silhouette. Features matte-finish water-repellent twill, two-way center zip, and lightly padded insulated lining.',
        fullDescriptionAr:
          'وصف منتج تجريبي: إعادة صياغة حديثة لتصميم البومبر الكلاسيكي بقماش نايلون ياباني طارد للماء، وسحّاب ثنائي الاتجاه، وبطانة خفيفة دافئة.',
        materialEn: '100% High-Density Nylon Twill · Poly-Fill Insulation',
        materialAr: '100% نايلون تويل عالي الكثافة · حشوة عازلة خفيفة',
        priceJod: '78.00',
        previousPriceJod: null,
        isAvailable: true,
        allowUnavailableInquiry: false,
        isFeatured: true,
        isPublished: true,
        specifications: [
          { labelEn: 'Weather', labelAr: 'مقاومة الطقس', valueEn: 'Water-Repellent & Windproof', valueAr: 'مقاوم للرياح والرذاذ' },
          { labelEn: 'Closure', labelAr: 'الإغلاق', valueEn: 'Two-Way Matte Zip', valueAr: 'سحّاب معدني مزدوج' },
        ],
        images: [
          { url: IMAGES.bomber, altEn: 'Desert Olive Flight Bomber front studio view', altAr: 'جاكيت بومبر زيتوني - الواجهة الأمامية', angle: 'front' as const, isPrimary: true, displayOrder: 0 },
          { url: IMAGES.atelier, altEn: 'Olive bombers hanging on steel studio rail', altAr: 'جاكيتات البومبر في استوديو جيم جاكيت', angle: 'detail' as const, isPrimary: false, displayOrder: 1 },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [
          { nameEn: 'Desert Olive', nameAr: 'زيتوني صحراوي', hexCode: '#6E7358' },
          { nameEn: 'Matte Onyx', nameAr: 'أسود داكن', hexCode: '#1E1F21' },
        ],
      },
      {
        slug: 'raw-indigo-pleated-denim-trucker',
        sku: 'JJ-DNM-004',
        categoryId: catMap.get('denim-jackets') ?? null,
        nameEn: 'Raw Selvedge Pleated Trucker (Sample)',
        nameAr: 'جاكيت دنيم خام بطيّات أمامية (عينة)',
        shortDescriptionEn: '14oz deep indigo-black selvedge denim trucker with Type-II front pleats and bronze rivets.',
        shortDescriptionAr: 'جاكيت دنيم ثقيل بوزن 14 أونصة بلون نيلي داكن مع طيّات أمامية وأزرار برونزية.',
        fullDescriptionEn:
          'Sample Product Description: Unwashed 14oz selvedge denim built to mold to its wearer over time. Features twin pleated front panels, dual chest flap pockets, and antique bronze shank buttons.',
        fullDescriptionAr:
          'وصف منتج تجريبي: دنيم خام بوزن ثقيل يتكيّف مع حركة الجسم مع مرور الوقت، مزود بطيّات أمامية مزدوجة وجيوب صدرية وأزرار برونزية عتيقة.',
        materialEn: '100% 14oz Cotton Selvedge Denim',
        materialAr: '100% قطن دنيم سيلفيدج 14 أونصة',
        priceJod: '68.00',
        previousPriceJod: null,
        isAvailable: true,
        allowUnavailableInquiry: false,
        isFeatured: true,
        isPublished: true,
        specifications: [
          { labelEn: 'Fabric Weight', labelAr: 'وزن القماش', valueEn: '14 oz / sq yd', valueAr: '14 أونصة' },
          { labelEn: 'Hardware', labelAr: 'الأزرار', valueEn: 'Matte Antique Bronze', valueAr: 'برونز مطفي' },
        ],
        images: [
          { url: IMAGES.denim, altEn: 'Raw Selvedge Pleated Trucker front studio view', altAr: 'جاكيت دنيم خام - الواجهة الأمامية', angle: 'front' as const, isPrimary: true, displayOrder: 0 },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [
          { nameEn: 'Raw Indigo-Black', nameAr: 'نيلي داكن خام', hexCode: '#1D2633' },
        ],
      },
      {
        slug: 'monolith-cropped-leather-blouson',
        sku: 'JJ-LTH-005',
        categoryId: catMap.get('leather-jackets') ?? null,
        nameEn: 'Monolith Minimal Leather Blouson (Sample)',
        nameAr: 'جاكيت جلد مونوليث البسيط (عينة)',
        shortDescriptionEn: 'Clean collarless-inspired snap collar leather blouson with concealed zip pockets.',
        shortDescriptionAr: 'جاكيت جلد بتصميم انسيابي بسيط وجيوب جانبية مخفية.',
        fullDescriptionEn:
          'Sample Product Description: Pared-back leather jacket prioritizing clean lines and minimal hardware clutter. Designed for smart-casual evening wear.',
        fullDescriptionAr:
          'وصف منتج تجريبي: تصميم جلدي هادئ يركز على بساطة الخطوط وجودة الخامة، مثالي للإطلالات المسائية الأنيقة.',
        materialEn: 'Soft-Tumbled Lambskin Leather · Satin Lining',
        materialAr: 'جلد طبيعي ناعم · بطانة ساتان مريحة',
        priceJod: '132.00',
        previousPriceJod: null,
        isAvailable: true,
        allowUnavailableInquiry: false,
        isFeatured: false,
        isPublished: true,
        specifications: [
          { labelEn: 'Fit', labelAr: 'القصّة', valueEn: 'Tailored Cropped', valueAr: 'قصّة قصيرة متناسقة' },
        ],
        images: [
          { url: IMAGES.hero, altEn: 'Monolith Leather Blouson lifestyle shot', altAr: 'جاكيت جلد مونوليث - إطلالة خارجية', angle: 'lifestyle' as const, isPrimary: true, displayOrder: 0 },
          { url: IMAGES.leather, altEn: 'Leather grain detail view', altAr: 'تفاصيل الجلد', angle: 'detail' as const, isPrimary: false, displayOrder: 1 },
        ],
        sizes: ['M', 'L', 'XL'],
        colors: [
          { nameEn: 'Jet Black', nameAr: 'أسود فاحم', hexCode: '#111111' },
        ],
      },
      {
        slug: 'atelier-custom-panel-varsity',
        sku: 'JJ-CST-006',
        categoryId: catMap.get('custom-designs') ?? null,
        nameEn: 'Atelier Studio Edition Varsity (Sample)',
        nameAr: 'جاكيت إصدار الاستوديو الخاص (عينة)',
        shortDescriptionEn: 'Limited small-batch varsity silhouette with bespoke embroidery and contrast piping.',
        shortDescriptionAr: 'إصدار محدود بتطريز خاص وحواف متباينة من استوديو جيم جاكيت.',
        fullDescriptionEn:
          'Sample Product Description: Produced in small numbered batches with custom tonal felt lettering and satin diamond-quilted lining.',
        fullDescriptionAr:
          'وصف منتج تجريبي: يُنتج بكميات محدودة مع تطريز مخصص وبطانة داخلية مبطنة بشكل معين لمزيد من الدفء.',
        materialEn: 'Heavy Wool Blend · Quilted Satin Lining',
        materialAr: 'مزيج صوف ثقيل · بطانة ساتان مبطنة',
        priceJod: '110.00',
        previousPriceJod: null,
        isAvailable: true,
        allowUnavailableInquiry: false,
        isFeatured: true,
        isPublished: true,
        specifications: [
          { labelEn: 'Edition', labelAr: 'الإصدار', valueEn: 'Limited Studio Batch', valueAr: 'دفعة استوديو محدودة' },
        ],
        images: [
          { url: IMAGES.varsity, altEn: 'Atelier Studio Edition Varsity', altAr: 'جاكيت إصدار الاستوديو الخاص', angle: 'front' as const, isPrimary: true, displayOrder: 0 },
        ],
        sizes: ['S', 'M', 'L'],
        colors: [
          { nameEn: 'Slate / Chalk', nameAr: 'رمادي داكن / طباشيري', hexCode: '#46494E' },
        ],
      },
      {
        slug: 'amman-night-padded-bomber',
        sku: 'JJ-BMB-007',
        categoryId: catMap.get('bomber-jackets') ?? null,
        nameEn: 'Amman Night Padded Bomber (Sample)',
        nameAr: 'جاكيت بومبر مبطن أمّان نايت (عينة)',
        shortDescriptionEn: 'Insulated matte technical shell bomber built for crisp winter evenings.',
        shortDescriptionAr: 'جاكيت بومبر مبطن بطبقة خارجية مطفية مخصص لأمسيات الشتاء الباردة.',
        fullDescriptionEn:
          'Sample Product Description: Features rib-knit storm cuffs, gusseted sleeve utility pocket, and high-loft thermal batting.',
        fullDescriptionAr:
          'وصف منتج تجريبي: مزود بأكمام محبوكة تمنع تسرب الهواء وجيب عملي على الذراع مع حشوة حرارية دافئة.',
        materialEn: 'Matte Ripstop Shell · Thermal Fill',
        materialAr: 'قماش ريبستوب مطفي · حشوة حرارية',
        priceJod: '84.00',
        previousPriceJod: '96.00',
        isAvailable: false,
        allowUnavailableInquiry: true,
        isFeatured: false,
        isPublished: true,
        specifications: [
          { labelEn: 'Restock', labelAr: 'التوفر', valueEn: 'Pre-Inquiry Available via WhatsApp', valueAr: 'متاح للاستفسار المسبق عبر واتساب' },
        ],
        images: [
          { url: IMAGES.bomber, altEn: 'Amman Night Padded Bomber', altAr: 'جاكيت بومبر مبطن', angle: 'front' as const, isPrimary: true, displayOrder: 0 },
        ],
        sizes: ['M', 'L', 'XL'],
        colors: [
          { nameEn: 'Stone Olive', nameAr: 'زيتوني حجري', hexCode: '#6B6F56' },
        ],
      },
      {
        slug: 'charcoal-washed-denim-overshirt',
        sku: 'JJ-DNM-008',
        categoryId: catMap.get('denim-jackets') ?? null,
        nameEn: 'Charcoal Architectural Denim Jacket (Sample)',
        nameAr: 'جاكيت دنيم فحمي معماري (عينة)',
        shortDescriptionEn: 'Enzyme-washed heavyweight black denim with clean boxy hem and side welt pockets.',
        shortDescriptionAr: 'دنيم أسود مغسول بوزن ثقيل وقصّة عصرية مستقيمة مع جيوب جانبية.',
        fullDescriptionEn:
          'Sample Product Description: Versatile transitional denim jacket combining clean workwear structure with dark monochrome hardware.',
        fullDescriptionAr:
          'وصف منتج تجريبي: جاكيت دنيم عملي للمواسم الانتقالية يجمع بين متانة ملابس العمل والبساطة العصرية.',
        materialEn: '13.5oz Enzyme-Washed Cotton Denim',
        materialAr: 'قطن دنيم مغسول 13.5 أونصة',
        priceJod: '62.00',
        previousPriceJod: null,
        isAvailable: true,
        allowUnavailableInquiry: false,
        isFeatured: false,
        isPublished: true,
        specifications: [
          { labelEn: 'Weight', labelAr: 'الوزن', valueEn: '13.5 oz', valueAr: '13.5 أونصة' },
        ],
        images: [
          { url: IMAGES.denim, altEn: 'Charcoal Architectural Denim Jacket', altAr: 'جاكيت دنيم فحمي معماري', angle: 'front' as const, isPrimary: true, displayOrder: 0 },
        ],
        sizes: ['S', 'M', 'L', 'XL'],
        colors: [
          { nameEn: 'Washed Charcoal', nameAr: 'فحمي مغسول', hexCode: '#2B2E33' },
        ],
      },
      {
        slug: 'bespoke-atelier-capsule-jacket',
        sku: 'JJ-CST-009',
        categoryId: catMap.get('custom-designs') ?? null,
        nameEn: 'Bespoke Atelier Capsule Jacket (Sample)',
        nameAr: 'جاكيت كابسول الخاص من الأتيليه (عينة)',
        shortDescriptionEn: 'Small-batch archival silhouette — currently sold out.',
        shortDescriptionAr: 'تصميم أرشيفي بإصدار محدود — نفذت الكمية حالياً.',
        fullDescriptionEn:
          'Sample Product Description: Demonstrates unavailable product state with inquiries paused.',
        fullDescriptionAr:
          'وصف منتج تجريبي: يعرض حالة المنتج غير المتوفر حالياً.',
        materialEn: 'Japanese Wool & Technical Nylon',
        materialAr: 'صوف ياباني ونايلون تقني',
        priceJod: '128.00',
        previousPriceJod: null,
        isAvailable: false,
        allowUnavailableInquiry: false,
        isFeatured: false,
        isPublished: true,
        specifications: [
          { labelEn: 'Status', labelAr: 'الحالة', valueEn: 'Archive Release', valueAr: 'إصدار أرشيفي' },
        ],
        images: [
          { url: IMAGES.atelier, altEn: 'Bespoke Atelier Capsule Jacket', altAr: 'جاكيت كابسول الخاص', angle: 'lifestyle' as const, isPrimary: true, displayOrder: 0 },
        ],
        sizes: ['M', 'L'],
        colors: [
          { nameEn: 'Anthracite', nameAr: 'رمادي داكن', hexCode: '#2F3235' },
        ],
      },
      {
        slug: 'upcoming-winter-shearling-draft',
        sku: 'JJ-LTH-010',
        categoryId: catMap.get('leather-jackets') ?? null,
        nameEn: 'Winter Shearling Prototype (Draft)',
        nameAr: 'نموذج جاكيت شتوي (مسودة)',
        shortDescriptionEn: 'Draft catalog item visible only in the admin dashboard until published.',
        shortDescriptionAr: 'مسودة منتج تظهر في لوحة التحكم فقط حتى يتم نشرها.',
        fullDescriptionEn: 'Unpublished draft entry for admin workflow verification.',
        fullDescriptionAr: 'مسودة غير منشورة للتحقق من سير عمل لوحة التحكم.',
        materialEn: 'Heavyweight Suede & Wool Fleece',
        materialAr: 'شامواه ثقيل وبطانة صوف',
        priceJod: '165.00',
        previousPriceJod: null,
        isAvailable: true,
        allowUnavailableInquiry: false,
        isFeatured: false,
        isPublished: false,
        specifications: [],
        images: [
          { url: IMAGES.leather, altEn: 'Winter Shearling Prototype', altAr: 'نموذج جاكيت شتوي', angle: 'front' as const, isPrimary: true, displayOrder: 0 },
        ],
        sizes: ['M', 'L'],
        colors: [
          { nameEn: 'Dark Charcoal', nameAr: 'فحمي', hexCode: '#222222' },
        ],
      },
    ];

    for (const item of sampleProducts) {
      const [inserted] = await db
        .insert(products)
        .values({
          slug: item.slug,
          sku: item.sku,
          categoryId: item.categoryId,
          nameEn: item.nameEn,
          nameAr: item.nameAr,
          shortDescriptionEn: item.shortDescriptionEn,
          shortDescriptionAr: item.shortDescriptionAr,
          fullDescriptionEn: item.fullDescriptionEn,
          fullDescriptionAr: item.fullDescriptionAr,
          materialEn: item.materialEn,
          materialAr: item.materialAr,
          priceJod: item.priceJod,
          previousPriceJod: item.previousPriceJod,
          isAvailable: item.isAvailable,
          allowUnavailableInquiry: item.allowUnavailableInquiry,
          isFeatured: item.isFeatured,
          isPublished: item.isPublished,
          specifications: item.specifications,
        })
        .returning();

      if (item.images.length > 0) {
        await db.insert(productImages).values(
          item.images.map((img) => ({
            productId: inserted.id,
            url: img.url,
            altEn: img.altEn,
            altAr: img.altAr,
            angle: img.angle,
            isPrimary: img.isPrimary,
            displayOrder: img.displayOrder,
          }))
        );
      }

      if (item.sizes.length > 0) {
        await db.insert(productSizes).values(
          item.sizes.map((sizeCode, idx) => ({
            productId: inserted.id,
            sizeCode,
            inStock: true,
            displayOrder: idx,
          }))
        );
      }

      if (item.colors.length > 0) {
        await db.insert(productColors).values(
          item.colors.map((color, idx) => ({
            productId: inserted.id,
            nameEn: color.nameEn,
            nameAr: color.nameAr,
            hexCode: color.hexCode,
            displayOrder: idx,
          }))
        );
      }
    }
  }
}
