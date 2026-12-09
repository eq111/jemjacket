import { Locale } from '../types/catalog';

export interface ProductWhatsappPayload {
  phoneNumber: string;
  productName: string;
  sku: string;
  size: string;
  color?: string;
  productUrl: string;
  locale: Locale;
}

function sanitizePhoneNumber(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}

export function buildProductWhatsappUrl(payload: ProductWhatsappPayload): string {
  const cleanPhone = sanitizePhoneNumber(payload.phoneNumber);
  const lines =
    payload.locale === 'ar'
      ? [
          'مرحباً جيم جاكيت! أود الاستفسار وطلب المنتج التالي:',
          `المنتج: ${payload.productName}`,
          `رمز المنتج (SKU): ${payload.sku}`,
          `المقاس: ${payload.size}`,
          ...(payload.color ? [`اللون: ${payload.color}`] : []),
          `رابط المنتج: ${payload.productUrl}`,
        ]
      : [
          "Hello Jemjacket! I'm interested in ordering:",
          `Product: ${payload.productName}`,
          `SKU: ${payload.sku}`,
          `Size: ${payload.size}`,
          ...(payload.color ? [`Color: ${payload.color}`] : []),
          `Product Link: ${payload.productUrl}`,
        ];

  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildGeneralWhatsappUrl(phoneNumber: string, locale: Locale): string {
  const cleanPhone = sanitizePhoneNumber(phoneNumber);
  const text =
    locale === 'ar'
      ? 'مرحباً جيم جاكيت! لدي استفسار بخصوص الجاكيتات والمقاسات المتوفرة.'
      : 'Hello Jemjacket! I have an inquiry regarding your jackets and available sizes.';
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`;
}

export function formatPriceJod(price: string | number): string {
  const num = typeof price === 'number' ? price : Number(price);
  if (Number.isNaN(num)) return '0.00 JOD';
  return `${num.toFixed(2)} JOD`;
}
