import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { supabase, isConfigured, localStore } from '../config/supabase.js';
import { formLimiter, authLimiter, sanitizeText } from '../middleware/security.js';
import {
  validateBody,
  loginSchema,
  inquirySchema,
  sampleSchema,
  inquiryStatusSchema,
  sampleStatusSchema,
  createProductSchema,
  updateProductSchema,
  createOemSuiteSchema,
  updateOemSuiteSchema,
  createPromoBannerSchema,
  updatePromoBannerSchema,
  siteConfigSchema,
} from '../middleware/validate.js';
import {
  verifyPassword,
  createSessionToken,
  setSessionCookie,
  clearSessionCookie,
  getPublicUser,
  attachOptionalUser,
  requireAuth,
  requireRole,
} from '../services/authService.js';
import {
  initCmsStore,
  getPublicCmsState,
  getProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  addOemSuite,
  updateOemSuite,
  deleteOemSuite,
  addPromoBanner,
  updatePromoBanner,
  activatePromoBanner,
  deletePromoBanner,
  updateSiteConfig,
  resetCmsState,
} from '../services/cmsStore.js';
import { VYAPAR_PRODUCTS } from '../data/vyaparProducts.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const UPLOADS_DIR = path.resolve(__dirname, '../../data/uploads');
const MIME_TO_EXT = {
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

// Public safe media serving for admin-uploaded ad banners (strict filename regex)
router.get('/media/:file', (req, res) => {
  const file = String(req.params.file || '');
  if (!/^[a-f0-9-]+\.(jpg|png|webp)$/i.test(file)) {
    return res.status(400).json({ success: false, message: 'Invalid file name.' });
  }
  const fullPath = path.join(UPLOADS_DIR, file);
  if (!fs.existsSync(fullPath)) {
    return res.status(404).json({ success: false, message: 'Image not found.' });
  }
  return res.sendFile(fullPath);
});

// Exact live store products synced from https://vyaparapp.in/store/smitadisposableandplastics
const PRODUCTS = VYAPAR_PRODUCTS;

// Initialize persistent CMS store with live Vyapar store catalog
initCmsStore(PRODUCTS);


// GET /api/cms/public — live products & editable website config for public storefront
router.get('/cms/public', (_req, res) => {
  const cms = getPublicCmsState();
  return res.json({
    success: true,
    data: {
      ...cms,
      products: cms.products.filter((p) => p.active !== false),
    },
  });
});

// GET /api/products — validated filter & search backed by live CMS store
router.get('/products', (req, res) => {
  const category = sanitizeText(String(req.query.category || 'all'), 40);
  const search = sanitizeText(String(req.query.search || ''), 80);
  const homeOnly = req.query.home === 'true';

  let results = getProducts().filter((p) => p.active !== false);

  if (homeOnly) {
    results = results.filter((p) => p.showOnHome);
  }

  if (category && category !== 'all') {
    results = results.filter((p) => p.category === category);
  }

  if (search) {
    const q = search.toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.spec || '').toLowerCase().includes(q) ||
        (p.features || []).some((f) => f.toLowerCase().includes(q))
    );
  }

  res.json({
    success: true,
    count: results.length,
    data: results,
  });
});

// POST /api/inquiries — validated, sanitized, rate-limited
router.post(
  '/inquiries',
  formLimiter,
  attachOptionalUser,
  validateBody(inquirySchema),
  async (req, res, next) => {
    try {
      const { fullName, phone, businessName, city, productCategory, orderVolume, notes, email } =
        req.validatedBody;

      const payload = {
        full_name: fullName,
        phone,
        business_name: businessName,
        city: city || 'Nagpur',
        product_category: productCategory || 'General Inquiry',
        order_volume: orderVolume || 'Wholesale',
        notes: notes || '',
        owner_email: req.user?.email || email || null,
        status: 'new',
        created_at: new Date().toISOString(),
      };

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('wholesale_inquiries')
          .insert([payload])
          .select('id, status, created_at');
        if (error) throw error;
        localStore.addAuditLog({
          actorEmail: req.user?.email || email || 'public-buyer',
          actorRole: req.user?.role || 'public',
          action: 'inquiry.created',
          resource: data[0]?.id || '',
          ip: req.ip,
        });
        return res.status(201).json({
          success: true,
          message: 'Wholesale inquiry submitted securely.',
          data: { id: data[0].id, status: data[0].status, createdAt: data[0].created_at },
        });
      }

      const record = localStore.addInquiry(payload);
      localStore.addAuditLog({
        actorEmail: req.user?.email || email || 'public-buyer',
        actorRole: req.user?.role || 'public',
        action: 'inquiry.created',
        resource: record.id,
        ip: req.ip,
      });

      return res.status(201).json({
        success: true,
        message: 'Wholesale inquiry received and queued.',
        data: { id: record.id, status: record.status, createdAt: record.created_at },
      });
    } catch (error) {
      return next(error);
    }
  }
);

// POST /api/samples — validated, sanitized, rate-limited
router.post(
  '/samples',
  formLimiter,
  attachOptionalUser,
  validateBody(sampleSchema),
  async (req, res, next) => {
    try {
      const { contactName, phone, businessName, establishmentType, city, deliveryAddress, items } =
        req.validatedBody;

      const payload = {
        contact_name: contactName,
        phone,
        business_name: businessName || '',
        establishment_type: establishmentType || 'Restaurant',
        city: city || 'Nagpur',
        delivery_address: deliveryAddress || '',
        items: items || [],
        owner_email: req.user?.email || null,
        status: 'pending',
        created_at: new Date().toISOString(),
      };

      if (isConfigured && supabase) {
        const { data, error } = await supabase
          .from('sample_requests')
          .insert([payload])
          .select('id, status, created_at');
        if (error) throw error;
        localStore.addAuditLog({
          actorEmail: req.user?.email || 'public-buyer',
          actorRole: req.user?.role || 'public',
          action: 'sample.created',
          resource: data[0]?.id || '',
          ip: req.ip,
        });
        return res.status(201).json({
          success: true,
          message: 'Sample kit request submitted securely.',
          data: { id: data[0].id, status: data[0].status, createdAt: data[0].created_at },
        });
      }

      const record = localStore.addSample(payload);
      localStore.addAuditLog({
        actorEmail: req.user?.email || 'public-buyer',
        actorRole: req.user?.role || 'public',
        action: 'sample.created',
        resource: record.id,
        ip: req.ip,
      });

      return res.status(201).json({
        success: true,
        message: 'Sample kit request received and queued.',
        data: { id: record.id, status: record.status, createdAt: record.created_at },
      });
    } catch (error) {
      return next(error);
    }
  }
);

// ===================================================================
// AUTHENTICATION ROUTES (scrypt + HMAC-SHA256 HttpOnly Cookie)
// ===================================================================

// POST /api/auth/register — disabled (Admin-only access)
router.post('/auth/register', authLimiter, (_req, res) => {
  return res.status(403).json({
    success: false,
    message: 'Public registration is disabled. Sign in is restricted to RDV administrators.',
  });
});

// POST /api/auth/login — strictly admin-only authentication
router.post('/auth/login', authLimiter, validateBody(loginSchema), (req, res) => {
  const { email, password } = req.validatedBody;
  const user = localStore.findUserByEmail(email);

  if (!user || user.role !== 'admin' || !verifyPassword(password, user.password_hash)) {
    localStore.addAuditLog({
      actorEmail: email,
      actorRole: 'unknown',
      action: 'auth.login_failed',
      resource: 'credentials',
      ip: req.ip,
    });
    return res.status(401).json({
      success: false,
      message: 'Invalid email or password.',
    });
  }

  const token = createSessionToken(user);
  setSessionCookie(res, token);

  localStore.addAuditLog({
    actorEmail: user.email,
    actorRole: user.role,
    action: 'auth.login',
    resource: user.id,
    ip: req.ip,
  });

  return res.json({
    success: true,
    message: 'Signed in securely.',
    user: getPublicUser(user),
  });
});

// POST /api/auth/logout
router.post('/auth/logout', attachOptionalUser, (req, res) => {
  if (req.user) {
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'auth.logout',
      resource: req.user.id,
      ip: req.ip,
    });
  }
  clearSessionCookie(res);
  return res.json({ success: true, message: 'Signed out.' });
});

// GET /api/auth/me
router.get('/auth/me', requireAuth, (req, res) => {
  return res.json({ success: true, user: req.user });
});

// ===================================================================
// PROTECTED SAAS WORKSPACE ROUTES (Role-Based Access Control)
// ===================================================================

const scopeRecords = (records, user) => {
  if (user.role === 'admin') return records;
  return records.filter((r) => r.owner_email && r.owner_email === user.email);
};

// GET /api/dashboard/overview
router.get('/dashboard/overview', requireAuth, requireRole('admin'), (req, res) => {
  const inquiries = scopeRecords(localStore.inquiries, req.user);
  const samples = scopeRecords(localStore.samples, req.user);
  const allProducts = getProducts();
  const openInquiries = inquiries.filter((i) => !['fulfilled', 'archived'].includes(i.status)).length;
  const pendingSamples = samples.filter((s) => s.status !== 'delivered').length;

  return res.json({
    success: true,
    data: {
      totalInquiries: inquiries.length,
      openInquiries,
      totalSamples: samples.length,
      pendingSamples,
      catalogCount: allProducts.length,
      homeProductCount: allProducts.filter((p) => p.showOnHome && p.active !== false).length,
      role: req.user.role,
      recentActivity: localStore.auditLogs.slice(0, 12),
    },
  });
});

// ===================================================================
// FULL-POWER ADMIN CMS ROUTES (requireAuth + requireRole('admin'))
// ===================================================================

// GET /api/admin/cms — includes inactive products & full config
router.get('/admin/cms', requireAuth, requireRole('admin'), (_req, res) => {
  return res.json({
    success: true,
    data: getPublicCmsState(),
  });
});

// POST /api/admin/products — add new product
router.post(
  '/admin/products',
  requireAuth,
  requireRole('admin'),
  validateBody(createProductSchema),
  (req, res) => {
    const product = addProduct(req.validatedBody);
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'product.created',
      resource: product.id,
      ip: req.ip,
    });
    return res.status(201).json({ success: true, message: 'Product added.', data: product });
  }
);

// PATCH /api/admin/products/:id — customize product or toggle showOnHome / active
router.patch(
  '/admin/products/:id',
  requireAuth,
  requireRole('admin'),
  validateBody(updateProductSchema),
  (req, res) => {
    const id = sanitizeText(req.params.id, 40);
    const updated = updateProduct(id, req.validatedBody);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'product.updated',
      resource: id,
      ip: req.ip,
    });
    return res.json({ success: true, message: 'Product updated.', data: updated });
  }
);

// DELETE /api/admin/products/:id — remove product
router.delete('/admin/products/:id', requireAuth, requireRole('admin'), (req, res) => {
  const id = sanitizeText(req.params.id, 40);
  const removed = deleteProduct(id);
  if (!removed) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }
  localStore.addAuditLog({
    actorEmail: req.user.email,
    actorRole: req.user.role,
    action: 'product.deleted',
    resource: id,
    ip: req.ip,
  });
  return res.json({ success: true, message: 'Product deleted.', data: removed });
});

// POST /api/admin/oem-suites — insert new Custom OEM client packaging suite
router.post(
  '/admin/oem-suites',
  requireAuth,
  requireRole('admin'),
  validateBody(createOemSuiteSchema),
  (req, res) => {
    const suite = addOemSuite(req.validatedBody);
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'oem_suite.created',
      resource: suite.id,
      ip: req.ip,
    });
    return res.status(201).json({ success: true, message: 'Custom OEM suite added.', data: suite });
  }
);

// PATCH /api/admin/oem-suites/:id — edit or toggle visibility of a Custom OEM suite
router.patch(
  '/admin/oem-suites/:id',
  requireAuth,
  requireRole('admin'),
  validateBody(updateOemSuiteSchema),
  (req, res) => {
    const id = sanitizeText(req.params.id, 40);
    const updated = updateOemSuite(id, req.validatedBody);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Custom OEM suite not found.' });
    }
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'oem_suite.updated',
      resource: id,
      ip: req.ip,
    });
    return res.json({ success: true, message: 'Custom OEM suite updated.', data: updated });
  }
);

// DELETE /api/admin/oem-suites/:id — remove a Custom OEM suite
router.delete('/admin/oem-suites/:id', requireAuth, requireRole('admin'), (req, res) => {
  const id = sanitizeText(req.params.id, 40);
  const removed = deleteOemSuite(id);
  if (!removed) {
    return res.status(404).json({ success: false, message: 'Custom OEM suite not found.' });
  }
  localStore.addAuditLog({
    actorEmail: req.user.email,
    actorRole: req.user.role,
    action: 'oem_suite.deleted',
    resource: id,
    ip: req.ip,
  });
  return res.json({ success: true, message: 'Custom OEM suite deleted.', data: removed });
});

// POST /api/admin/upload-banner — upload custom banner image (raw base64 JSON, admin only)
router.post(
  '/admin/upload-banner',
  express.json({ limit: '3mb' }),
  requireAuth,
  requireRole('admin'),
  (req, res) => {
    const dataUrl = String(req.body?.dataUrl || '');
    const match = dataUrl.match(/^data:(image\/(?:jpeg|jpg|png|webp));base64,([A-Za-z0-9+/=]+)$/);
    if (!match) {
      return res.status(400).json({
        success: false,
        message: 'Only JPG, PNG, or WebP images are supported.',
      });
    }
    const ext = MIME_TO_EXT[match[1]];
    const buf = Buffer.from(match[2], 'base64');
    if (buf.length === 0 || buf.length > 2 * 1024 * 1024) {
      return res.status(400).json({
        success: false,
        message: 'Image must be smaller than 2 MB.',
      });
    }
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    const fileName = `${crypto.randomUUID()}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, fileName), buf);
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'banner.image_uploaded',
      resource: fileName,
      ip: req.ip,
    });
    return res.status(201).json({
      success: true,
      data: { url: `/api/media/${fileName}` },
    });
  }
);

// POST /api/admin/promo-banners — add customized ad / special-day banner
router.post(
  '/admin/promo-banners',
  requireAuth,
  requireRole('admin'),
  validateBody(createPromoBannerSchema),
  (req, res) => {
    const result = addPromoBanner(req.validatedBody);
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'promo_banner.created',
      resource: result.banner.id,
      ip: req.ip,
    });
    return res.status(201).json({
      success: true,
      message: 'Custom ad banner added.',
      data: result,
    });
  }
);

// PATCH /api/admin/promo-banners/:id — edit customized ad banner
router.patch(
  '/admin/promo-banners/:id',
  requireAuth,
  requireRole('admin'),
  validateBody(updatePromoBannerSchema),
  (req, res) => {
    const id = sanitizeText(req.params.id, 40);
    const result = updatePromoBanner(id, req.validatedBody);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Banner not found.' });
    }
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'promo_banner.updated',
      resource: id,
      ip: req.ip,
    });
    return res.json({ success: true, message: 'Banner updated.', data: result });
  }
);

// POST /api/admin/promo-banners/:id/activate — set as live first-visit banner
router.post(
  '/admin/promo-banners/:id/activate',
  requireAuth,
  requireRole('admin'),
  (req, res) => {
    const id = sanitizeText(req.params.id, 40);
    const active = activatePromoBanner(id);
    if (!active) {
      return res.status(404).json({ success: false, message: 'Banner not found.' });
    }
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'promo_banner.activated',
      resource: id,
      ip: req.ip,
    });
    return res.json({ success: true, message: 'Banner set live on first visit.', data: active });
  }
);

// DELETE /api/admin/promo-banners/:id — delete customized ad banner
router.delete(
  '/admin/promo-banners/:id',
  requireAuth,
  requireRole('admin'),
  (req, res) => {
    const id = sanitizeText(req.params.id, 40);
    const result = deletePromoBanner(id);
    if (!result) {
      return res.status(404).json({ success: false, message: 'Banner not found.' });
    }
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'promo_banner.deleted',
      resource: id,
      ip: req.ip,
    });
    return res.json({ success: true, message: 'Banner deleted.', data: result });
  }
);

// PATCH /api/admin/site-config — update hero, ticker, headings, toggles, contact info
router.patch(
  '/admin/site-config',
  requireAuth,
  requireRole('admin'),
  validateBody(siteConfigSchema),
  (req, res) => {
    const siteConfig = updateSiteConfig(req.validatedBody);
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: 'cms.config_updated',
      resource: Object.keys(req.validatedBody).join(', '),
      ip: req.ip,
    });
    return res.json({ success: true, message: 'Website settings saved.', data: siteConfig });
  }
);

// POST /api/admin/cms/reset — restore default products & site config
router.post('/admin/cms/reset', requireAuth, requireRole('admin'), (req, res) => {
  const restored = resetCmsState();
  localStore.addAuditLog({
    actorEmail: req.user.email,
    actorRole: req.user.role,
    action: 'cms.reset_defaults',
    resource: 'all',
    ip: req.ip,
  });
  return res.json({ success: true, message: 'CMS restored to RDV defaults.', data: restored });
});

// GET /api/dashboard/inquiries (Admin only)
router.get('/dashboard/inquiries', requireAuth, requireRole('admin'), (req, res) => {
  const statusFilter = sanitizeText(String(req.query.status || 'all'), 24);
  const search = sanitizeText(String(req.query.search || ''), 80).toLowerCase();

  let items = scopeRecords(localStore.inquiries, req.user);
  if (statusFilter && statusFilter !== 'all') {
    items = items.filter((i) => i.status === statusFilter);
  }
  if (search) {
    items = items.filter(
      (i) =>
        (i.business_name || '').toLowerCase().includes(search) ||
        (i.full_name || '').toLowerCase().includes(search) ||
        (i.product_category || '').toLowerCase().includes(search) ||
        (i.id || '').toLowerCase().includes(search)
    );
  }

  return res.json({ success: true, count: items.length, data: items });
});

// PATCH /api/dashboard/inquiries/:id (Admin only)
router.patch(
  '/dashboard/inquiries/:id',
  requireAuth,
  requireRole('admin'),
  validateBody(inquiryStatusSchema),
  (req, res) => {
    const id = sanitizeText(req.params.id, 40);
    const updated = localStore.updateInquiryStatus(id, req.validatedBody.status);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Inquiry not found.' });
    }
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: `inquiry.status -> ${req.validatedBody.status}`,
      resource: id,
      ip: req.ip,
    });
    return res.json({ success: true, data: updated });
  }
);

// GET /api/dashboard/samples (Admin only)
router.get('/dashboard/samples', requireAuth, requireRole('admin'), (req, res) => {
  const items = scopeRecords(localStore.samples, req.user);
  return res.json({ success: true, count: items.length, data: items });
});

// PATCH /api/dashboard/samples/:id (Admin only)
router.patch(
  '/dashboard/samples/:id',
  requireAuth,
  requireRole('admin'),
  validateBody(sampleStatusSchema),
  (req, res) => {
    const id = sanitizeText(req.params.id, 40);
    const updated = localStore.updateSampleStatus(id, req.validatedBody.status);
    if (!updated) {
      return res.status(404).json({ success: false, message: 'Sample request not found.' });
    }
    localStore.addAuditLog({
      actorEmail: req.user.email,
      actorRole: req.user.role,
      action: `sample.status -> ${req.validatedBody.status}`,
      resource: id,
      ip: req.ip,
    });
    return res.json({ success: true, data: updated });
  }
);

// GET /api/dashboard/audit-logs (Admin only)
router.get('/dashboard/audit-logs', requireAuth, requireRole('admin'), (_req, res) => {
  return res.json({
    success: true,
    count: localStore.auditLogs.length,
    data: localStore.auditLogs.slice(0, 60),
  });
});

// GET /api/health — safe public status (no internal secrets/paths)
router.get('/health', (_req, res) => {
  res.json({
    status: 'healthy',
    service: 'RDV SaaS API',
    database: isConfigured ? 'Supabase (Connected)' : 'Local Fallback (Active)',
    security: {
      headers: 'Helmet CSP',
      rateLimiting: 'Active',
      auth: 'HttpOnly Signed Cookies + scrypt',
      validation: 'Zod Strict Schemas',
    },
    timestamp: new Date().toISOString(),
  });
});

export default router;
