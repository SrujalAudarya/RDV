import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import logoNavbar from '../assets/rdv-logo-navbar.png';
import { useAuth } from '../context/AuthContext';
import { useSiteContent } from '../context/SiteContentContext';

const PRODUCT_DIVISIONS = [
  { id: 'all', label: 'All Store Products (119)', bold: true },
  { id: 'bagasse', label: 'Bagasse & Wooden Eco' },
  { id: 'paper', label: 'Paper Cups, Bowls & Boxes' },
  { id: 'bakery', label: 'Pizza, Burger & Sweet Boxes' },
  { id: 'containers', label: 'Meal Boxes & Thalis' },
  { id: 'terracotta', label: 'Clay Kulhads' },
  { id: 'bottles', label: 'Glass Bottles' },
  { id: 'housekeeping', label: 'Napkins, Foil & Films' },
];

const NAV_ITEMS = [
  { id: 'home', label: 'Home', mobileLabel: 'Home' },
  { id: 'products', label: 'Products', mobileLabel: 'Products', hasDropdown: true },
  { id: 'custom-solutions', label: 'Custom OEM', mobileLabel: 'Custom OEM Solutions' },
  { id: 'sustainability', label: 'Sustainability', mobileLabel: 'Sustainability & Science' },
  { id: 'about', label: 'About', mobileLabel: 'About Us & Showroom' },
  { id: 'contact', label: 'Contact', mobileLabel: 'Contact & Wholesale Desk' },
];

export default function Navbar({
  onOpenSampleKit,
  onSelectCategory,
  onNavigatePage,
  currentPage = 'home',
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { isAuthenticated, isAdmin } = useAuth();
  const { siteConfig } = useSiteContent();

  const contact = siteConfig.contact;
  const STORE_URL = contact.storeUrl || 'https://vyaparapp.in/store/smitadisposableandplastics';
  const INSTAGRAM_URL = contact.instagramUrl || 'https://www.instagram.com/renukadesignersvilla';
  const rawPhone = (contact.phonePrimary || '8378965139').replace(/[^0-9+]/g, '');
  const waDigits = (contact.whatsappNumber || '918378965139').replace(/[^0-9]/g, '');
  const WHATSAPP_URL = `https://wa.me/${waDigits}?text=Hello%20Renuka%20Designers%20Villa%2C%20I%20would%20like%20to%20inquire%20about%20your%20compostable%20tableware.`;

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setProductsOpen(false);
  }, [currentPage]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProductsOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setProductsOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const isSolid = scrolled || currentPage === 'admin' || currentPage === 'login' || currentPage === 'dashboard';

  const handleNav = (pageId) => {
    setMobileOpen(false);
    setProductsOpen(false);
    if (onNavigatePage) onNavigatePage(pageId);
  };

  const handleCategorySelect = (categoryId) => {
    setProductsOpen(false);
    setMobileOpen(false);
    setMobileProductsOpen(false);
    if (onSelectCategory) onSelectCategory(categoryId);
    if (onNavigatePage) {
      onNavigatePage('products');
    } else {
      window.location.hash = '#/products';
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      <header className={`saas-navbar ${isSolid ? 'is-solid' : ''}`}>
        <div className="saas-nav-inner">
          {/* Official Brand Logo */}
          <button
            type="button"
            className="saas-brand"
            onClick={() => handleNav('home')}
            style={{ background: 'transparent', border: 'none', padding: 0 }}
            aria-label="Renuka Designers Villa Home"
          >
            <img src={logoNavbar} alt="Renuka Designers Villa" className="saas-brand-logo" />
          </button>

          {/* Center Frosted Glass Navigation Pill Tray (includes Products ▾ dropdown) */}
          <nav className="saas-nav-links" aria-label="Primary navigation">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPage === item.id;

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.id}
                    ref={dropdownRef}
                    className="saas-nav-dropdown-wrap"
                    onMouseEnter={() => setProductsOpen(true)}
                    onMouseLeave={() => setProductsOpen(false)}
                  >
                    <button
                      type="button"
                      className={`saas-nav-link saas-nav-link-dd ${isActive ? 'is-active' : ''}`}
                      onClick={() => setProductsOpen((prev) => !prev)}
                      aria-expanded={productsOpen}
                      aria-haspopup="menu"
                    >
                      {isActive && (
                        <motion.span
                          layoutId="saas-nav-active-pill"
                          className="saas-nav-active-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                        />
                      )}
                      <span>{item.label}</span>
                      <svg
                        className={`saas-nav-caret ${productsOpen ? 'is-open' : ''}`}
                        width="11"
                        height="11"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.6"
                      >
                        <polyline points="6 9 12 15 18 9" />
                      </svg>
                    </button>

                    <AnimatePresence>
                      {productsOpen && (
                        <motion.div
                          className="saas-products-dropdown"
                          role="menu"
                          aria-label="Product divisions"
                          initial={{ opacity: 0, y: 8, scale: 0.97 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.97 }}
                          transition={{ duration: 0.18 }}
                        >
                          {PRODUCT_DIVISIONS.map((cat) => (
                            <button
                              key={cat.id}
                              type="button"
                              role="menuitem"
                              className={`saas-dd-item ${cat.bold ? 'is-featured' : ''}`}
                              onClick={() => handleCategorySelect(cat.id)}
                            >
                              <span>{cat.label}</span>
                              <span className="saas-dd-arrow" aria-hidden="true">→</span>
                            </button>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  className={`saas-nav-link ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleNav(item.id)}
                >
                  {isActive && (
                    <motion.span
                      layoutId="saas-nav-active-pill"
                      className="saas-nav-active-pill"
                      transition={{ type: 'spring', stiffness: 360, damping: 32 }}
                    />
                  )}
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Old Social/Contact Icons + Store + Account + Sample Kit */}
          <div className="saas-nav-actions">
            <div className="saas-social-group">
              {/* Instagram */}
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="saas-social-btn is-instagram"
                title="Follow us on Instagram"
                aria-label="Instagram"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>

              {/* Phone */}
              <a
                href={`tel:${rawPhone}`}
                className="saas-social-btn is-phone"
                title={`Call Showroom Hotline: ${contact.phonePrimary}`}
                aria-label="Call Showroom Desk"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M6.62 10.79a15.053 15.053 0 006.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                </svg>
              </a>

              {/* WhatsApp */}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="saas-social-btn is-whatsapp"
                title="Chat with WhatsApp Desk"
                aria-label="Chat on WhatsApp"
              >
                <svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm5.79 14.07c-.24.68-1.41 1.25-1.95 1.32-.49.07-1.12.1-3.27-.79-2.75-1.15-4.52-3.95-4.66-4.13-.14-.19-1.12-1.49-1.12-2.85 0-1.35.71-2.02.96-2.29.25-.28.55-.35.73-.35.19 0 .37.01.53.02.17.01.4.06.61.57.24.58.82 2 .89 2.15.07.15.12.33.02.53-.1.19-.15.31-.3.49-.15.17-.32.39-.46.52-.15.15-.31.31-.13.62.17.3 1.02 1.69 2.2 2.74 1.51 1.35 2.78 1.77 3.17 1.96.39.19.62.16.85-.1.24-.26 1.02-1.19 1.29-1.6.27-.41.55-.34.92-.2.37.14 2.37 1.12 2.78 1.32.41.21.68.31.78.48.1.18.1.98-.14 1.66z"/>
                </svg>
              </a>
            </div>

            {/* Live Demo Store */}
            <a
              href={STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="saas-store-pill"
              title="Open Live Demo Store"
            >
              <span>Live Store</span>
              <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <line x1="7" y1="17" x2="17" y2="7" />
                <polyline points="7 7 17 7 17 17" />
              </svg>
            </a>

            {/* Admin pill — visible ONLY to authenticated administrators */}
            {isAuthenticated && isAdmin && (
              <button
                type="button"
                className="saas-admin-pill"
                onClick={() => handleNav('admin')}
                title="Open Admin Control Center"
              >
                <span className="saas-admin-dot" aria-hidden="true" />
                <span>Admin</span>
              </button>
            )}

            {/* Request Sample Kit */}
            <button
              type="button"
              className="saas-nav-cta saas-desktop-only"
              onClick={() => onOpenSampleKit?.()}
            >
              <span>Sample Kit</span>
            </button>

            {/* Mobile Hamburger Toggle */}
            <button
              type="button"
              className="saas-mobile-toggle"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              ) : (
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <line x1="3" y1="6" x2="21" y2="6" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="18" x2="21" y2="18" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Frosted Glass Mobile Drawer (All Old Links + 8 Product Divisions + Social + Store + Actions) */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              className="saas-mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              className="saas-mobile-drawer"
              initial={{ opacity: 0, y: -12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.98 }}
              transition={{ duration: 0.2 }}
              role="menu"
              aria-label="Mobile Navigation Menu"
            >
              {NAV_ITEMS.map((item) => {
                if (item.hasDropdown) {
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        className={`saas-mobile-link ${currentPage === item.id ? 'is-active' : ''}`}
                        onClick={() => setMobileProductsOpen((o) => !o)}
                        aria-expanded={mobileProductsOpen}
                      >
                        <span>{item.mobileLabel}</span>
                        <span style={{ fontSize: '0.78rem' }}>{mobileProductsOpen ? '▲' : '▼'}</span>
                      </button>

                      <AnimatePresence>
                        {mobileProductsOpen && (
                          <motion.div
                            className="saas-mobile-submenu"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            {PRODUCT_DIVISIONS.map((cat) => (
                              <button
                                key={cat.id}
                                type="button"
                                className={`saas-mobile-sublink ${cat.bold ? 'is-featured' : ''}`}
                                onClick={() => handleCategorySelect(cat.id)}
                              >
                                {cat.label}
                              </button>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`saas-mobile-link ${currentPage === item.id ? 'is-active' : ''}`}
                    onClick={() => handleNav(item.id)}
                  >
                    <span>{item.mobileLabel}</span>
                    <span>→</span>
                  </button>
                );
              })}

              <div className="saas-mobile-divider" />

              {/* Quick Social / Call / WhatsApp Row */}
              <div className="saas-mobile-social-row">
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="saas-mobile-social-chip">
                  Instagram
                </a>
                <a href={`tel:${rawPhone}`} className="saas-mobile-social-chip">
                  Call Desk
                </a>
                <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className="saas-mobile-social-chip">
                  WhatsApp
                </a>
              </div>

              {/* Action Buttons */}
              <div className="saas-mobile-actions">
                {onOpenSampleKit && (
                  <button
                    type="button"
                    className="saas-btn saas-btn-outline"
                    style={{ width: '100%' }}
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenSampleKit();
                    }}
                  >
                    Request Sample Kit →
                  </button>
                )}
                <a
                  href={STORE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="saas-btn saas-btn-primary"
                  style={{ width: '100%' }}
                  onClick={() => setMobileOpen(false)}
                >
                  Live Demo Store ↗
                </a>
                {isAuthenticated && isAdmin && (
                  <button
                    type="button"
                    className="saas-btn saas-btn-dark"
                    style={{ width: '100%' }}
                    onClick={() => handleNav('admin')}
                  >
                    Open Admin Control Center
                  </button>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
