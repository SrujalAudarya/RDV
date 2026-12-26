import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollReveal, MOTION_EASE } from './motion/MotionPrimitives';
import chukpataAwardImg from '../assets/visuals/chukpata-award.jpg';

export default function AwardSpotlight() {
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  return (
    <section className="awd-section" id="award-recognition" aria-label="CHUKPATA Q2 2026 Winner Award">
      <div className="container">
        <ScrollReveal variant="up">
          <div className="awd-shell">
            {/* Subtle ambient gold glow */}
            <div className="awd-glow" aria-hidden="true" />

            {/* Left: Framed Award Photo (Click to Zoom) */}
            <button
              type="button"
              className="awd-frame-btn"
              onClick={() => setZoomed(true)}
              aria-label="Click to view full CHUKPATA Q2 2026 Winner award certificate"
            >
              <div className="awd-frame">
                <img
                  src={chukpataAwardImg}
                  alt="Framed CHUKPATA Q2 2026 Winner certificate awarded to Renuka Designers Villa"
                  loading="lazy"
                />
                <span className="awd-zoom-pill" aria-hidden="true">🔍 View Full Award</span>
              </div>
            </button>

            {/* Right: Crisp Spotlight Copy */}
            <div className="awd-content">
              <div className="awd-eyebrow">🏆 Official Sales Recognition &bull; Q2 2026</div>
              <h2 className="awd-title">
                CHUKPATA Q2 2026 <span>Winner</span>
              </h2>
              <p className="awd-desc">
                <strong>CHUK</strong>, the sugarcane bagasse tableware we stock, named <strong>Renuka Designers Villa</strong> a <strong>Q2 2026 winner</strong> in its CHUKPATA incentive scheme, in recognition of our sales performance.
              </p>

              <div className="awd-chips">
                <span>✦ Moulded on Real CHUK Bagasse Plate</span>
                <span>✦ Nagpur, Central India</span>
              </div>

              <div className="awd-note">
                This is a sales performance award, not a product certification. Official certificate copies for our CHUK and paper products are available on request.
              </div>

              <div className="awd-actions">
                <a
                  href="https://wa.me/919665668952?text=Hi%2C%20please%20share%20the%20certificate%20copies%20for%20your%20CHUK%20and%20paper%20products."
                  target="_blank"
                  rel="noopener noreferrer"
                  className="awd-btn-gold"
                >
                  Request Certificate Copies ↗
                </a>
                <button
                  type="button"
                  className="awd-btn-ghost"
                  onClick={() => setZoomed(true)}
                >
                  Inspect Award Photo
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Full-Screen Award Photo Lightbox */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
            className="awd-lightbox"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomed(false)}
            role="dialog"
            aria-modal="true"
            aria-label="CHUKPATA Q2 2026 Winner Award Full View"
          >
            <motion.div
              className="awd-lightbox-inner"
              initial={{ opacity: 0, scale: 0.92, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 10 }}
              transition={{ duration: 0.24, ease: MOTION_EASE }}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                className="awd-lightbox-close"
                onClick={() => setZoomed(false)}
                aria-label="Close award view"
              >
                ×
              </button>
              <img
                src={chukpataAwardImg}
                alt="CHUKPATA Q2 2026 Winner certificate awarded to Renuka Designers Villa"
              />
              <div className="awd-lightbox-cap">
                <strong>CHUKPATA Q2 2026 Winner</strong> — Awarded to Renuka Designers Villa for sales performance
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
