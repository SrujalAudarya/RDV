import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.resolve(__dirname, '../../data');
const STATE_FILE = path.join(DATA_DIR, 'cms-state.json');

import { DEFAULT_HOME_IDS as VYAPAR_DEFAULT_HOME_IDS } from '../data/vyaparProducts.js';

export const DEFAULT_HOME_IDS = VYAPAR_DEFAULT_HOME_IDS;

export function createDefaultProducts(seedProducts) {
  return seedProducts.map((p) => ({
    ...p,
    showOnHome: DEFAULT_HOME_IDS.includes(p.id),
    active: true,
    updatedAt: new Date().toISOString(),
  }));
}

export const DEFAULT_SITE_CONFIG = {
  hero: {
    statusPill: 'Nagpur • Bulk Supply • Wholesale & Retail',
    headlineTop: 'ECO-FRIENDLY TABLEWARE',
    headlineGold: '& FOOD PACKAGING',
    brandTop: 'RENUKA',
    brandSub: 'DESIGNERS VILLA',
    subtitle:
      'Paper cups and tubs, bagasse plates and meal trays, clay kullads, containers and boxes for cafes, caterers, bakeries, hotels and events. Plain, or printed with your logo.',
    primaryCtaLabel: 'Request a Sample Kit',
    secondaryCtaLabel: 'Ask for Rate on WhatsApp',
    buyNowUrl:
      'https://wa.me/919665668952?text=Hi%2C%20I%20saw%20your%20website%20and%20want%20a%20rate%20list.',
    stat1Value: 500,
    stat1Suffix: '+',
    stat1Label: 'Partners',
    stat2Value: 200,
    stat2Suffix: '+',
    stat2Label: 'SKUs Ready',
    stat3Value: 100,
    stat3Suffix: '%',
    stat3Label: 'Compostable',
  },
  tickerItems: [
    'FDA Compliant',
    'SGS Certified',
    'Good Design Award',
    'CIPET Certified',
    '100% Home Compostable',
    'Microwave & Oven Safe',
    'Oil & Leak Proof',
    'PFAS Free & Food Safe',
  ],
  ecoWave: {
    eyebrow: 'The Sustainable Revolution',
    title: 'Say Goodbye to Plastic. Say Hello to RDV.',
    subtitle:
      'Engineered for commercial kitchens, high-volume banquets, and fast-paced takeaway brands that refuse to compromise on strength, presentation, or environmental responsibility.',
  },
  catalogSection: {
    eyebrow: 'Institutional Product Showcase',
    title: 'Signature Commercial Eco Tableware',
    subtitle:
      'A curated selection of our flagship 100% sugarcane bagasse compartment plates, leak-proof food delivery containers, traditional clay kulhads, and hotel guest amenities.',
  },
  customBranding: {
    eyebrow: 'Institutional OEM Solutions',
    title: 'Custom-Branded Packaging & Private-Label Tableware',
    subtitle:
      'Turn everyday food deliveries into high-recall brand touchpoints. Manufactured with certified food-grade inks at low starter MOQs.',
  },
  promoBanner: {
    enabled: true,
    eyebrow: 'Special Day Offer',
    title: 'Festive Wholesale Offer — Save Up to 15%!',
    subtitle:
      'Flat bulk savings on sugarcane bagasse plates, clay kulhads & custom printed packaging. Limited period offer from Nagpur.',
    badgeText: 'FREE SAMPLE KIT ON BULK ORDERS',
    image: '',
    ctaLabel: 'Claim Offer on WhatsApp →',
    ctaUrl: 'https://wa.me/919665668952?text=Hello%20RDV%2C%20I%20saw%20the%20special%20offer%20banner%20on%20your%20website%20and%20would%20like%20details.',
  },
  contact: {
    phonePrimary: '+91 8378965139',
    phoneSecondary: '+91 9860544366',
    phoneTertiary: '+91 9665668952',
    whatsappNumber: '919665668952',
    email: 'renukadesignersvilla@gmail.com',
    instagramUrl: 'https://www.instagram.com/renukadesignersvilla',
    youtubeUrl: 'https://www.youtube.com/@renukadesignersvilla',
    indiamartUrl: 'https://www.indiamart.com/renuka-designers-villa/',
    websiteUrl: 'https://rdvgroup.in/',
    storeUrl: 'https://vyaparapp.in/store/smitadisposableandplastics',
    gstin: '27AVPPT8792E1ZN',
    addressLine1: '23/A, Dev Nagar, Khamla Road',
    addressLine2: 'Opp. lane of Sanjay Traders, Nagpur – 440015',
    workingHours: 'Mon – Sat: 10:00 AM – 8:00 PM',
  },
  sections: {
    ticker: true,
    smartDesign: true,
    ecoWave: true,
    sectors: true,
    catalog: true,
    pillars: true,
    customBranding: true,
    certifications: true,
    testimonials: true,
    impactCalculator: true,
    showroom: true,
    inquiry: true,
    map: true,
  },
};

let state = null;
let defaultProductsSnapshot = [];

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function saveState() {
  try {
    ensureDataDir();
    fs.writeFileSync(STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
  } catch (err) {
    console.warn('⚠️ [CMS Store] Failed to persist state file:', err.message);
  }
}

export function initCmsStore(seedProducts) {
  defaultProductsSnapshot = createDefaultProducts(seedProducts);

  if (fs.existsSync(STATE_FILE)) {
    try {
      const raw = fs.readFileSync(STATE_FILE, 'utf8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.products) && parsed.siteConfig) {
        state = {
          products: parsed.products,
          oemSuites: Array.isArray(parsed.oemSuites) ? parsed.oemSuites : [],
          promoBanners: Array.isArray(parsed.promoBanners) ? parsed.promoBanners : [],
          siteConfig: {
            ...deepClone(DEFAULT_SITE_CONFIG),
            ...parsed.siteConfig,
            hero: { ...DEFAULT_SITE_CONFIG.hero, ...(parsed.siteConfig.hero || {}) },
            ecoWave: { ...DEFAULT_SITE_CONFIG.ecoWave, ...(parsed.siteConfig.ecoWave || {}) },
            catalogSection: {
              ...DEFAULT_SITE_CONFIG.catalogSection,
              ...(parsed.siteConfig.catalogSection || {}),
            },
            customBranding: {
              ...DEFAULT_SITE_CONFIG.customBranding,
              ...(parsed.siteConfig.customBranding || {}),
            },
            promoBanner: {
              ...DEFAULT_SITE_CONFIG.promoBanner,
              ...(parsed.siteConfig.promoBanner || {}),
            },
            contact: { ...DEFAULT_SITE_CONFIG.contact, ...(parsed.siteConfig.contact || {}) },
            sections: { ...DEFAULT_SITE_CONFIG.sections, ...(parsed.siteConfig.sections || {}) },
          },
          updatedAt: parsed.updatedAt || new Date().toISOString(),
        };
        return state;
      }
    } catch (err) {
      console.warn('⚠️ [CMS Store] Corrupt state file, recreating defaults:', err.message);
    }
  }

  state = {
    products: deepClone(defaultProductsSnapshot),
    oemSuites: [],
    promoBanners: [],
    siteConfig: deepClone(DEFAULT_SITE_CONFIG),
    updatedAt: new Date().toISOString(),
  };
  saveState();
  return state;
}

export function getPublicCmsState() {
  return {
    products: state.products,
    oemSuites: state.oemSuites || [],
    promoBanners: state.promoBanners || [],
    siteConfig: state.siteConfig,
    updatedAt: state.updatedAt,
  };
}

export function getProducts() {
  return state.products;
}

export function addProduct(input) {
  const newProduct = {
    id: `prd_${crypto.randomUUID().slice(0, 8)}`,
    name: input.name,
    category: input.category,
    badge: input.badge || 'Featured',
    badgeClass: input.badgeClass || 'badge-eco',
    spec: input.spec || '',
    price: input.price || 'Wholesale Rates',
    unit: input.unit || 'per Pac',
    features: Array.isArray(input.features) ? input.features : [],
    image: input.image || 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=600&auto=format&fit=crop&q=70',
    orderUrl: input.orderUrl || state.siteConfig.contact.storeUrl,
    showOnHome: Boolean(input.showOnHome),
    active: input.active !== false,
    updatedAt: new Date().toISOString(),
  };

  state.products.unshift(newProduct);
  state.updatedAt = new Date().toISOString();
  saveState();
  return newProduct;
}

export function updateProduct(id, patch) {
  const idx = state.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;

  state.products[idx] = {
    ...state.products[idx],
    ...patch,
    id: state.products[idx].id, // ID is immutable
    updatedAt: new Date().toISOString(),
  };
  state.updatedAt = new Date().toISOString();
  saveState();
  return state.products[idx];
}

export function deleteProduct(id) {
  const idx = state.products.findIndex((p) => p.id === id);
  if (idx === -1) return null;
  const [removed] = state.products.splice(idx, 1);
  state.updatedAt = new Date().toISOString();
  saveState();
  return removed;
}

export function updateSiteConfig(patch) {
  const next = { ...state.siteConfig };
  if (patch.hero) next.hero = { ...next.hero, ...patch.hero };
  if (Array.isArray(patch.tickerItems)) next.tickerItems = patch.tickerItems;
  if (patch.ecoWave) next.ecoWave = { ...next.ecoWave, ...patch.ecoWave };
  if (patch.catalogSection) next.catalogSection = { ...next.catalogSection, ...patch.catalogSection };
  if (patch.customBranding) next.customBranding = { ...next.customBranding, ...patch.customBranding };
  if (patch.promoBanner) next.promoBanner = { ...next.promoBanner, ...patch.promoBanner };
  if (patch.contact) next.contact = { ...next.contact, ...patch.contact };
  if (patch.sections) next.sections = { ...next.sections, ...patch.sections };

  state.siteConfig = next;
  state.updatedAt = new Date().toISOString();
  saveState();
  return state.siteConfig;
}

export function addOemSuite(input) {
  if (!Array.isArray(state.oemSuites)) state.oemSuites = [];
  const newSuite = {
    id: `oem_${crypto.randomUUID().slice(0, 8)}`,
    name: input.name,
    category: input.category || 'Custom Packaging',
    location: input.location || 'Nagpur',
    badge: input.badge || 'Custom OEM Suite',
    image: input.image,
    moq: input.moq || '500 Sets',
    leadTime: input.leadTime || '7–10 Days',
    finish: input.finish || 'Soy Inks',
    accentColor: input.accentColor || '#153622',
    features: Array.isArray(input.features) ? input.features : [],
    active: input.active !== false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  state.oemSuites.push(newSuite);
  state.updatedAt = new Date().toISOString();
  saveState();
  return newSuite;
}

export function updateOemSuite(id, patch) {
  if (!Array.isArray(state.oemSuites)) state.oemSuites = [];
  const idx = state.oemSuites.findIndex((s) => s.id === id);
  if (idx === -1) return null;

  state.oemSuites[idx] = {
    ...state.oemSuites[idx],
    ...patch,
    id: state.oemSuites[idx].id,
    updatedAt: new Date().toISOString(),
  };
  state.updatedAt = new Date().toISOString();
  saveState();
  return state.oemSuites[idx];
}

export function deleteOemSuite(id) {
  if (!Array.isArray(state.oemSuites)) state.oemSuites = [];
  const idx = state.oemSuites.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  const [removed] = state.oemSuites.splice(idx, 1);
  state.updatedAt = new Date().toISOString();
  saveState();
  return removed;
}

export function addPromoBanner(input) {
  if (!Array.isArray(state.promoBanners)) state.promoBanners = [];
  const banner = {
    id: `ban_${crypto.randomUUID().slice(0, 8)}`,
    displayMode: input.displayMode === 'poster' ? 'poster' : 'card',
    eyebrow: input.eyebrow || 'Special Day Offer',
    title: input.title || 'Special Offer',
    subtitle: input.subtitle || '',
    badgeText: input.badgeText || '',
    image: input.image || '',
    ctaLabel: input.ctaLabel || 'Claim Offer →',
    ctaUrl: input.ctaUrl || 'https://wa.me/919665668952',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  state.promoBanners.unshift(banner);
  if (input.setActive !== false) {
    state.siteConfig.promoBanner = {
      ...state.siteConfig.promoBanner,
      ...banner,
      enabled: true,
    };
  }
  state.updatedAt = new Date().toISOString();
  saveState();
  return { banner, promoBanner: state.siteConfig.promoBanner };
}

export function updatePromoBanner(id, patch) {
  if (!Array.isArray(state.promoBanners)) state.promoBanners = [];
  const idx = state.promoBanners.findIndex((b) => b.id === id);
  if (idx === -1) return null;

  state.promoBanners[idx] = {
    ...state.promoBanners[idx],
    ...patch,
    id: state.promoBanners[idx].id,
    updatedAt: new Date().toISOString(),
  };
  const updated = state.promoBanners[idx];
  if (state.siteConfig.promoBanner?.id === id) {
    state.siteConfig.promoBanner = {
      ...state.siteConfig.promoBanner,
      ...updated,
    };
  }
  state.updatedAt = new Date().toISOString();
  saveState();
  return { banner: updated, promoBanner: state.siteConfig.promoBanner };
}

export function activatePromoBanner(id) {
  if (!Array.isArray(state.promoBanners)) state.promoBanners = [];
  const found = state.promoBanners.find((b) => b.id === id);
  if (!found) return null;

  state.siteConfig.promoBanner = {
    ...state.siteConfig.promoBanner,
    ...found,
    enabled: true,
  };
  state.updatedAt = new Date().toISOString();
  saveState();
  return state.siteConfig.promoBanner;
}

export function deletePromoBanner(id) {
  if (!Array.isArray(state.promoBanners)) state.promoBanners = [];
  const idx = state.promoBanners.findIndex((b) => b.id === id);
  if (idx === -1) return null;
  const [removed] = state.promoBanners.splice(idx, 1);
  if (state.siteConfig.promoBanner?.id === id) {
    const fallback = state.promoBanners[0];
    state.siteConfig.promoBanner = fallback
      ? { ...DEFAULT_SITE_CONFIG.promoBanner, ...fallback, enabled: true }
      : { ...DEFAULT_SITE_CONFIG.promoBanner, enabled: false };
  }
  state.updatedAt = new Date().toISOString();
  saveState();
  return { removed, promoBanner: state.siteConfig.promoBanner };
}

export function resetCmsState() {
  state = {
    products: deepClone(defaultProductsSnapshot),
    oemSuites: [],
    promoBanners: [],
    siteConfig: deepClone(DEFAULT_SITE_CONFIG),
    updatedAt: new Date().toISOString(),
  };
  saveState();
  return getPublicCmsState();
}
