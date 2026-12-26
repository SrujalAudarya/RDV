import { z } from 'zod';
import { sanitizeText } from './security.js';

const cleanString = (min, max, label) =>
  z
    .string({ required_error: `${label} is required.` })
    .transform((v) => sanitizeText(v, max))
    .refine((v) => v.length >= min, {
      message: `${label} must be at least ${min} characters.`,
    });

const optionalCleanString = (max, fallback = '') =>
  z
    .string()
    .optional()
    .transform((v) => (v ? sanitizeText(v, max) : fallback));

const phoneSchema = z
  .string({ required_error: 'Phone number is required.' })
  .transform((v) => sanitizeText(v, 20))
  .refine((v) => /^\+?[0-9\s\-()]{7,18}$/.test(v), {
    message: 'Please provide a valid phone number.',
  });

export const emailSchema = z
  .string({ required_error: 'Email is required.' })
  .transform((v) => sanitizeText(v, 160).toLowerCase())
  .refine((v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
    message: 'Please provide a valid email address.',
  });

export const registerSchema = z.object({
  fullName: cleanString(2, 80, 'Full name'),
  email: emailSchema,
  password: z
    .string({ required_error: 'Password is required.' })
    .min(8, 'Password must be at least 8 characters.')
    .max(128, 'Password is too long.')
    .refine((p) => /[A-Za-z]/.test(p) && /[0-9]/.test(p), {
      message: 'Password must include both letters and numbers.',
    }),
  businessName: optionalCleanString(120, ''),
  phone: z
    .string()
    .optional()
    .transform((v) => (v ? sanitizeText(v, 20) : ''))
    .refine((v) => !v || /^\+?[0-9\s\-()]{7,18}$/.test(v), {
      message: 'Please provide a valid phone number.',
    }),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string({ required_error: 'Password is required.' }).min(1, 'Password is required.').max(128),
});

export const inquirySchema = z.object({
  fullName: cleanString(2, 100, 'Full name'),
  phone: phoneSchema,
  businessName: cleanString(2, 120, 'Business name'),
  city: optionalCleanString(80, 'Nagpur'),
  productCategory: optionalCleanString(120, 'General Inquiry'),
  orderVolume: optionalCleanString(80, 'Wholesale'),
  notes: optionalCleanString(1200, ''),
  email: z
    .string()
    .optional()
    .transform((v) => (v ? sanitizeText(v, 160).toLowerCase() : ''))
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), {
      message: 'Please provide a valid email address.',
    }),
});

export const sampleSchema = z.object({
  contactName: cleanString(2, 100, 'Contact name'),
  phone: phoneSchema,
  businessName: optionalCleanString(120, ''),
  establishmentType: optionalCleanString(80, 'Restaurant'),
  city: optionalCleanString(80, 'Nagpur'),
  deliveryAddress: optionalCleanString(300, ''),
  items: z
    .array(z.string().transform((s) => sanitizeText(s, 100)))
    .max(20)
    .optional()
    .default([]),
});

export const inquiryStatusSchema = z.object({
  status: z.enum(['new', 'contacted', 'quoted', 'fulfilled', 'archived']),
});

export const sampleStatusSchema = z.object({
  status: z.enum(['pending', 'packed', 'dispatched', 'delivered']),
});

const safeUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine(
    (v) =>
      v === '' ||
      v.startsWith('#') ||
      v.startsWith('/') ||
      /^https?:\/\//i.test(v),
    { message: 'URL must start with https://, http://, /, or #.' }
  );

const productCategoryEnum = z.enum([
  'bagasse',
  'containers',
  'paper',
  'terracotta',
  'bottles',
  'amenities',
  'bakery',
  'housekeeping',
]);

export const createProductSchema = z.object({
  name: cleanString(2, 140, 'Product name'),
  category: productCategoryEnum,
  badge: optionalCleanString(50, 'Featured'),
  badgeClass: z
    .enum(['badge-eco', 'badge-gold', 'badge-amber', 'badge-teal', 'badge-pink', 'badge-terracotta', 'badge-hot', 'badge-blue'])
    .optional()
    .default('badge-eco'),
  spec: optionalCleanString(220, ''),
  price: optionalCleanString(60, 'Wholesale Rates'),
  unit: optionalCleanString(60, 'per Pac'),
  features: z
    .array(z.string().transform((f) => sanitizeText(f, 100)).refine((f) => f.length > 0))
    .max(8)
    .optional()
    .default([]),
  image: safeUrlSchema.optional().default(''),
  orderUrl: safeUrlSchema.optional().default('#inquiry'),
  showOnHome: z.boolean().optional().default(false),
  active: z.boolean().optional().default(true),
});

export const updateProductSchema = z.object({
  name: cleanString(2, 140, 'Product name').optional(),
  category: productCategoryEnum.optional(),
  badge: z.string().transform((v) => sanitizeText(v, 50)).optional(),
  badgeClass: z
    .enum(['badge-eco', 'badge-gold', 'badge-amber', 'badge-teal', 'badge-pink', 'badge-terracotta'])
    .optional(),
  spec: z.string().transform((v) => sanitizeText(v, 220)).optional(),
  price: z.string().transform((v) => sanitizeText(v, 60)).optional(),
  unit: z.string().transform((v) => sanitizeText(v, 60)).optional(),
  features: z
    .array(z.string().transform((f) => sanitizeText(f, 100)).refine((f) => f.length > 0))
    .max(8)
    .optional(),
  image: safeUrlSchema.optional(),
  orderUrl: safeUrlSchema.optional(),
  showOnHome: z.boolean().optional(),
  active: z.boolean().optional(),
});

export const siteConfigSchema = z.object({
  hero: z
    .object({
      statusPill: optionalCleanString(120),
      headlineTop: optionalCleanString(60),
      headlineGold: optionalCleanString(60),
      brandTop: optionalCleanString(40),
      brandSub: optionalCleanString(60),
      subtitle: optionalCleanString(200),
      primaryCtaLabel: optionalCleanString(60),
      secondaryCtaLabel: optionalCleanString(60),
      buyNowUrl: safeUrlSchema.optional(),
      stat1Value: z.number().int().min(0).max(999999).optional(),
      stat1Suffix: optionalCleanString(12),
      stat1Label: optionalCleanString(32),
      stat2Value: z.number().int().min(0).max(999999).optional(),
      stat2Suffix: optionalCleanString(12),
      stat2Label: optionalCleanString(32),
      stat3Value: z.number().int().min(0).max(999999).optional(),
      stat3Suffix: optionalCleanString(12),
      stat3Label: optionalCleanString(32),
    })
    .optional(),
  tickerItems: z
    .array(z.string().transform((v) => sanitizeText(v, 60)).refine((v) => v.length > 0))
    .max(20)
    .optional(),
  ecoWave: z
    .object({
      eyebrow: optionalCleanString(80),
      title: optionalCleanString(140),
      subtitle: optionalCleanString(360),
    })
    .optional(),
  catalogSection: z
    .object({
      eyebrow: optionalCleanString(80),
      title: optionalCleanString(140),
      subtitle: optionalCleanString(360),
    })
    .optional(),
  customBranding: z
    .object({
      eyebrow: optionalCleanString(80),
      title: optionalCleanString(140),
      subtitle: optionalCleanString(360),
    })
    .optional(),
  promoBanner: z
    .object({
      id: optionalCleanString(40),
      enabled: z.boolean().optional(),
      displayMode: z.enum(['card', 'poster']).optional(),
      eyebrow: optionalCleanString(60),
      title: optionalCleanString(120),
      subtitle: optionalCleanString(260),
      badgeText: optionalCleanString(60),
      image: z
        .string()
        .optional()
        .transform((v) => (v ? sanitizeText(v, 500) : ''))
        .refine(
          (v) => !v || v.startsWith('/assets/') || v.startsWith('/api/media/') || /^https?:\/\/[^\s]+$/i.test(v),
          { message: 'Banner image must be an https:// URL, uploaded image, or /assets/ path.' }
        ),
      ctaLabel: optionalCleanString(50),
      ctaUrl: z
        .string()
        .optional()
        .transform((v) => (v ? sanitizeText(v, 500) : ''))
        .refine(
          (v) => !v || /^https?:\/\/[^\s]+$/i.test(v) || v.startsWith('#') || v.startsWith('tel:'),
          { message: 'Button link must be a valid https:// URL, #section, or tel: link.' }
        ),
    })
    .optional(),
  contact: z
    .object({
      phonePrimary: optionalCleanString(30),
      phoneSecondary: optionalCleanString(30),
      phoneTertiary: optionalCleanString(30),
      whatsappNumber: optionalCleanString(20),
      email: optionalCleanString(160),
      instagramUrl: safeUrlSchema.optional(),
      youtubeUrl: safeUrlSchema.optional(),
      indiamartUrl: safeUrlSchema.optional(),
      websiteUrl: safeUrlSchema.optional(),
      storeUrl: safeUrlSchema.optional(),
      gstin: optionalCleanString(30),
      addressLine1: optionalCleanString(160),
      addressLine2: optionalCleanString(160),
      workingHours: optionalCleanString(100),
    })
    .optional(),
  sections: z
    .record(z.boolean())
    .optional(),
});

const safeImageOrPathSchema = z
  .string({ required_error: 'Image URL is required.' })
  .transform((v) => sanitizeText(v, 500))
  .refine(
    (v) =>
      v.startsWith('/assets/') ||
      /^https?:\/\/[^\s]+$/i.test(v),
    { message: 'Please provide a valid https:// image URL or /assets/ path.' }
  );

const hexColorSchema = z
  .string()
  .optional()
  .transform((v) => (v ? sanitizeText(v, 16) : '#153622'))
  .refine((v) => /^#[0-9a-fA-F]{6}$/.test(v), {
    message: 'Accent color must be a valid hex color (e.g. #153622).',
  });

export const createOemSuiteSchema = z.object({
  name: cleanString(2, 80, 'Brand name'),
  category: optionalCleanString(60, 'Custom Packaging'),
  location: optionalCleanString(60, 'Nagpur'),
  badge: optionalCleanString(50, 'Custom OEM Suite'),
  image: safeImageOrPathSchema,
  moq: optionalCleanString(40, '500 Sets'),
  leadTime: optionalCleanString(40, '7–10 Days'),
  finish: optionalCleanString(40, 'Soy Inks'),
  accentColor: hexColorSchema,
  features: z
    .array(z.string().transform((f) => sanitizeText(f, 120)).refine((f) => f.length > 0))
    .max(8)
    .optional()
    .default([]),
  active: z.boolean().optional().default(true),
});

export const updateOemSuiteSchema = z.object({
  name: cleanString(2, 80, 'Brand name').optional(),
  category: optionalCleanString(60).optional(),
  location: optionalCleanString(60).optional(),
  badge: optionalCleanString(50).optional(),
  image: safeImageOrPathSchema.optional(),
  moq: optionalCleanString(40).optional(),
  leadTime: optionalCleanString(40).optional(),
  finish: optionalCleanString(40).optional(),
  accentColor: hexColorSchema.optional(),
  features: z
    .array(z.string().transform((f) => sanitizeText(f, 120)).refine((f) => f.length > 0))
    .max(8)
    .optional(),
  active: z.boolean().optional(),
});

export const createPromoBannerSchema = z.object({
  displayMode: z.enum(['card', 'poster']).optional().default('card'),
  eyebrow: optionalCleanString(60, 'Special Offer'),
  title: cleanString(2, 120, 'Banner title'),
  subtitle: optionalCleanString(260, ''),
  badgeText: optionalCleanString(60, ''),
  image: z
    .string()
    .optional()
    .transform((v) => (v ? sanitizeText(v, 500) : ''))
    .refine(
      (v) => !v || v.startsWith('/assets/') || v.startsWith('/api/media/') || /^https?:\/\/[^\s]+$/i.test(v),
      { message: 'Banner image must be an https:// URL, uploaded image, or /assets/ path.' }
    ),
  ctaLabel: optionalCleanString(50, 'Claim Offer →'),
  ctaUrl: z
    .string()
    .optional()
    .transform((v) => (v ? sanitizeText(v, 500) : ''))
    .refine(
      (v) => !v || /^https?:\/\/[^\s]+$/i.test(v) || v.startsWith('#') || v.startsWith('tel:'),
      { message: 'Button link must be a valid https:// URL, #section, or tel: link.' }
    ),
  setActive: z.boolean().optional().default(true),
});

export const updatePromoBannerSchema = createPromoBannerSchema.partial();

export function validateBody(schema) {
  return (req, res, next) => {
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return res.status(400).json({
        success: false,
        message: firstIssue?.message || 'Invalid request data.',
        errors: parsed.error.issues.map((i) => ({
          field: i.path.join('.'),
          message: i.message,
        })),
      });
    }
    req.validatedBody = parsed.data;
    return next();
  };
}
