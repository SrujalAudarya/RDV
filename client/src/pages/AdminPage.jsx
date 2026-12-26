import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { apiClient } from '../lib/apiClient';
import { useAuth } from '../context/AuthContext';
import { useSiteContent } from '../context/SiteContentContext';
import { CATEGORIES } from '../data/masterCatalog.js';
import { CLIENT_SUITES } from '../data/clientSuites.js';
import SpecialBannerModal from '../components/SpecialBannerModal';

const OEM_COLOR_PRESETS = [
  { label: 'Emerald', value: '#153622' },
  { label: 'Maroon', value: '#881337' },
  { label: 'Matte Noir', value: '#18181B' },
  { label: 'Chai Teal', value: '#0D5C52' },
  { label: 'Blue', value: '#1E3A8A' },
];

const EMPTY_OEM_FORM = {
  id: null,
  name: '',
  category: 'Cloud Kitchen & Cafe',
  location: 'Nagpur',
  badge: 'Custom OEM Suite',
  image: '',
  moq: '500 Sets',
  leadTime: '7–10 Days',
  finish: 'Soy Inks',
  accentColor: '#153622',
  featuresText: 'Custom printed kraft carry bag\nBranded cups or food boxes\nFree 3D die-line proof within 24 hrs',
  active: true,
};

const PRODUCT_CATEGORIES = CATEGORIES.filter((c) => c.id !== 'all');

const BADGE_CLASS_OPTIONS = [
  { value: 'badge-eco', label: 'Green (Eco)' },
  { value: 'badge-hot', label: 'Red (Best Seller)' },
  { value: 'badge-gold', label: 'Gold (Premium)' },
  { value: 'badge-blue', label: 'Blue (Certified)' },
];

const SECTION_META = [
  { key: 'ticker', label: 'Top Scrolling Strip', desc: 'Shows badges right under the main banner' },
  { key: 'smartDesign', label: 'Feature Photo Slider', desc: 'Slides showing product benefits' },
  { key: 'ecoWave', label: 'Eco Benefits Banner', desc: 'Green sugarcane-to-soil story section' },
  { key: 'sectors', label: 'Industries We Serve', desc: 'Hotels, weddings, cafes & hospitals cards' },
  { key: 'catalog', label: 'Featured Products', desc: 'Shows only items you mark "On Home"' },
  { key: 'pillars', label: 'Why Choose RDV', desc: 'Quality & plastic vs bagasse comparison' },
  { key: 'customBranding', label: 'Custom Logo Showcase', desc: 'Real client branded packaging photos' },
  { key: 'certifications', label: 'Certificates Row', desc: '3D framed lab & compliance seals' },
  { key: 'testimonials', label: 'Customer Reviews', desc: 'Scrolling feedback from buyers' },
  { key: 'impactCalculator', label: 'Plastic Saved Calculator', desc: 'Interactive slider for visitors' },
  { key: 'showroom', label: 'Photo Gallery', desc: 'Showroom & product photo grid' },
  { key: 'inquiry', label: 'Get Quote Form', desc: 'Inquiry form at bottom of Home page' },
  { key: 'map', label: 'Nagpur Map', desc: 'Google Map & shop timings' },
];

const INQUIRY_STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'contacted', label: 'Called Buyer' },
  { value: 'quoted', label: 'Price Sent' },
  { value: 'fulfilled', label: 'Order Done' },
  { value: 'archived', label: 'Closed' },
];

const SAMPLE_STATUS_OPTIONS = [
  { value: 'pending', label: 'Waiting' },
  { value: 'packed', label: 'Packed' },
  { value: 'dispatched', label: 'Sent by Courier' },
  { value: 'delivered', label: 'Delivered' },
];

const EMPTY_BANNER_FORM = {
  id: null,
  displayMode: 'card',
  eyebrow: 'Special Day Offer',
  title: '',
  subtitle: '',
  badgeText: '',
  image: '',
  ctaLabel: 'Claim Offer on WhatsApp →',
  ctaUrl: 'https://wa.me/919665668952?text=Hello%20RDV%2C%20I%20saw%20your%20special%20offer%20and%20want%20details.',
  setActive: true,
};

const EMPTY_PRODUCT_FORM = {
  id: null,
  name: '',
  category: 'bagasse',
  badge: '100% Compostable',
  badgeClass: 'badge-eco',
  spec: '',
  price: '₹130',
  unit: 'per Pac (25 pcs)',
  featuresText: '100% Compostable\nMicrowave Safe\nOil & Leak Proof',
  image: '',
  orderUrl: 'https://vyaparapp.in/store/smitadisposableandplastics',
  showOnHome: false,
  active: true,
};

export default function AdminPage({ onNavigatePage }) {
  const { user, logout } = useAuth();
  const { setCmsSnapshot, refreshContent } = useSiteContent();

  // Simple 4-tab structure (+ 1 small "More" tab for Reset/History)
  const [tab, setTab] = useState('home'); // 'home' | 'products' | 'website' | 'orders' | 'more'
  const [websiteSub, setWebsiteSub] = useState('sections'); // 'sections' | 'banner' | 'contact'
  const [productLayout, setProductLayout] = useState('cards'); // 'cards' | 'list'

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(null);

  const [overview, setOverview] = useState(null);
  const [cmsProducts, setCmsProducts] = useState([]);
  const [customOemSuites, setCustomOemSuites] = useState([]);
  const [promoBanners, setPromoBanners] = useState([]);
  const [siteConfig, setSiteConfig] = useState(null);
  const [inquiries, setInquiries] = useState([]);
  const [samples, setSamples] = useState([]);
  const [auditLogs, setAuditLogs] = useState([]);
  const [health, setHealth] = useState(null);

  // Product Manager state
  const [productSearch, setProductSearch] = useState('');
  const [productCatFilter, setProductCatFilter] = useState('all');
  const [productHomeFilter, setProductHomeFilter] = useState('all');
  const [editingProduct, setEditingProduct] = useState(null);
  const [editingOem, setEditingOem] = useState(null);
  const [editingBanner, setEditingBanner] = useState(null);
  const [uploadingBannerImg, setUploadingBannerImg] = useState(false);
  const [previewPromo, setPreviewPromo] = useState(false);
  const [previewPromoConfig, setPreviewPromoConfig] = useState(null);

  // Ticker quick-add
  const [newTickerItem, setNewTickerItem] = useState('');

  // Reset confirmation
  const [resetConfirmText, setResetConfirmText] = useState('');

  const showToast = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3600);
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cmsRes, overviewRes, inqRes, smpRes, logRes, healthRes] = await Promise.all([
        apiClient.get('/admin/cms'),
        apiClient.get('/dashboard/overview'),
        apiClient.get('/dashboard/inquiries'),
        apiClient.get('/dashboard/samples'),
        apiClient.get('/dashboard/audit-logs'),
        apiClient.get('/health'),
      ]);
      if (cmsRes?.data) {
        setCmsProducts(cmsRes.data.products || []);
        setCustomOemSuites(cmsRes.data.oemSuites || []);
        setPromoBanners(cmsRes.data.promoBanners || []);
        setSiteConfig(cmsRes.data.siteConfig || null);
      }
      setOverview(overviewRes?.data || null);
      setInquiries(inqRes?.data || []);
      setSamples(smpRes?.data || []);
      setAuditLogs(logRes?.data || []);
      setHealth(healthRes || null);
    } catch (err) {
      showToast('error', err.message || 'Could not load data. Check if the server is running.');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const homeCount = useMemo(
    () => cmsProducts.filter((p) => p.showOnHome && p.active !== false).length,
    [cmsProducts]
  );

  const visibleCount = useMemo(
    () => cmsProducts.filter((p) => p.active !== false).length,
    [cmsProducts]
  );

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return cmsProducts.filter((p) => {
      if (productCatFilter !== 'all' && p.category !== productCatFilter) return false;
      if (productHomeFilter === 'home' && !p.showOnHome) return false;
      if (productHomeFilter === 'hidden' && p.active !== false) return false;
      if (!q) return true;
      return (
        (p.name || '').toLowerCase().includes(q) ||
        (p.category || '').toLowerCase().includes(q) ||
        (p.price || '').toLowerCase().includes(q)
      );
    });
  }, [cmsProducts, productSearch, productCatFilter, productHomeFilter]);

  const openAddProduct = () => {
    setEditingProduct({
      ...EMPTY_PRODUCT_FORM,
      orderUrl: siteConfig?.contact?.storeUrl || EMPTY_PRODUCT_FORM.orderUrl,
    });
  };

  const openEditProduct = (product) => {
    setEditingProduct({
      id: product.id,
      name: product.name || '',
      category: product.category || 'bagasse',
      badge: product.badge || '',
      badgeClass: product.badgeClass || 'badge-eco',
      spec: product.spec || '',
      price: product.price || '',
      unit: product.unit || '',
      featuresText: Array.isArray(product.features) ? product.features.join('\n') : '',
      image: product.image || '',
      orderUrl: product.orderUrl || '',
      showOnHome: Boolean(product.showOnHome),
      active: product.active !== false,
    });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    setSaving(true);
    try {
      const features = editingProduct.featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const payload = {
        name: editingProduct.name.trim(),
        category: editingProduct.category,
        badge: editingProduct.badge.trim() || 'Featured',
        badgeClass: editingProduct.badgeClass,
        spec: editingProduct.spec.trim(),
        price: editingProduct.price.trim() || 'Wholesale Rates',
        unit: editingProduct.unit.trim() || 'per Pac',
        features,
        image: editingProduct.image.trim(),
        orderUrl: editingProduct.orderUrl.trim(),
        showOnHome: Boolean(editingProduct.showOnHome),
        active: Boolean(editingProduct.active),
      };

      if (editingProduct.id) {
        const res = await apiClient.patch(`/admin/products/${editingProduct.id}`, payload);
        setCmsProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? res.data : p)));
        showToast('success', `Saved changes to "${res.data.name}"!`);
      } else {
        const res = await apiClient.post('/admin/products', payload);
        setCmsProducts((prev) => [res.data, ...prev]);
        showToast('success', `Added "${res.data.name}" to your website!`);
      }

      setEditingProduct(null);
      await refreshContent();
      const logRes = await apiClient.get('/dashboard/audit-logs');
      setAuditLogs(logRes?.data || []);
    } catch (err) {
      showToast('error', err.message || 'Could not save product. Please check the name, price, and links.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleProductField = async (product, field) => {
    const nextValue = field === 'active' ? product.active === false : !product[field];
    try {
      const res = await apiClient.patch(`/admin/products/${product.id}`, { [field]: nextValue });
      setCmsProducts((prev) => prev.map((p) => (p.id === product.id ? res.data : p)));
      await refreshContent();
      if (field === 'showOnHome') {
        showToast(
          'success',
          nextValue ? `Added "${product.name}" to Home page!` : `Removed "${product.name}" from Home page.`
        );
      } else {
        showToast(
          'success',
          nextValue ? `"${product.name}" is now visible to buyers.` : `"${product.name}" is now hidden.`
        );
      }
    } catch (err) {
      showToast('error', err.message || 'Could not update product.');
    }
  };

  const handleDeleteProduct = async (product) => {
    const ok = window.confirm(`Delete "${product.name}" from your website? This cannot be undone.`);
    if (!ok) return;
    try {
      await apiClient.del(`/admin/products/${product.id}`);
      setCmsProducts((prev) => prev.filter((p) => p.id !== product.id));
      await refreshContent();
      showToast('success', `Deleted "${product.name}".`);
    } catch (err) {
      showToast('error', err.message || 'Could not delete product.');
    }
  };

  const openAddOem = () => {
    setEditingOem({ ...EMPTY_OEM_FORM });
  };

  const openEditOem = (suite) => {
    setEditingOem({
      id: suite.id,
      name: suite.name || '',
      category: suite.category || '',
      location: suite.location || 'Nagpur',
      badge: suite.badge || 'Custom OEM Suite',
      image: suite.image || '',
      moq: suite.moq || '500 Sets',
      leadTime: suite.leadTime || '7–10 Days',
      finish: suite.finish || 'Soy Inks',
      accentColor: suite.accentColor || '#153622',
      featuresText: Array.isArray(suite.features) ? suite.features.join('\n') : '',
      active: suite.active !== false,
    });
  };

  const handleSaveOem = async (e) => {
    e.preventDefault();
    if (!editingOem) return;
    setSaving(true);
    try {
      const features = editingOem.featuresText
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);

      const payload = {
        name: editingOem.name.trim(),
        category: editingOem.category.trim() || 'Custom Packaging',
        location: editingOem.location.trim() || 'Nagpur',
        badge: editingOem.badge.trim() || 'Custom OEM Suite',
        image: editingOem.image.trim(),
        moq: editingOem.moq.trim() || '500 Sets',
        leadTime: editingOem.leadTime.trim() || '7–10 Days',
        finish: editingOem.finish.trim() || 'Soy Inks',
        accentColor: editingOem.accentColor || '#153622',
        features,
        active: Boolean(editingOem.active),
      };

      if (editingOem.id) {
        const res = await apiClient.patch(`/admin/oem-suites/${editingOem.id}`, payload);
        setCustomOemSuites((prev) => prev.map((s) => (s.id === editingOem.id ? res.data : s)));
        showToast('success', `Updated Custom OEM brand "${res.data.name}"!`);
      } else {
        const res = await apiClient.post('/admin/oem-suites', payload);
        setCustomOemSuites((prev) => [...prev, res.data]);
        showToast('success', `Added "${res.data.name}" to Home, About & Custom OEM!`);
      }

      setEditingOem(null);
      await refreshContent();
      const logRes = await apiClient.get('/dashboard/audit-logs');
      setAuditLogs(logRes?.data || []);
    } catch (err) {
      showToast('error', err.message || 'Could not save OEM brand. Check the name and https:// photo link.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleOemActive = async (suite) => {
    const nextActive = suite.active === false;
    try {
      const res = await apiClient.patch(`/admin/oem-suites/${suite.id}`, { active: nextActive });
      setCustomOemSuites((prev) => prev.map((s) => (s.id === suite.id ? res.data : s)));
      await refreshContent();
      showToast('success', nextActive ? `"${suite.name}" is now visible.` : `"${suite.name}" is now hidden.`);
    } catch (err) {
      showToast('error', err.message || 'Could not update OEM visibility.');
    }
  };

  const handleDeleteOem = async (suite) => {
    const ok = window.confirm(`Delete Custom OEM brand "${suite.name}"?`);
    if (!ok) return;
    try {
      await apiClient.del(`/admin/oem-suites/${suite.id}`);
      setCustomOemSuites((prev) => prev.filter((s) => s.id !== suite.id));
      await refreshContent();
      showToast('success', `Deleted "${suite.name}".`);
    } catch (err) {
      showToast('error', err.message || 'Could not delete OEM brand.');
    }
  };

  const openAddBanner = () => {
    setEditingBanner({ ...EMPTY_BANNER_FORM });
  };

  const openEditBanner = (b) => {
    setEditingBanner({
      id: b.id,
      displayMode: b.displayMode || 'card',
      eyebrow: b.eyebrow || '',
      title: b.title || '',
      subtitle: b.subtitle || '',
      badgeText: b.badgeText || '',
      image: b.image || '',
      ctaLabel: b.ctaLabel || 'Claim Offer →',
      ctaUrl: b.ctaUrl || 'https://wa.me/919665668952',
      setActive: siteConfig?.promoBanner?.id === b.id,
    });
  };

  const handleUploadBannerFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      showToast('error', 'Please pick a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      showToast('error', 'Please pick an image smaller than 2 MB.');
      return;
    }
    setUploadingBannerImg(true);
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      const res = await apiClient.post('/admin/upload-banner', { dataUrl });
      if (res?.data?.url) {
        setEditingBanner((p) => (p ? { ...p, image: res.data.url } : p));
        showToast('success', 'Image uploaded!');
      }
    } catch (err) {
      showToast('error', err.message || 'Image upload failed.');
    } finally {
      setUploadingBannerImg(false);
      e.target.value = '';
    }
  };

  const handleSaveBanner = async (e) => {
    e.preventDefault();
    if (!editingBanner) return;
    setSaving(true);
    try {
      const payload = {
        displayMode: editingBanner.displayMode === 'poster' ? 'poster' : 'card',
        eyebrow: editingBanner.eyebrow.trim(),
        title: editingBanner.title.trim(),
        subtitle: editingBanner.subtitle.trim(),
        badgeText: editingBanner.badgeText.trim(),
        image: editingBanner.image.trim(),
        ctaLabel: editingBanner.ctaLabel.trim() || 'Claim Offer →',
        ctaUrl: editingBanner.ctaUrl.trim() || 'https://wa.me/919665668952',
        setActive: Boolean(editingBanner.setActive),
      };

      if (editingBanner.id) {
        const res = await apiClient.patch(`/admin/promo-banners/${editingBanner.id}`, payload);
        setPromoBanners((prev) => prev.map((b) => (b.id === editingBanner.id ? res.data.banner : b)));
        if (payload.setActive) {
          const act = await apiClient.post(`/admin/promo-banners/${editingBanner.id}/activate`, {});
          setSiteConfig((prev) => ({ ...prev, promoBanner: act.data }));
        } else if (res.data.promoBanner) {
          setSiteConfig((prev) => ({ ...prev, promoBanner: res.data.promoBanner }));
        }
        showToast('success', `Updated ad banner "${res.data.banner.title}"!`);
      } else {
        const res = await apiClient.post('/admin/promo-banners', payload);
        setPromoBanners((prev) => [res.data.banner, ...prev]);
        setSiteConfig((prev) => ({ ...prev, promoBanner: res.data.promoBanner }));
        showToast('success', `Added ad banner "${res.data.banner.title}"!`);
      }
      setEditingBanner(null);
      await refreshContent();
    } catch (err) {
      showToast('error', err.message || 'Could not save ad banner.');
    } finally {
      setSaving(false);
    }
  };

  const handleActivateBanner = async (b) => {
    try {
      const res = await apiClient.post(`/admin/promo-banners/${b.id}/activate`, {});
      setSiteConfig((prev) => ({ ...prev, promoBanner: res.data }));
      await refreshContent();
      showToast('success', `"${b.title}" is now live on first visit!`);
    } catch (err) {
      showToast('error', err.message || 'Could not activate banner.');
    }
  };

  const handleDeleteBanner = async (b) => {
    const ok = window.confirm(`Delete ad banner "${b.title}"?`);
    if (!ok) return;
    try {
      const res = await apiClient.del(`/admin/promo-banners/${b.id}`);
      setPromoBanners((prev) => prev.filter((x) => x.id !== b.id));
      if (res?.data?.promoBanner) {
        setSiteConfig((prev) => ({ ...prev, promoBanner: res.data.promoBanner }));
      }
      await refreshContent();
      showToast('success', `Deleted "${b.title}".`);
    } catch (err) {
      showToast('error', err.message || 'Could not delete banner.');
    }
  };

  const handleSaveSiteConfig = async (patch, successMessage = 'Saved! Your website is updated.') => {
    setSaving(true);
    try {
      const res = await apiClient.patch('/admin/site-config', patch);
      setSiteConfig(res.data);
      setCmsSnapshot({ products: cmsProducts, siteConfig: res.data });
      showToast('success', successMessage);
      const logRes = await apiClient.get('/dashboard/audit-logs');
      setAuditLogs(logRes?.data || []);
    } catch (err) {
      showToast('error', err.message || 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleSection = async (key) => {
    if (!siteConfig) return;
    const nextEnabled = !siteConfig.sections?.[key];
    setSiteConfig((prev) => ({
      ...prev,
      sections: { ...prev.sections, [key]: nextEnabled },
    }));
    const label = SECTION_META.find((s) => s.key === key)?.label || key;
    await handleSaveSiteConfig(
      { sections: { [key]: nextEnabled } },
      nextEnabled ? `"${label}" is now ON.` : `"${label}" is now hidden.`
    );
  };

  const handleUpdateInquiryStatus = async (id, status) => {
    try {
      const res = await apiClient.patch(`/dashboard/inquiries/${id}`, { status });
      setInquiries((prev) => prev.map((inq) => (inq.id === id ? res.data : inq)));
      showToast('success', 'Customer inquiry status updated.');
    } catch (err) {
      showToast('error', err.message || 'Could not update inquiry.');
    }
  };

  const handleUpdateSampleStatus = async (id, status) => {
    try {
      const res = await apiClient.patch(`/dashboard/samples/${id}`, { status });
      setSamples((prev) => prev.map((smp) => (smp.id === id ? res.data : smp)));
      showToast('success', 'Sample box status updated.');
    } catch (err) {
      showToast('error', err.message || 'Could not update sample status.');
    }
  };

  const handleResetCms = async () => {
    if (resetConfirmText.trim().toUpperCase() !== 'RESET') {
      showToast('error', 'Please type RESET first.');
      return;
    }
    setSaving(true);
    try {
      const res = await apiClient.post('/admin/cms/reset', {});
      if (res?.data) {
        setCmsProducts(res.data.products || []);
        setCustomOemSuites(res.data.oemSuites || []);
        setPromoBanners(res.data.promoBanners || []);
        setSiteConfig(res.data.siteConfig || null);
        setCmsSnapshot(res.data);
      }
      setResetConfirmText('');
      showToast('success', 'Website reset back to original default products & text.');
    } catch (err) {
      showToast('error', err.message || 'Could not reset website.');
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    if (onNavigatePage) onNavigatePage('home');
  };

  const mainTabs = [
    { id: 'home', label: 'Start Here', icon: '🏠' },
    { id: 'products', label: 'Products', icon: '📦', count: cmsProducts.length },
    { id: 'oem', label: 'Custom OEM', icon: '✨', count: CLIENT_SUITES.length + customOemSuites.length },
    { id: 'website', label: 'Website Text', icon: '🎨' },
    { id: 'orders', label: 'Messages', icon: '📩', count: inquiries.length + samples.length },
    { id: 'more', label: 'More', icon: '⚙️' },
  ];

  return (
    <div className="adm-shell">
      <div className="adm-wrap">
        {/* Clean Top Navigation Bar — Simple & Easy to Scan */}
        <header className="adm-header">
          <div className="adm-brand">
            <span className="adm-logo-circle">R</span>
            <div>
              <strong>RDV Control Panel</strong>
              <small>Signed in as {user?.email || 'Admin'}</small>
            </div>
          </div>

          <nav className="adm-tabs" aria-label="Admin Sections">
            {mainTabs.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`adm-tab ${tab === t.id ? 'is-active' : ''}`}
                onClick={() => setTab(t.id)}
              >
                <span>{t.icon}</span>
                <span>{t.label}</span>
                {typeof t.count === 'number' && <em className="adm-tab-badge">{t.count}</em>}
              </button>
            ))}
          </nav>

          <div className="adm-header-right">
            <button type="button" className="adm-pill-btn" onClick={() => onNavigatePage?.('home')}>
              Open Site ↗
            </button>
            <button type="button" className="adm-pill-btn is-danger" onClick={handleLogout}>
              Log Out
            </button>
          </div>
        </header>

        {/* Simple Green/Red Notification */}
        {toast && (
          <div className={`adm-toast ${toast.type === 'error' ? 'is-err' : 'is-ok'}`} role="status">
            <span>{toast.type === 'error' ? '⚠️ ' : '✓ '} {toast.message}</span>
            <button type="button" onClick={() => setToast(null)}>×</button>
          </div>
        )}

        {loading ? (
          <div className="adm-card adm-loading">Loading your website dashboard...</div>
        ) : (
          <main className="adm-body">
            {/* ==================== TAB 1: START HERE ==================== */}
            {tab === 'home' && (
              <>
                <div className="adm-welcome">
                  <div>
                    <h1>Hello! What would you like to update?</h1>
                    <p>Everything you change here updates your live website right away.</p>
                  </div>
                  <button type="button" className="adm-cta-btn" onClick={openAddProduct}>
                    + Add New Product
                  </button>
                </div>

                {/* 4 Clickable Summary Numbers */}
                <div className="adm-stats-grid">
                  <button type="button" className="adm-stat-card" onClick={() => { setProductHomeFilter('all'); setTab('products'); }}>
                    <span className="adm-stat-emoji">📦</span>
                    <strong>{cmsProducts.length}</strong>
                    <span>Total Products</span>
                    <small>{visibleCount} visible in store</small>
                  </button>
                  <button type="button" className="adm-stat-card is-gold" onClick={() => { setProductHomeFilter('home'); setTab('products'); }}>
                    <span className="adm-stat-emoji">⭐</span>
                    <strong>{homeCount}</strong>
                    <span>On Home Page</span>
                    <small>Tap to pick which ones</small>
                  </button>
                  <button type="button" className="adm-stat-card is-coral" onClick={() => setTab('orders')}>
                    <span className="adm-stat-emoji">💬</span>
                    <strong>{inquiries.length}</strong>
                    <span>Customer Quotes</span>
                    <small>{overview?.openInquiries ?? 0} waiting for reply</small>
                  </button>
                  <button type="button" className="adm-stat-card is-blue" onClick={() => setTab('orders')}>
                    <span className="adm-stat-emoji">🎁</span>
                    <strong>{samples.length}</strong>
                    <span>Sample Box Requests</span>
                    <small>{overview?.pendingSamples ?? 0} to send out</small>
                  </button>
                </div>

                {/* 4 Crystal-Clear Task Cards */}
                <h2 className="adm-sec-heading">Common Tasks</h2>
                <div className="adm-guide-grid">
                  <button type="button" className="adm-guide-card" onClick={openAddProduct}>
                    <span className="adm-guide-icon">➕</span>
                    <div>
                      <strong>Add a New Product</strong>
                      <p>Upload a photo link, set the price, and choose its category.</p>
                    </div>
                  </button>
                  <button type="button" className="adm-guide-card" onClick={() => { setProductHomeFilter('all'); setTab('products'); }}>
                    <span className="adm-guide-icon">⭐</span>
                    <div>
                      <strong>Pick Home Page Products</strong>
                      <p>Click the star button on any item to show or hide it on Home.</p>
                    </div>
                  </button>
                  <button type="button" className="adm-guide-card" onClick={() => { setWebsiteSub('sections'); setTab('website'); }}>
                    <span className="adm-guide-icon">🎨</span>
                    <div>
                      <strong>Edit Text, Banner &amp; Phone</strong>
                      <p>Turn sections on/off, update headlines, phone numbers, or address.</p>
                    </div>
                  </button>
                  <button type="button" className="adm-guide-card" onClick={openAddOem}>
                    <span className="adm-guide-icon">✨</span>
                    <div>
                      <strong>Add a Custom OEM Brand</strong>
                      <p>Insert new client-branded packaging shown on Home, About &amp; OEM.</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    className="adm-guide-card"
                    onClick={() => {
                      setWebsiteSub('promo');
                      setTab('website');
                    }}
                  >
                    <span className="adm-guide-icon">📣</span>
                    <div>
                      <strong>Add Ad / Special Day Banner</strong>
                      <p>Upload a festival poster or offer popup shown on first load.</p>
                    </div>
                  </button>
                  <button type="button" className="adm-guide-card" onClick={() => setTab('orders')}>
                    <span className="adm-guide-icon">📩</span>
                    <div>
                      <strong>See Customer Messages</strong>
                      <p>Check who asked for a price quote or a free sample box.</p>
                    </div>
                  </button>
                </div>
              </>
            )}

            {/* ==================== TAB 2: PRODUCTS ==================== */}
            {tab === 'products' && (
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Your Products ({filteredProducts.length})</h2>
                    <p>
                      Click <strong>⭐ On Home</strong> to feature a product on the Home page. Click <strong>Edit</strong> to change its name, price, or photo.
                    </p>
                  </div>
                  <div className="adm-head-actions">
                    <div className="adm-view-switch">
                      <button
                        type="button"
                        className={productLayout === 'cards' ? 'is-active' : ''}
                        onClick={() => setProductLayout('cards')}
                      >
                        Cards
                      </button>
                      <button
                        type="button"
                        className={productLayout === 'list' ? 'is-active' : ''}
                        onClick={() => setProductLayout('list')}
                      >
                        List
                      </button>
                    </div>
                    <button type="button" className="adm-cta-btn" onClick={openAddProduct}>
                      + Add Product
                    </button>
                  </div>
                </div>

                {/* Simple Filter Strip */}
                <div className="adm-filter-bar">
                  <input
                    type="text"
                    className="adm-input"
                    placeholder="🔍 Search product name or price..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                  />
                  <select
                    className="adm-input"
                    value={productCatFilter}
                    onChange={(e) => setProductCatFilter(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{c.label}</option>
                    ))}
                  </select>
                  <div className="adm-chip-group">
                    <button
                      type="button"
                      className={productHomeFilter === 'all' ? 'is-active' : ''}
                      onClick={() => setProductHomeFilter('all')}
                    >
                      All ({cmsProducts.length})
                    </button>
                    <button
                      type="button"
                      className={productHomeFilter === 'home' ? 'is-active' : ''}
                      onClick={() => setProductHomeFilter('home')}
                    >
                      ⭐ On Home ({homeCount})
                    </button>
                    <button
                      type="button"
                      className={productHomeFilter === 'hidden' ? 'is-active' : ''}
                      onClick={() => setProductHomeFilter('hidden')}
                    >
                      Hidden
                    </button>
                  </div>
                </div>

                {filteredProducts.length === 0 ? (
                  <div className="adm-empty">
                    No products found. Try clearing the search or picking &ldquo;All&rdquo;.
                  </div>
                ) : productLayout === 'cards' ? (
                  /* Friendly Visual Product Cards Grid */
                  <div className="adm-prod-grid">
                    {filteredProducts.map((p) => {
                      const isVisible = p.active !== false;
                      return (
                        <article key={p.id} className={`adm-prod-card ${!isVisible ? 'is-dim' : ''}`}>
                          <div className="adm-prod-img">
                            <img
                              src={p.image}
                              alt={p.name}
                              loading="lazy"
                              onError={(e) => { e.currentTarget.style.opacity = '0.2'; }}
                            />
                            {p.showOnHome && <span className="adm-home-ribbon">⭐ On Home</span>}
                          </div>

                          <div className="adm-prod-body">
                            <h3>{p.name}</h3>
                            <div className="adm-prod-price">
                              <strong>{p.price}</strong>
                              <span>{p.unit}</span>
                            </div>

                            <div className="adm-prod-toggles">
                              <button
                                type="button"
                                className={`adm-toggle-btn ${p.showOnHome ? 'is-gold' : ''}`}
                                onClick={() => handleToggleProductField(p, 'showOnHome')}
                              >
                                {p.showOnHome ? '★ On Home' : '☆ Add to Home'}
                              </button>
                              <button
                                type="button"
                                className={`adm-toggle-btn ${isVisible ? 'is-green' : ''}`}
                                onClick={() => handleToggleProductField(p, 'active')}
                              >
                                {isVisible ? '● Visible' : '○ Hidden'}
                              </button>
                            </div>

                            <div className="adm-prod-actions">
                              <button type="button" className="adm-sm-btn" onClick={() => openEditProduct(p)}>
                                ✏️ Edit
                              </button>
                              <button type="button" className="adm-sm-btn is-del" onClick={() => handleDeleteProduct(p)}>
                                🗑 Delete
                              </button>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  /* Simple Compact List View */
                  <div className="adm-list-wrap">
                    {filteredProducts.map((p) => {
                      const isVisible = p.active !== false;
                      return (
                        <div key={p.id} className="adm-list-row">
                          <img src={p.image} alt={p.name} className="adm-list-thumb" />
                          <div className="adm-list-info">
                            <strong>{p.name}</strong>
                            <small>{p.price} &bull; {p.unit}</small>
                          </div>
                          <div className="adm-list-btns">
                            <button
                              type="button"
                              className={`adm-toggle-btn ${p.showOnHome ? 'is-gold' : ''}`}
                              onClick={() => handleToggleProductField(p, 'showOnHome')}
                            >
                              {p.showOnHome ? '★ On Home' : '☆ Home'}
                            </button>
                            <button
                              type="button"
                              className={`adm-toggle-btn ${isVisible ? 'is-green' : ''}`}
                              onClick={() => handleToggleProductField(p, 'active')}
                            >
                              {isVisible ? 'Visible' : 'Hidden'}
                            </button>
                            <button type="button" className="adm-sm-btn" onClick={() => openEditProduct(p)}>
                              Edit
                            </button>
                            <button type="button" className="adm-sm-btn is-del" onClick={() => handleDeleteProduct(p)}>
                              Delete
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ==================== TAB 2.5: CUSTOM OEM BRANDS ==================== */}
            {tab === 'oem' && (
              <div className="adm-card">
                <div className="adm-card-head">
                  <div>
                    <h2>Custom OEM Packaging Brands ({CLIENT_SUITES.length + customOemSuites.length})</h2>
                    <p>
                      Any brand you add here shows automatically on <strong>Home</strong>, <strong>Custom OEM</strong>, and <strong>About</strong> with 3D Focus Mode.
                    </p>
                  </div>
                  <button type="button" className="adm-cta-btn" onClick={openAddOem}>
                    + Add OEM Brand
                  </button>
                </div>

                {customOemSuites.length > 0 && (
                  <>
                    <h3 className="adm-mini-title">Added by Admin ({customOemSuites.length})</h3>
                    <div className="adm-prod-grid" style={{ marginBottom: 24 }}>
                      {customOemSuites.map((suite) => {
                        const isVisible = suite.active !== false;
                        return (
                          <article key={suite.id} className={`adm-prod-card ${!isVisible ? 'is-dim' : ''}`}>
                            <div className="adm-prod-img">
                              <img
                                src={suite.image}
                                alt={suite.name}
                                loading="lazy"
                                style={{ mixBlendMode: 'normal', borderRadius: 10 }}
                                onError={(e) => { e.currentTarget.style.opacity = '0.2'; }}
                              />
                              <span
                                className="adm-home-ribbon"
                                style={{
                                  background: suite.accentColor || '#153622',
                                  color: '#FFFFFF',
                                  borderColor: 'transparent',
                                }}
                              >
                                Custom
                              </span>
                            </div>
                            <div className="adm-prod-body">
                              <h3>{suite.name}</h3>
                              <div className="adm-prod-price">
                                <strong>{suite.moq}</strong>
                                <span>{suite.badge}</span>
                              </div>
                              <button
                                type="button"
                                className={`adm-toggle-btn ${isVisible ? 'is-green' : ''}`}
                                onClick={() => handleToggleOemActive(suite)}
                              >
                                {isVisible ? '● Showing on Website' : '○ Hidden'}
                              </button>
                              <div className="adm-prod-actions">
                                <button type="button" className="adm-sm-btn" onClick={() => openEditOem(suite)}>
                                  ✏️ Edit
                                </button>
                                <button type="button" className="adm-sm-btn is-del" onClick={() => handleDeleteOem(suite)}>
                                  🗑 Delete
                                </button>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </>
                )}

                <h3 className="adm-mini-title">Built-in Showcase Brands ({CLIENT_SUITES.length})</h3>
                <div className="adm-prod-grid">
                  {CLIENT_SUITES.map((suite) => (
                    <article key={suite.id} className="adm-prod-card">
                      <div className="adm-prod-img">
                        <img
                          src={suite.image}
                          alt={suite.name}
                          loading="lazy"
                          style={{ mixBlendMode: 'normal', borderRadius: 10 }}
                        />
                        <span className="adm-home-ribbon">Built-in</span>
                      </div>
                      <div className="adm-prod-body">
                        <h3>{suite.name}</h3>
                        <div className="adm-prod-price">
                          <strong>{suite.moq}</strong>
                          <span>{suite.badge}</span>
                        </div>
                        <small style={{ color: '#7E7771', fontSize: '0.74rem' }}>
                          {suite.category} &bull; {suite.location}
                        </small>
                      </div>
                    </article>
                  ))}
                </div>
              </div>
            )}

            {/* ==================== TAB 3: WEBSITE TEXT & SETTINGS ==================== */}
            {tab === 'website' && siteConfig && (
              <div className="adm-card">
                <div className="adm-subtabs">
                  <button
                    type="button"
                    className={websiteSub === 'sections' ? 'is-active' : ''}
                    onClick={() => setWebsiteSub('sections')}
                  >
                    1. Show / Hide Sections
                  </button>
                  <button
                    type="button"
                    className={websiteSub === 'banner' ? 'is-active' : ''}
                    onClick={() => setWebsiteSub('banner')}
                  >
                    2. Main Banner &amp; Strip
                  </button>
                  <button
                    type="button"
                    className={websiteSub === 'contact' ? 'is-active' : ''}
                    onClick={() => setWebsiteSub('contact')}
                  >
                    3. Phone, Email &amp; Address
                  </button>
                  <button
                    type="button"
                    className={websiteSub === 'promo' ? 'is-active' : ''}
                    onClick={() => setWebsiteSub('promo')}
                  >
                    4. Special Offer Popup
                  </button>
                </div>

                {/* Sub 1: Simple On/Off switches */}
                {websiteSub === 'sections' && (
                  <>
                    <div className="adm-card-head" style={{ marginBottom: 14 }}>
                      <div>
                        <h2>Choose What Shows on Your Home Page</h2>
                        <p>Flip any switch to immediately turn that part of your Home page on or off.</p>
                      </div>
                    </div>

                    <div className="adm-switch-grid">
                      {SECTION_META.map((sec) => {
                        const on = Boolean(siteConfig.sections?.[sec.key]);
                        return (
                          <div key={sec.key} className={`adm-switch-card ${on ? 'is-on' : ''}`}>
                            <div>
                              <strong>{sec.label}</strong>
                              <small>{sec.desc}</small>
                            </div>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={on}
                              className={`adm-switch ${on ? 'is-on' : ''}`}
                              onClick={() => handleToggleSection(sec.key)}
                            >
                              <span>{on ? 'ON' : 'OFF'}</span>
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Sub 2: Main Banner & Scrolling Strip */}
                {websiteSub === 'banner' && (
                  <>
                    <div className="adm-card-head">
                      <div>
                        <h2>Main Top Banner &amp; Scrolling Text</h2>
                        <p>Edit the big first headline customers see when they open your website.</p>
                      </div>
                      <button
                        type="button"
                        className="adm-cta-btn is-green"
                        disabled={saving}
                        onClick={() =>
                          handleSaveSiteConfig(
                            { hero: siteConfig.hero, tickerItems: siteConfig.tickerItems },
                            'Banner & scrolling strip saved!'
                          )
                        }
                      >
                        {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>

                    <div className="adm-form-grid">
                      <label className="adm-field adm-span-2">
                        <span>Small Tag Above Headline</span>
                        <input
                          className="adm-input"
                          value={siteConfig.hero.statusPill}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, hero: { ...p.hero, statusPill: e.target.value } }))}
                        />
                      </label>
                      <label className="adm-field">
                        <span>Headline Line 1 (White)</span>
                        <input
                          className="adm-input"
                          value={siteConfig.hero.headlineTop}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, hero: { ...p.hero, headlineTop: e.target.value } }))}
                        />
                      </label>
                      <label className="adm-field">
                        <span>Headline Line 2 (Gold)</span>
                        <input
                          className="adm-input"
                          value={siteConfig.hero.headlineGold}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, hero: { ...p.hero, headlineGold: e.target.value } }))}
                        />
                      </label>
                      <label className="adm-field adm-span-2">
                        <span>Short Description Under Headline</span>
                        <input
                          className="adm-input"
                          value={siteConfig.hero.subtitle}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, hero: { ...p.hero, subtitle: e.target.value } }))}
                        />
                      </label>
                      <label className="adm-field">
                        <span>Button 1 Text</span>
                        <input
                          className="adm-input"
                          value={siteConfig.hero.primaryCtaLabel}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, hero: { ...p.hero, primaryCtaLabel: e.target.value } }))}
                        />
                      </label>
                      <label className="adm-field">
                        <span>Button 2 Text</span>
                        <input
                          className="adm-input"
                          value={siteConfig.hero.secondaryCtaLabel}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, hero: { ...p.hero, secondaryCtaLabel: e.target.value } }))}
                        />
                      </label>
                    </div>

                    <div className="adm-divider" />
                    <h3 className="adm-mini-title">Scrolling Strip Words</h3>
                    <div className="adm-ticker-wrap">
                      {(siteConfig.tickerItems || []).map((item, idx) => (
                        <span key={`${item}-${idx}`} className="adm-ticker-pill">
                          {item}
                          <button
                            type="button"
                            aria-label={`Remove ${item}`}
                            onClick={() =>
                              setSiteConfig((p) => ({
                                ...p,
                                tickerItems: p.tickerItems.filter((_, i) => i !== idx),
                              }))
                            }
                          >
                            ×
                          </button>
                        </span>
                      ))}
                    </div>
                    <div className="adm-inline-add">
                      <input
                        className="adm-input"
                        placeholder="Type new badge text and press Add..."
                        value={newTickerItem}
                        onChange={(e) => setNewTickerItem(e.target.value)}
                      />
                      <button
                        type="button"
                        className="adm-cta-btn"
                        onClick={() => {
                          if (!newTickerItem.trim()) return;
                          setSiteConfig((p) => ({
                            ...p,
                            tickerItems: [...(p.tickerItems || []), newTickerItem.trim()],
                          }));
                          setNewTickerItem('');
                        }}
                      >
                        Add
                      </button>
                    </div>
                    <p className="adm-hint">Remember to click &ldquo;Save Changes&rdquo; above after adding or removing badges.</p>
                  </>
                )}

                {/* Sub 3: Business Phone, Email & Address */}
                {websiteSub === 'contact' && (
                  <>
                    <div className="adm-card-head">
                      <div>
                        <h2>Your Business Details</h2>
                        <p>Update phone numbers, WhatsApp, email, GSTIN, or shop address.</p>
                      </div>
                      <button
                        type="button"
                        className="adm-cta-btn is-green"
                        disabled={saving}
                        onClick={() => handleSaveSiteConfig({ contact: siteConfig.contact }, 'Business details saved!')}
                      >
                        {saving ? 'Saving...' : 'Save Changes'}
                      </button>
                    </div>

                    <div className="adm-form-grid">
                      <label className="adm-field">
                        <span>Main Phone Number</span>
                        <input
                          className="adm-input"
                          value={siteConfig.contact.phonePrimary}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, contact: { ...p.contact, phonePrimary: e.target.value } }))}
                        />
                      </label>
                      <label className="adm-field">
                        <span>WhatsApp Number (with 91)</span>
                        <input
                          className="adm-input"
                          value={siteConfig.contact.whatsappNumber}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, contact: { ...p.contact, whatsappNumber: e.target.value } }))}
                        />
                      </label>
                      <label className="adm-field">
                        <span>Email Address</span>
                        <input
                          className="adm-input"
                          type="email"
                          value={siteConfig.contact.email}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, contact: { ...p.contact, email: e.target.value } }))}
                        />
                      </label>
                      <label className="adm-field">
                        <span>GST Number</span>
                        <input
                          className="adm-input"
                          value={siteConfig.contact.gstin}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, contact: { ...p.contact, gstin: e.target.value } }))}
                        />
                      </label>
                      <label className="adm-field adm-span-2">
                        <span>Shop Address</span>
                        <input
                          className="adm-input"
                          value={siteConfig.contact.addressLine1}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, contact: { ...p.contact, addressLine1: e.target.value } }))}
                        />
                      </label>
                      <label className="adm-field">
                        <span>City / Pin Code</span>
                        <input
                          className="adm-input"
                          value={siteConfig.contact.addressLine2}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, contact: { ...p.contact, addressLine2: e.target.value } }))}
                        />
                      </label>
                      <label className="adm-field">
                        <span>Opening Hours</span>
                        <input
                          className="adm-input"
                          value={siteConfig.contact.workingHours}
                          onChange={(e) => setSiteConfig((p) => ({ ...p, contact: { ...p.contact, workingHours: e.target.value } }))}
                        />
                      </label>
                    </div>
                  </>
                )}

                {/* Sub 4: Special Day / Ad Popup Banner Library */}
                {websiteSub === 'promo' && siteConfig.promoBanner && (
                  <>
                    <div className="adm-card-head">
                      <div>
                        <h2>Ad &amp; Special Day Banners ({promoBanners.length})</h2>
                        <p>Add custom offer cards or upload finished festival posters. Pick one to show on first visit.</p>
                      </div>
                      <div className="adm-head-actions">
                        <button
                          type="button"
                          className="adm-sm-btn"
                          onClick={() => {
                            setPreviewPromoConfig(siteConfig.promoBanner);
                            setPreviewPromo(true);
                          }}
                        >
                          👁 Preview Live
                        </button>
                        <button
                          type="button"
                          className="adm-cta-btn"
                          onClick={openAddBanner}
                        >
                          + Add Ad Banner
                        </button>
                      </div>
                    </div>

                    <div className={`adm-switch-card ${siteConfig.promoBanner.enabled ? 'is-on' : ''}`} style={{ marginBottom: 18 }}>
                      <div>
                        <strong>Show First-Visit Popup</strong>
                        <small>
                          Currently live: <strong>{siteConfig.promoBanner.title || 'Default Offer'}</strong> ({siteConfig.promoBanner.displayMode === 'poster' ? 'Poster Ad' : 'Offer Card'})
                        </small>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={Boolean(siteConfig.promoBanner.enabled)}
                        className={`adm-switch ${siteConfig.promoBanner.enabled ? 'is-on' : ''}`}
                        onClick={async () => {
                          const nextEnabled = !siteConfig.promoBanner.enabled;
                          setSiteConfig((p) => ({
                            ...p,
                            promoBanner: { ...p.promoBanner, enabled: nextEnabled },
                          }));
                          await handleSaveSiteConfig(
                            { promoBanner: { ...siteConfig.promoBanner, enabled: nextEnabled } },
                            nextEnabled ? 'First-visit popup turned ON.' : 'First-visit popup turned OFF.'
                          );
                        }}
                      >
                        <span>{siteConfig.promoBanner.enabled ? 'ON' : 'OFF'}</span>
                      </button>
                    </div>

                    {promoBanners.length === 0 ? (
                      <div className="adm-empty" style={{ background: '#FAF7F2', borderRadius: 16, marginBottom: 16 }}>
                        No custom ad banners added yet. Click <strong>+ Add Ad Banner</strong> above to create a festival poster or special offer!
                      </div>
                    ) : (
                      <div className="adm-prod-grid" style={{ marginBottom: 20 }}>
                        {promoBanners.map((b) => {
                          const isLive = siteConfig.promoBanner?.id === b.id;
                          return (
                            <article key={b.id} className="adm-prod-card">
                              <div className="adm-prod-img">
                                {b.image ? (
                                  <img
                                    src={b.image}
                                    alt={b.title}
                                    style={{ mixBlendMode: 'normal', borderRadius: 10 }}
                                  />
                                ) : (
                                  <span style={{ fontSize: '0.78rem', color: '#7E7771' }}>Default Hero Photo</span>
                                )}
                                <span
                                  className="adm-home-ribbon"
                                  style={
                                    isLive
                                      ? { background: '#16A34A', color: '#FFFFFF', borderColor: 'transparent' }
                                      : undefined
                                  }
                                >
                                  {isLive ? '● LIVE' : b.displayMode === 'poster' ? 'Poster' : 'Card'}
                                </span>
                              </div>
                              <div className="adm-prod-body">
                                <h3>{b.title}</h3>
                                <small style={{ color: '#7E7771', fontSize: '0.74rem' }}>
                                  {b.displayMode === 'poster' ? 'Full Image Poster' : b.eyebrow || 'Offer Card'}
                                </small>
                                <div className="adm-prod-toggles">
                                  <button
                                    type="button"
                                    className={`adm-toggle-btn ${isLive ? 'is-green' : 'is-gold'}`}
                                    onClick={() => handleActivateBanner(b)}
                                  >
                                    {isLive ? '✓ Active' : '★ Set Live'}
                                  </button>
                                  <button
                                    type="button"
                                    className="adm-toggle-btn"
                                    onClick={() => {
                                      setPreviewPromoConfig({ ...b, enabled: true });
                                      setPreviewPromo(true);
                                    }}
                                  >
                                    👁 Preview
                                  </button>
                                </div>
                                <div className="adm-prod-actions">
                                  <button type="button" className="adm-sm-btn" onClick={() => openEditBanner(b)}>
                                    ✏️ Edit
                                  </button>
                                  <button type="button" className="adm-sm-btn is-del" onClick={() => handleDeleteBanner(b)}>
                                    🗑 Delete
                                  </button>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* ==================== TAB 4: MESSAGES & ORDERS ==================== */}
            {tab === 'orders' && (
              <>
                <div className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>Customer Price Quotes ({inquiries.length})</h2>
                      <p>Use the dropdown to mark who you already called or quoted.</p>
                    </div>
                  </div>
                  {inquiries.length === 0 ? (
                    <div className="adm-empty">No customer quotes yet. They will show up here automatically.</div>
                  ) : (
                    <div className="adm-msg-list">
                      {inquiries.map((inq) => (
                        <div key={inq.id} className="adm-msg-card">
                          <div className="adm-msg-main">
                            <strong>{inq.business_name}</strong>
                            <span>{inq.full_name} &bull; {inq.phone}</span>
                            <small>{inq.product_category}{inq.quantity ? ` • Qty: ${inq.quantity}` : ''}</small>
                          </div>
                          <div className="adm-msg-actions">
                            <a
                              href={`https://wa.me/${String(inq.phone || '').replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="adm-sm-btn"
                            >
                              WhatsApp
                            </a>
                            <select
                              className="adm-input"
                              value={inq.status || 'new'}
                              onChange={(e) => handleUpdateInquiryStatus(inq.id, e.target.value)}
                            >
                              {INQUIRY_STATUS_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>Free Sample Box Requests ({samples.length})</h2>
                      <p>Track which sample kits are waiting, packed, or delivered.</p>
                    </div>
                  </div>
                  {samples.length === 0 ? (
                    <div className="adm-empty">No sample box requests yet.</div>
                  ) : (
                    <div className="adm-msg-list">
                      {samples.map((smp) => (
                        <div key={smp.id} className="adm-msg-card">
                          <div className="adm-msg-main">
                            <strong>{smp.company_name || smp.business_name || 'Buyer'}</strong>
                            <span>{smp.full_name} &bull; {smp.phone}</span>
                            <small>{smp.city || smp.address || 'Location not provided'}</small>
                          </div>
                          <div className="adm-msg-actions">
                            <select
                              className="adm-input"
                              value={smp.status || 'pending'}
                              onChange={(e) => handleUpdateSampleStatus(smp.id, e.target.value)}
                            >
                              {SAMPLE_STATUS_OPTIONS.map((o) => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}

            {/* ==================== TAB 5: MORE (RESET & HISTORY) ==================== */}
            {tab === 'more' && (
              <>
                <div className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>Website Health</h2>
                      <p>Quick check that your site and admin login are running smoothly.</p>
                    </div>
                    <button type="button" className="adm-sm-btn" onClick={loadAll}>
                      ↻ Refresh Now
                    </button>
                  </div>
                  <div className="adm-switch-grid">
                    <div className="adm-switch-card is-on">
                      <div><strong>Server Status</strong><small>Connected &amp; Working</small></div>
                      <span className="adm-ok-dot">✓ OK</span>
                    </div>
                    <div className="adm-switch-card is-on">
                      <div><strong>Storage</strong><small>{health?.database || 'Saved locally'}</small></div>
                      <span className="adm-ok-dot">✓ OK</span>
                    </div>
                    <div className="adm-switch-card is-on">
                      <div><strong>Public Sign-Up</strong><small>Blocked (Admin Only)</small></div>
                      <span className="adm-ok-dot">🔒 Safe</span>
                    </div>
                  </div>
                </div>

                <div className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>Recent Changes History ({auditLogs.length})</h2>
                      <p>Shows the last edits made in this admin panel.</p>
                    </div>
                  </div>
                  {auditLogs.length === 0 ? (
                    <div className="adm-empty">No recent changes yet.</div>
                  ) : (
                    <div className="adm-history-list">
                      {auditLogs.slice(0, 12).map((log, i) => (
                        <div key={log.id || i} className="adm-history-row">
                          <strong>{log.action}</strong>
                          <span>{log.createdAt ? new Date(log.createdAt).toLocaleString() : ''}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="adm-card adm-danger-card">
                  <h2>Reset Everything to Original Defaults</h2>
                  <p>Only use this if you want to undo all edits and restore the original 119 products and text.</p>
                  <div className="adm-inline-add" style={{ marginTop: 12 }}>
                    <input
                      className="adm-input"
                      placeholder="Type RESET to unlock"
                      value={resetConfirmText}
                      onChange={(e) => setResetConfirmText(e.target.value)}
                    />
                    <button
                      type="button"
                      className="adm-sm-btn is-del"
                      disabled={saving || resetConfirmText.trim().toUpperCase() !== 'RESET'}
                      onClick={handleResetCms}
                    >
                      Reset Website
                    </button>
                  </div>
                </div>
              </>
            )}
          </main>
        )}
      </div>

      {/* Add / Edit Custom OEM Brand Popup */}
      {editingOem && (
        <div
          className="adm-modal-backdrop"
          onClick={() => !saving && setEditingOem(null)}
          role="dialog"
          aria-modal="true"
        >
          <form className="adm-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveOem}>
            <div className="adm-card-head" style={{ marginBottom: 16 }}>
              <div>
                <h2>{editingOem.id ? 'Edit Custom OEM Brand' : 'Add Custom OEM Brand'}</h2>
                <p>It will appear live on Home, Custom OEM, and About pages with 3D Focus Mode.</p>
              </div>
              <button type="button" className="adm-sm-btn" onClick={() => setEditingOem(null)}>
                ✕ Close
              </button>
            </div>

            <div className="adm-form-grid">
              <label className="adm-field">
                <span>Brand Name *</span>
                <input
                  className="adm-input"
                  required
                  value={editingOem.name}
                  onChange={(e) => setEditingOem((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Chai Express"
                />
              </label>

              <label className="adm-field">
                <span>Badge / Style Tag</span>
                <input
                  className="adm-input"
                  value={editingOem.badge}
                  onChange={(e) => setEditingOem((p) => ({ ...p, badge: e.target.value }))}
                  placeholder="e.g. Spout Pouch Suite"
                />
              </label>

              <label className="adm-field">
                <span>Business Type</span>
                <input
                  className="adm-input"
                  value={editingOem.category}
                  onChange={(e) => setEditingOem((p) => ({ ...p, category: e.target.value }))}
                  placeholder="e.g. Cafe & Bakery"
                />
              </label>

              <label className="adm-field">
                <span>City / Location</span>
                <input
                  className="adm-input"
                  value={editingOem.location}
                  onChange={(e) => setEditingOem((p) => ({ ...p, location: e.target.value }))}
                  placeholder="e.g. Nagpur"
                />
              </label>

              <label className="adm-field adm-span-2">
                <span>Photo Link (https:// URL or /assets/ path) *</span>
                <input
                  className="adm-input"
                  required
                  value={editingOem.image}
                  onChange={(e) => setEditingOem((p) => ({ ...p, image: e.target.value }))}
                  placeholder="https://... or /assets/..."
                />
              </label>

              <div className="adm-field">
                <span>Photo Preview</span>
                <div className="adm-preview">
                  {editingOem.image ? (
                    <img src={editingOem.image} alt="OEM Preview" />
                  ) : (
                    <span>Paste a photo link above</span>
                  )}
                </div>
              </div>

              <div className="adm-field">
                <span>Brand Color Theme</span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 4 }}>
                  {OEM_COLOR_PRESETS.map((c) => (
                    <button
                      key={c.value}
                      type="button"
                      className={`adm-toggle-btn ${editingOem.accentColor === c.value ? 'is-green' : ''}`}
                      onClick={() => setEditingOem((p) => ({ ...p, accentColor: c.value }))}
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                    >
                      <span
                        style={{
                          width: 12,
                          height: 12,
                          borderRadius: '50%',
                          background: c.value,
                          display: 'inline-block',
                        }}
                      />
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="adm-field">
                <span>Minimum Order (MOQ)</span>
                <input
                  className="adm-input"
                  value={editingOem.moq}
                  onChange={(e) => setEditingOem((p) => ({ ...p, moq: e.target.value }))}
                  placeholder="500 Sets"
                />
              </label>

              <label className="adm-field">
                <span>Dispatch Time</span>
                <input
                  className="adm-input"
                  value={editingOem.leadTime}
                  onChange={(e) => setEditingOem((p) => ({ ...p, leadTime: e.target.value }))}
                  placeholder="7–10 Days"
                />
              </label>

              <label className="adm-field">
                <span>Print Finish</span>
                <input
                  className="adm-input"
                  value={editingOem.finish}
                  onChange={(e) => setEditingOem((p) => ({ ...p, finish: e.target.value }))}
                  placeholder="Soy Inks / Matte Foil"
                />
              </label>

              <div className="adm-field" style={{ justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className={`adm-toggle-btn big ${editingOem.active ? 'is-green' : ''}`}
                  onClick={() => setEditingOem((p) => ({ ...p, active: !p.active }))}
                >
                  {editingOem.active ? '● Visible on Website' : '○ Hidden'}
                </button>
              </div>

              <label className="adm-field adm-span-2">
                <span>Items / Deliverables (one per line)</span>
                <textarea
                  className="adm-input"
                  rows={4}
                  value={editingOem.featuresText}
                  onChange={(e) => setEditingOem((p) => ({ ...p, featuresText: e.target.value }))}
                  placeholder="Custom printed kraft carry bag&#10;Double-wall coffee cups"
                />
              </label>
            </div>

            <div className="adm-modal-foot">
              <button type="button" className="adm-sm-btn" onClick={() => setEditingOem(null)} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="adm-cta-btn is-green" disabled={saving}>
                {saving ? 'Saving...' : editingOem.id ? 'Save OEM Brand' : 'Add OEM Brand'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Super Clear Add / Edit Product Popup */}
      {editingProduct && (
        <div
          className="adm-modal-backdrop"
          onClick={() => !saving && setEditingProduct(null)}
          role="dialog"
          aria-modal="true"
        >
          <form className="adm-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveProduct}>
            <div className="adm-card-head" style={{ marginBottom: 16 }}>
              <div>
                <h2>{editingProduct.id ? 'Edit Product' : 'Add New Product'}</h2>
                <p>Fill in the boxes below and click Save.</p>
              </div>
              <button type="button" className="adm-sm-btn" onClick={() => setEditingProduct(null)}>
                ✕ Close
              </button>
            </div>

            <div className="adm-form-grid">
              <label className="adm-field adm-span-2">
                <span>Product Name *</span>
                <input
                  className="adm-input"
                  required
                  value={editingProduct.name}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. 10 inch Round 3CP Plate"
                />
              </label>

              <label className="adm-field">
                <span>Price *</span>
                <input
                  className="adm-input"
                  required
                  value={editingProduct.price}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, price: e.target.value }))}
                  placeholder="₹130"
                />
              </label>

              <label className="adm-field">
                <span>Pack Size / Unit</span>
                <input
                  className="adm-input"
                  value={editingProduct.unit}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, unit: e.target.value }))}
                  placeholder="per Pac (25 pcs)"
                />
              </label>

              <label className="adm-field">
                <span>Category *</span>
                <select
                  className="adm-input"
                  value={editingProduct.category}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, category: e.target.value }))}
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>{c.label}</option>
                  ))}
                </select>
              </label>

              <label className="adm-field">
                <span>Tag Color</span>
                <select
                  className="adm-input"
                  value={editingProduct.badgeClass}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, badgeClass: e.target.value }))}
                >
                  {BADGE_CLASS_OPTIONS.map((b) => (
                    <option key={b.value} value={b.value}>{b.label}</option>
                  ))}
                </select>
              </label>

              <label className="adm-field adm-span-2">
                <span>Photo Link (URL)</span>
                <input
                  className="adm-input"
                  type="url"
                  value={editingProduct.image}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, image: e.target.value }))}
                  placeholder="https://..."
                />
              </label>

              <div className="adm-field">
                <span>Photo Preview</span>
                <div className="adm-preview">
                  {editingProduct.image ? (
                    <img src={editingProduct.image} alt="Preview" />
                  ) : (
                    <span>Paste a photo link above</span>
                  )}
                </div>
              </div>

              <label className="adm-field">
                <span>Bullet Points (one per line)</span>
                <textarea
                  className="adm-input"
                  rows={5}
                  value={editingProduct.featuresText}
                  onChange={(e) => setEditingProduct((p) => ({ ...p, featuresText: e.target.value }))}
                />
              </label>

              <div className="adm-modal-toggles adm-span-2">
                <button
                  type="button"
                  className={`adm-toggle-btn big ${editingProduct.showOnHome ? 'is-gold' : ''}`}
                  onClick={() => setEditingProduct((p) => ({ ...p, showOnHome: !p.showOnHome }))}
                >
                  {editingProduct.showOnHome ? '★ Showing on Home Page' : '☆ Click to Show on Home Page'}
                </button>
                <button
                  type="button"
                  className={`adm-toggle-btn big ${editingProduct.active ? 'is-green' : ''}`}
                  onClick={() => setEditingProduct((p) => ({ ...p, active: !p.active }))}
                >
                  {editingProduct.active ? '● Visible in Store' : '○ Hidden (Draft)'}
                </button>
              </div>
            </div>

            <div className="adm-modal-foot">
              <button type="button" className="adm-sm-btn" onClick={() => setEditingProduct(null)} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="adm-cta-btn is-green" disabled={saving}>
                {saving ? 'Saving...' : editingProduct.id ? 'Save Product' : 'Add Product'}
              </button>
            </div>
          </form>
        </div>
      )}
      {/* Add / Edit Customized Ad Banner Popup */}
      {editingBanner && (
        <div
          className="adm-modal-backdrop"
          onClick={() => !saving && setEditingBanner(null)}
          role="dialog"
          aria-modal="true"
        >
          <form className="adm-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleSaveBanner}>
            <div className="adm-card-head" style={{ marginBottom: 16 }}>
              <div>
                <h2>{editingBanner.id ? 'Edit Ad Banner' : 'Add Customized Ad Banner'}</h2>
                <p>Upload your own image or paste a link — choose Offer Card or Full Poster Ad.</p>
              </div>
              <button type="button" className="adm-sm-btn" onClick={() => setEditingBanner(null)}>
                ✕ Close
              </button>
            </div>

            <div className="adm-form-grid">
              <div className="adm-field adm-span-2">
                <span>Banner Style</span>
                <div className="adm-chip-group" style={{ marginTop: 4 }}>
                  <button
                    type="button"
                    className={editingBanner.displayMode === 'card' ? 'is-active' : ''}
                    onClick={() => setEditingBanner((p) => ({ ...p, displayMode: 'card' }))}
                  >
                    Offer Card (Photo + Text + Button)
                  </button>
                  <button
                    type="button"
                    className={editingBanner.displayMode === 'poster' ? 'is-active' : ''}
                    onClick={() => setEditingBanner((p) => ({ ...p, displayMode: 'poster' }))}
                  >
                    Full Image Poster Ad
                  </button>
                </div>
              </div>

              <label className="adm-field adm-span-2">
                <span>Banner Name / Headline *</span>
                <input
                  className="adm-input"
                  required
                  value={editingBanner.title}
                  onChange={(e) => setEditingBanner((p) => ({ ...p, title: e.target.value }))}
                  placeholder="e.g. Diwali Mega Sale — 15% Off Bulk Plates"
                />
              </label>

              <div className="adm-field adm-span-2">
                <span>Upload Image from Computer (JPG / PNG / WebP, max 2 MB)</span>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleUploadBannerFile}
                    disabled={uploadingBannerImg}
                  />
                  {uploadingBannerImg && <span style={{ fontSize: '0.78rem', color: '#153622' }}>Uploading...</span>}
                </div>
              </div>

              <label className="adm-field adm-span-2">
                <span>Or Paste Image Link (optional for Offer Card)</span>
                <input
                  className="adm-input"
                  value={editingBanner.image}
                  onChange={(e) => setEditingBanner((p) => ({ ...p, image: e.target.value }))}
                  placeholder="https://... or /assets/..."
                />
              </label>

              <div className="adm-field adm-span-2">
                <span>Image Preview</span>
                <div className="adm-preview" style={{ height: 140 }}>
                  {editingBanner.image ? (
                    <img src={editingBanner.image} alt="Banner Preview" />
                  ) : (
                    <span>Upload an image or paste a link above</span>
                  )}
                </div>
              </div>

              {editingBanner.displayMode === 'card' && (
                <>
                  <label className="adm-field">
                    <span>Small Tag (e.g. Diwali Special)</span>
                    <input
                      className="adm-input"
                      value={editingBanner.eyebrow}
                      onChange={(e) => setEditingBanner((p) => ({ ...p, eyebrow: e.target.value }))}
                    />
                  </label>
                  <label className="adm-field">
                    <span>Offer Code / Highlight</span>
                    <input
                      className="adm-input"
                      value={editingBanner.badgeText}
                      onChange={(e) => setEditingBanner((p) => ({ ...p, badgeText: e.target.value }))}
                      placeholder="e.g. CODE: RDV15"
                    />
                  </label>
                  <label className="adm-field adm-span-2">
                    <span>Short Message</span>
                    <textarea
                      className="adm-input"
                      rows={2}
                      value={editingBanner.subtitle}
                      onChange={(e) => setEditingBanner((p) => ({ ...p, subtitle: e.target.value }))}
                      placeholder="Short details about the offer..."
                    />
                  </label>
                  <label className="adm-field">
                    <span>Button Text</span>
                    <input
                      className="adm-input"
                      value={editingBanner.ctaLabel}
                      onChange={(e) => setEditingBanner((p) => ({ ...p, ctaLabel: e.target.value }))}
                    />
                  </label>
                </>
              )}

              <label className={`adm-field ${editingBanner.displayMode === 'poster' ? 'adm-span-2' : ''}`}>
                <span>Click Link (WhatsApp / Page)</span>
                <input
                  className="adm-input"
                  value={editingBanner.ctaUrl}
                  onChange={(e) => setEditingBanner((p) => ({ ...p, ctaUrl: e.target.value }))}
                />
              </label>

              <div className="adm-field adm-span-2">
                <button
                  type="button"
                  className={`adm-toggle-btn big ${editingBanner.setActive ? 'is-green' : ''}`}
                  onClick={() => setEditingBanner((p) => ({ ...p, setActive: !p.setActive }))}
                >
                  {editingBanner.setActive ? '★ Show This Banner Live on First Visit' : 'Save to Library Only'}
                </button>
              </div>
            </div>

            <div className="adm-modal-foot">
              <button
                type="button"
                className="adm-sm-btn"
                onClick={() => {
                  setPreviewPromoConfig({ ...editingBanner, enabled: true });
                  setPreviewPromo(true);
                }}
              >
                👁 Preview
              </button>
              <button type="button" className="adm-sm-btn" onClick={() => setEditingBanner(null)} disabled={saving}>
                Cancel
              </button>
              <button type="submit" className="adm-cta-btn is-green" disabled={saving || uploadingBannerImg}>
                {saving ? 'Saving...' : editingBanner.id ? 'Save Banner' : 'Add Banner'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Live Preview of Special Offer Popup */}
      <SpecialBannerModal
        forceOpen={previewPromo}
        previewConfig={previewPromoConfig || siteConfig?.promoBanner}
        onForceClose={() => {
          setPreviewPromo(false);
          setPreviewPromoConfig(null);
        }}
      />
    </div>
  );
}
