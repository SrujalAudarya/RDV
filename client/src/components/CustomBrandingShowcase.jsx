import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollReveal, MOTION_EASE } from './motion/MotionPrimitives';
import Product3DFocusModal from './Product3DFocusModal';
import { useSiteContent } from '../context/SiteContentContext';
import { clientSuiteToFocusProduct } from '../data/clientSuites';

export default function CustomBrandingShowcase({
  onSelectProductForQuote,
  onOpenSampleKit,
  onNavigateCustomPage,
}) {
  const { siteConfig, oemSuites } = useSiteContent();
  const customBranding = siteConfig.customBranding;

  const [activeIdx, setActiveIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [focusedSuite, setFocusedSuite] = useState(null);

  const safeIdx = activeIdx % Math.max(1, oemSuites.length);
  const focusSuites = useMemo(() => oemSuites.map(clientSuiteToFocusProduct), [oemSuites]);
  const active = oemSuites[safeIdx] || oemSuites[0];

  // Gentle auto-rotation every 5.2s so visitors discover all client suites
  useEffect(() => {
    if (paused || focusedSuite || oemSuites.length < 2) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % oemSuites.length);
    }, 5200);
    return () => clearInterval(timer);
  }, [paused, focusedSuite, oemSuites.length]);

  const goPrev = () => {
    setPaused(true);
    setActiveIdx((prev) => (prev - 1 + oemSuites.length) % oemSuites.length);
  };

  const goNext = () => {
    setPaused(true);
    setActiveIdx((prev) => (prev + 1) % oemSuites.length);
  };

  const handleInquire = (suite) => {
    if (onSelectProductForQuote) {
      onSelectProductForQuote(`Custom Branded Packaging (${suite.name})`);
    } else {
      const el = document.getElementById('inquiry');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      className="brand-lookbook-section"
      id="custom-branding"
      aria-label="Custom-Branded Packaging & Private-Label Tableware"
      style={{
        '--stage-aura': active.theme.aura,
        '--stage-aura-2': active.theme.aura2,
        '--stage-shadow': active.theme.shadow,
        '--stage-bg': active.theme.stageBg,
        '--studio-bg': active.theme.studioBg,
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="container">
        <ScrollReveal variant="up" className="section-header text-center">
          <div className="section-flow-label">{customBranding.eyebrow}</div>
          <h2 className="section-title">{customBranding.title}</h2>
          <p className="section-subtitle">{customBranding.subtitle}</p>
        </ScrollReveal>

        {/* Clean Single-Row Micro Trust Chips */}
        <div className="brand-trust-single-row">
          <span className="brand-trust-chip">⚡ <strong>500</strong> Starter MOQ</span>
          <span className="brand-trust-chip">☕ <strong>100°C</strong> Spout Pouches</span>
          <span className="brand-trust-chip">🌿 <strong>Soy</strong> Food-Safe Inks</span>
          <span className="brand-trust-chip">📐 <strong>Free 3D</strong> Proofs</span>
          <span className="brand-trust-chip">🚚 <strong>7–10 Day</strong> Dispatch</span>
        </div>

        {/* Interactive Color-Shifting Spotlight Stage */}
        <div className="brand-spotlight-stage">
          {/* Left: Posh Museum-Framed Arch Pedestal Holding Real Client Packaging */}
          <div
            className="brand-stage-visual"
            onClick={() => setFocusedSuite(focusSuites[safeIdx])}
            title={`Click to open ${active.name} in 3D Focus Mode`}
          >
            <span className="brand-stage-index">{active.num}</span>
            <span className="brand-stage-zoom-btn">🔍 3D Focus</span>

            <div className="brand-stage-arch-frame">
              <div className="brand-stage-arch-inner">
                <AnimatePresence mode="wait">
                  <motion.img
                    key={active.id}
                    src={active.image}
                    alt={`${active.name} Custom Branded Packaging`}
                    className="brand-stage-photo"
                    initial={{ opacity: 0.25, scale: 1.07 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0.25, scale: 0.98 }}
                    transition={{ duration: 0.42, ease: MOTION_EASE }}
                  />
                </AnimatePresence>
                <div className="brand-stage-photo-scrim" aria-hidden="true" />
              </div>
            </div>

            <div className="brand-swatch-pill">
              <span className="brand-swatch-dots">
                {active.swatches.map((hex) => (
                  <i key={hex} style={{ background: hex }} />
                ))}
              </span>
              <span>Brand Palette</span>
            </div>
            <span className="brand-stage-edition">Edition {active.num} / {String(oemSuites.length).padStart(2, '0')}</span>
          </div>

          {/* Right: Editorial Minimal Spec Sheet */}
          <div className="brand-stage-info">
            <div>
              <div className="brand-stage-top-row">
                <span
                  className="brand-stage-badge"
                  style={{ background: active.theme.badgeBg, color: active.theme.badgeText }}
                >
                  ✦ {active.badge}
                </span>

                <div className="brand-stage-nav">
                  <button
                    type="button"
                    className="brand-stage-arrow"
                    onClick={goPrev}
                    aria-label="Previous brand suite"
                  >
                    ‹
                  </button>
                  <button
                    type="button"
                    className="brand-stage-arrow"
                    onClick={goNext}
                    aria-label="Next brand suite"
                  >
                    ›
                  </button>
                </div>
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={active.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -12 }}
                  transition={{ duration: 0.3, ease: MOTION_EASE }}
                >
                  <h3 className="brand-stage-title">{active.name}</h3>
                  <div className="brand-stage-meta">
                    {active.category} &bull; 📍 {active.location}
                  </div>

                  <div className="brand-stage-chips">
                    {active.chips.map((chip) => (
                      <span key={chip} className="brand-deliv-chip">
                        <span style={{ color: active.theme.accent }}>●</span>
                        {chip}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            <div className="brand-stage-stats">
              <div className="brand-stat-tile">
                <span>MOQ</span>
                <strong>{active.moq}</strong>
              </div>
              <div className="brand-stat-tile">
                <span>Dispatch</span>
                <strong>{active.leadTime}</strong>
              </div>
              <div className="brand-stat-tile">
                <span>Print</span>
                <strong>{active.finish}</strong>
              </div>
            </div>

            <div className="brand-stage-actions">
              <button
                type="button"
                className="brand-stage-cta"
                style={{ background: active.theme.btnBg, color: active.theme.btnText }}
                onClick={() => handleInquire(active)}
              >
                <span>Order This Setup</span>
                <span>→</span>
              </button>

              <a
                href={`https://wa.me/918378965139?text=Hello%20RDV,%20I%20want%20custom%20branding%20like%20${encodeURIComponent(active.name)}.`}
                target="_blank"
                rel="noopener noreferrer"
                className="brand-stage-wa"
                style={{ color: active.theme.accent }}
                aria-label={`WhatsApp inquiry for ${active.name}`}
                title="Quick WhatsApp Quote"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0012.04 2zm5.79 14.07c-.24.68-1.41 1.25-1.95 1.32-.49.07-1.12.1-3.27-.79-2.75-1.15-4.52-3.95-4.66-4.13-.14-.19-1.12-1.49-1.12-2.85 0-1.35.71-2.02.96-2.29.25-.28.55-.35.73-.35.19 0 .37.01.53.02.17.01.4.06.61.57.24.58.82 2 .89 2.15.07.15.12.33.02.53-.1.19-.15.31-.3.49-.15.17-.32.39-.46.52-.15.15-.31.31-.13.62.17.3 1.02 1.69 2.2 2.74 1.51 1.35 2.78 1.77 3.17 1.96.39.19.62.16.85-.1.24-.26 1.02-1.19 1.29-1.6.27-.41.55-.34.92-.2.37.14 2.37 1.12 2.78 1.32.41.21.68.31.78.48.1.18.1.98-.14 1.66z" />
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* 5-Brand Full-Bleed Portrait Filmstrip */}
        <div className="brand-filmstrip-grid" role="tablist" aria-label="Select a client branding showcase">
          {oemSuites.map((suite, idx) => {
            const isActive = idx === safeIdx;
            return (
              <button
                key={suite.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`brand-filmstrip-tile ${isActive ? 'is-active' : ''}`}
                style={{
                  '--tile-accent': suite.theme.accent,
                  '--tile-studio-bg': suite.theme.studioBg,
                }}
                onClick={() => {
                  setPaused(true);
                  setActiveIdx(idx);
                }}
              >
                <div className="brand-filmstrip-inner">
                  <div className="brand-filmstrip-media">
                    <span className="brand-filmstrip-num">{suite.num}</span>
                    <img src={suite.image} alt={suite.name} loading="lazy" />
                  </div>
                  <div className="brand-filmstrip-overlay">
                    <div className="brand-filmstrip-name">{suite.name}</div>
                    <div className="brand-filmstrip-cat">{suite.category}</div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Sleek Dark Espresso OEM Callout Strip */}
        <div className="brand-oem-cta-strip">
          <div>
            <h4>Want Your Brand Printed Like This?</h4>
            <p>Send your logo — get a free 3D mockup &amp; factory quote within 24 hours.</p>
          </div>
          <div className="brand-oem-cta-actions">
            {onOpenSampleKit && (
              <button
                type="button"
                className="brand-oem-btn-outline"
                onClick={onOpenSampleKit}
              >
                Request Sample Box
              </button>
            )}
            {onNavigateCustomPage && (
              <button
                type="button"
                className="btn-pill btn-pill-coral btn-motion"
                onClick={onNavigateCustomPage}
              >
                Configure Custom OEM →
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Interactive 3D Focus Mode Modal */}
      <Product3DFocusModal
        product={focusedSuite}
        siblings={focusSuites}
        sizesLabel="Client Packaging Suites"
        primaryLabel="WhatsApp Setup ↗"
        secondaryLabel="Request Quote"
        onSelectProduct={setFocusedSuite}
        onClose={() => setFocusedSuite(null)}
        onRequestQuote={(label) => {
          if (onSelectProductForQuote) {
            onSelectProductForQuote(label);
          } else {
            const el = document.getElementById('inquiry');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }
        }}
      />
    </section>
  );
}
