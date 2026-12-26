import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { apiClient } from '../lib/apiClient';
import { MASTER_PRODUCTS, DEFAULT_HOME_IDS as CATALOG_DEFAULT_HOME_IDS } from '../data/masterCatalog.js';
import { CLIENT_SUITES, buildOemSuiteFromCms } from '../data/clientSuites.js';

export const DEFAULT_HOME_IDS = CATALOG_DEFAULT_HOME_IDS;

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

function mergeSiteConfig(incoming) {
  if (!incoming || typeof incoming !== 'object') {
    return DEFAULT_SITE_CONFIG;
  }
  return {
    ...DEFAULT_SITE_CONFIG,
    ...incoming,
    hero: { ...DEFAULT_SITE_CONFIG.hero, ...(incoming.hero || {}) },
    tickerItems: Array.isArray(incoming.tickerItems) && incoming.tickerItems.length > 0
      ? incoming.tickerItems
      : DEFAULT_SITE_CONFIG.tickerItems,
    ecoWave: { ...DEFAULT_SITE_CONFIG.ecoWave, ...(incoming.ecoWave || {}) },
    catalogSection: { ...DEFAULT_SITE_CONFIG.catalogSection, ...(incoming.catalogSection || {}) },
    customBranding: { ...DEFAULT_SITE_CONFIG.customBranding, ...(incoming.customBranding || {}) },
    promoBanner: { ...DEFAULT_SITE_CONFIG.promoBanner, ...(incoming.promoBanner || {}) },
    contact: { ...DEFAULT_SITE_CONFIG.contact, ...(incoming.contact || {}) },
    sections: { ...DEFAULT_SITE_CONFIG.sections, ...(incoming.sections || {}) },
  };
}

function buildFallbackProducts() {
  return MASTER_PRODUCTS.map((p) => ({
    ...p,
    showOnHome: DEFAULT_HOME_IDS.includes(p.id),
    active: true,
  }));
}

const SiteContentContext = createContext(null);

export function SiteContentProvider({ children }) {
  const [products, setProducts] = useState(() => buildFallbackProducts());
  const [customOemSuites, setCustomOemSuites] = useState([]);
  const [siteConfig, setSiteConfig] = useState(DEFAULT_SITE_CONFIG);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const setCmsSnapshot = useCallback((snapshot) => {
    if (!snapshot) return;
    if (Array.isArray(snapshot.products)) {
      setProducts(snapshot.products.filter((p) => p.active !== false));
    }
    if (Array.isArray(snapshot.oemSuites)) {
      setCustomOemSuites(snapshot.oemSuites);
    }
    if (snapshot.siteConfig) {
      setSiteConfig(mergeSiteConfig(snapshot.siteConfig));
    }
    setUsingFallback(false);
  }, []);

  const refreshContent = useCallback(async () => {
    try {
      const res = await apiClient.get('/cms/public');
      if (res?.data) {
        setCmsSnapshot(res.data);
      } else {
        setUsingFallback(true);
      }
    } catch {
      // Graceful offline fallback to static catalog & default copy
      setUsingFallback(true);
    } finally {
      setLoading(false);
    }
  }, [setCmsSnapshot]);

  useEffect(() => {
    refreshContent();
  }, [refreshContent]);

  const homeProducts = useMemo(
    () => products.filter((p) => p.active !== false && Boolean(p.showOnHome)),
    [products]
  );

  const oemSuites = useMemo(() => {
    const activeCustom = customOemSuites
      .filter((s) => s.active !== false)
      .map((raw, i) => buildOemSuiteFromCms(raw, CLIENT_SUITES.length + i));
    return [...CLIENT_SUITES, ...activeCustom];
  }, [customOemSuites]);

  const value = useMemo(
    () => ({
      products,
      homeProducts,
      oemSuites,
      customOemSuites,
      siteConfig,
      loading,
      usingFallback,
      refreshContent,
      setCmsSnapshot,
    }),
    [products, homeProducts, oemSuites, customOemSuites, siteConfig, loading, usingFallback, refreshContent, setCmsSnapshot]
  );

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
}

export function useSiteContent() {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    throw new Error('useSiteContent must be used inside a SiteContentProvider');
  }
  return ctx;
}
