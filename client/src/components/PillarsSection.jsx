import React from 'react';
import { motion } from 'framer-motion';
import stackImg from '../assets/rdv-tableware-stack.jpg';
import smartPlateImg from '../assets/rdv-smart-compartment-plate.jpg';
import bakeryImg from '../assets/visuals/sector-bakery.jpg';
import { ScrollReveal, MOTION_EASE } from './motion/MotionPrimitives';

export default function PillarsSection() {
  const comparisons = [
    { label: 'Heat Tolerance', rdvLabel: '140°C Safe', plasticLabel: '65°C Melts', rdvPct: 96, plasticPct: 42 },
    { label: 'Soil Breakdown Speed', rdvLabel: '90 Days', plasticLabel: '450+ Years', rdvPct: 98, plasticPct: 8 },
    { label: 'Chemical & Toxin Safety', rdvLabel: '100% PFAS-Free', plasticLabel: 'Leaches BPA', rdvPct: 100, plasticPct: 24 },
    { label: 'Oil & Curry Rigidity', rdvLabel: 'Zero Soggy Leak', plasticLabel: 'Softens / Warps', rdvPct: 94, plasticPct: 50 },
  ];

  const tiles = [
    { icon: '🏭', title: 'Factory Direct', sub: 'Wholesale tier pricing' },
    { icon: '🚚', title: '24–48h Dispatch', sub: 'Nagpur central hub' },
    { icon: '🛡️', title: 'CPCB Certified', sub: 'Plastic-ban immune' },
    { icon: '🎨', title: '500 MOQ Print', sub: 'Custom logo OEM' },
  ];

  return (
    <section className="why-rdv-section section-flow" id="why-rdv">
      <div className="container">
        <div className="why-rdv-grid">
          {/* Left: 3-Photo Editorial Collage */}
          <motion.div
            className="pillars-collage"
            initial={{ opacity: 0, x: -26 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: MOTION_EASE }}
          >
            <div className="pillars-collage-tile is-tall">
              <img src={stackImg} alt="Stacked sugarcane bagasse tableware" loading="lazy" />
              <span className="pillars-collage-badge">200+ Ready SKUs</span>
            </div>
            <div className="pillars-collage-tile">
              <img src={smartPlateImg} alt="3-compartment molded bagasse plate" loading="lazy" />
              <span className="pillars-collage-badge">Deep Dividers</span>
            </div>
            <div className="pillars-collage-tile">
              <img src={bakeryImg} alt="Custom eco kraft bakery and takeaway packaging" loading="lazy" />
              <span className="pillars-collage-badge">Custom OEM</span>
            </div>
          </motion.div>

          {/* Right: Visual Comparison Bars + Compact Icon Tiles */}
          <div className="why-rdv-content">
            <ScrollReveal variant="up" delay={0.05}>
              <div className="section-flow-label">Visual Proof</div>
            </ScrollReveal>
            <ScrollReveal variant="up" delay={0.12}>
              <h2 className="section-title">RDV Bagasse vs Single-Use Plastic</h2>
            </ScrollReveal>

            <div className="pillars-compare-card">
              <div className="pillars-compare-head">
                <span>Performance Score</span>
                <div className="compare-legend">
                  <span>
                    <i className="compare-legend-dot" style={{ background: '#1B4D2E' }} />
                    RDV Bagasse
                  </span>
                  <span>
                    <i className="compare-legend-dot" style={{ background: '#D9534F' }} />
                    Plastic
                  </span>
                </div>
              </div>

              {comparisons.map((row, idx) => (
                <div key={row.label} className="compare-metric-row">
                  <div className="compare-metric-label">
                    <span>{row.label}</span>
                    <span style={{ color: '#1B4D2E' }}>
                      {row.rdvLabel} <span style={{ color: '#B45309', fontWeight: 600 }}>vs {row.plasticLabel}</span>
                    </span>
                  </div>
                  <div className="compare-bar-track">
                    <motion.div
                      className="compare-bar-fill is-rdv"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${row.rdvPct}%` }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.75, delay: idx * 0.08, ease: MOTION_EASE }}
                    />
                  </div>
                  <div className="compare-bar-track" style={{ height: 6 }}>
                    <motion.div
                      className="compare-bar-fill is-plastic"
                      initial={{ width: 0 }}
                      whileInView={{ width: `${row.plasticPct}%` }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.7, delay: idx * 0.08 + 0.1, ease: MOTION_EASE }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="pillars-icon-tiles">
              {tiles.map((tile) => (
                <div key={tile.title} className="pillars-icon-tile hover-lift">
                  <span style={{ fontSize: '1.4rem' }} aria-hidden="true">{tile.icon}</span>
                  <div>
                    <strong>{tile.title}</strong>
                    <span>{tile.sub}</span>
                  </div>
                </div>
              ))}
            </div>

            <ScrollReveal variant="up" delay={0.22}>
              <div className="pillars-cta-row">
                <a href="#inquiry" className="pillars-btn-primary">
                  Get Wholesale Quote →
                </a>
                <a href="#showroom" className="pillars-btn-secondary">
                  Explore Photos
                </a>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
}
