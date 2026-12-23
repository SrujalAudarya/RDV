import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSiteContent } from '../context/SiteContentContext';
import defaultBannerImg from '../assets/rdv-hero-banner.jpg';

const SESSION_KEY = 'rdv_special_banner_seen';

export default function SpecialBannerModal({
  ready = true,
  disabled = false,
  forceOpen = false,
  previewConfig = null,
  onForceClose,
}) {
  const { siteConfig } = useSiteContent();
  const [open, setOpen] = useState(false);

  const banner = previewConfig || siteConfig?.promoBanner || {};
  const isEnabled = forceOpen || banner.enabled !== false;

  useEffect(() => {
    if (forceOpen) {
      setOpen(true);
      return;
    }
    if (disabled || !ready || !isEnabled) return;
    if (sessionStorage.getItem(SESSION_KEY) === 'true') return;

    const timer = setTimeout(() => {
      setOpen(true);
      sessionStorage.setItem(SESSION_KEY, 'true');
    }, 450);

    return () => clearTimeout(timer);
  }, [ready, disabled, isEnabled, forceOpen]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleClose = () => {
    setOpen(false);
    if (onForceClose) onForceClose();
  };

  const imgSrc = banner.image && banner.image.trim() ? banner.image.trim() : defaultBannerImg;
  const ctaUrl = banner.ctaUrl && banner.ctaUrl.trim() ? banner.ctaUrl.trim() : 'https://wa.me/918378965139';
  const isExternal = /^https?:\/\//i.test(ctaUrl);
  const isPoster = banner.displayMode === 'poster';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="promo-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={handleClose}
          role="dialog"
          aria-modal="true"
          aria-label={banner.title || 'Special Offer'}
        >
          <motion.div
            className={`promo-card ${isPoster ? 'is-poster' : ''}`}
            initial={{ opacity: 0, scale: 0.9, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 280, damping: 24 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="promo-close"
              onClick={handleClose}
              aria-label="Close offer banner"
            >
              ×
            </button>

            {isPoster ? (
              <a
                href={ctaUrl}
                target={isExternal ? '_blank' : undefined}
                rel={isExternal ? 'noopener noreferrer' : undefined}
                className="promo-poster-link"
                onClick={handleClose}
              >
                <img src={imgSrc} alt={banner.title || 'Special ad banner'} className="promo-poster-img" />
              </a>
            ) : (
              <>
                <div className="promo-media">
                  <img src={imgSrc} alt={banner.title || 'Special day offer'} />
                  <div className="promo-media-scrim" aria-hidden="true" />
                  {banner.eyebrow && (
                    <span className="promo-eyebrow">✦ {banner.eyebrow}</span>
                  )}
                </div>

                <div className="promo-body">
                  <h2 className="promo-title">{banner.title || 'Special Offer'}</h2>
                  {banner.subtitle && <p className="promo-sub">{banner.subtitle}</p>}

                  {banner.badgeText && (
                    <div className="promo-badge-strip">
                      🎁 {banner.badgeText}
                    </div>
                  )}

                  <div className="promo-actions">
                    <a
                      href={ctaUrl}
                      target={isExternal ? '_blank' : undefined}
                      rel={isExternal ? 'noopener noreferrer' : undefined}
                      className="promo-cta"
                      onClick={handleClose}
                    >
                      {banner.ctaLabel || 'Explore Now →'}
                    </a>
                    <button type="button" className="promo-later" onClick={handleClose}>
                      Maybe Later
                    </button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
