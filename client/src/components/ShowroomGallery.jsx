import React, { useState } from 'react';
import { motion } from 'framer-motion';
import heroBannerImg from '../assets/rdv-hero-banner.jpg';
import stackImg from '../assets/rdv-tableware-stack.jpg';
import smartPlateImg from '../assets/rdv-smart-compartment-plate.jpg';
import bowlsImg from '../assets/rdv-spillproof-bowls.jpg';
import coffeeImg from '../assets/custom/studio/collective-coffee-studio.jpg';
import { ScrollReveal, MOTION_EASE } from './motion/MotionPrimitives';

export default function ShowroomGallery() {
  const [lightbox, setLightbox] = useState(null);

  const tiles = [
    {
      title: 'Full Commercial Eco Range',
      pill: 'Nagpur Showroom',
      image: heroBannerImg,
      variant: 'is-hero',
    },
    {
      title: '3-Compartment Thalis',
      pill: 'Bagasse',
      image: smartPlateImg,
      variant: '',
    },
    {
      title: 'Spill-Proof Bowls',
      pill: 'Cloud Kitchen',
      image: bowlsImg,
      variant: '',
    },
    {
      title: 'Bulk Wholesale Stacks',
      pill: '200+ SKUs',
      image: stackImg,
      variant: '',
    },
    {
      title: 'Custom Brand Suites',
      pill: 'OEM Print',
      image: coffeeImg,
      variant: '',
    },
  ];

  return (
    <section className="showroom-section section-flow" id="showroom">
      <div className="container">
        <ScrollReveal variant="up" className="section-header text-center">
          <div className="section-flow-label">Product Gallery</div>
          <h2 className="section-title">Inside Our Nagpur Display Center</h2>
        </ScrollReveal>

        <div className="bento-gallery-grid">
          {tiles.map((tile, idx) => (
            <motion.div
              key={tile.title}
              className={`bento-tile ${tile.variant}`}
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.14 }}
              transition={{ duration: 0.5, delay: idx * 0.06, ease: MOTION_EASE }}
              onClick={() => setLightbox(tile)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && setLightbox(tile)}
              aria-label={`View ${tile.title}`}
            >
              <img src={tile.image} alt={tile.title} loading="lazy" />
              <div className="bento-tile-overlay">
                <span className="bento-tile-pill">{tile.pill}</span>
                <div className="bento-tile-title">{tile.title}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {lightbox && (
        <div
          className="custom-lightbox-backdrop"
          onClick={() => setLightbox(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="custom-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="lightbox-close-btn"
              onClick={() => setLightbox(null)}
              aria-label="Close photo preview"
            >
              ✕
            </button>
            <img src={lightbox.image} alt={lightbox.title} className="lightbox-img" />
            <div className="lightbox-caption">
              <strong>{lightbox.title}</strong> — {lightbox.pill}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}