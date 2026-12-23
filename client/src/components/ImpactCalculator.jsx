import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ScrollScaleBanner, MOTION_EASE } from './motion/MotionPrimitives';

export default function ImpactCalculator() {
  const [monthlyPieces, setMonthlyPieces] = useState(15000);

  // Environmental impact calculations based on sugarcane bagasse data
  const plasticAvoidedKg = Math.round(monthlyPieces * 0.025);
  const co2SavedKg = Math.round(monthlyPieces * 0.04);
  const compostKg = Math.round(monthlyPieces * 0.02);
  const bottlesEquiv = Math.round(plasticAvoidedKg * 40); // ~25g per bottle
  const treesEquiv = Math.max(1, Math.round((co2SavedKg * 12) / 22)); // ~22kg CO2/tree/yr

  // Ring gauge math (normalized to 100,000 max slider)
  const pct = Math.min(100, Math.round((monthlyPieces / 100000) * 100));
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - pct / 100);

  return (
    <section className="impact-section section-flow" id="impact">
      <div className="container">
        <ScrollScaleBanner>
          <div className="impact-card spotlight-card">
            <div className="impact-grid">
              {/* Left Interactive Slider Controls */}
              <div>
                <div className="section-flow-label">Interactive Eco Graph</div>
                <h2 className="section-title" style={{ fontSize: '2rem', marginBottom: 10 }}>
                  See Your Plastic Offset Live
                </h2>

                <div className="impact-slider-control" style={{ marginTop: 18 }}>
                  <div className="slider-label-row">
                    <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Monthly Plates / Boxes:</span>
                    <strong className="animated-number" style={{ color: 'var(--forest-green)', fontSize: '1.3rem' }}>
                      {monthlyPieces.toLocaleString('en-IN')} / mo
                    </strong>
                  </div>

                  <input
                    type="range"
                    min="2000"
                    max="100000"
                    step="1000"
                    value={monthlyPieces}
                    onChange={(e) => setMonthlyPieces(Number(e.target.value))}
                    className="slider-input"
                    aria-label="Monthly tableware pieces slider"
                  />

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: 6 }}>
                    <span>2K Cafe</span>
                    <span>50K Hotel</span>
                    <span>1L Banquet</span>
                  </div>
                </div>

                {/* Real-World Visual Equivalence Cards */}
                <div className="impact-equiv-grid" style={{ marginTop: 20 }}>
                  <div className="impact-equiv-card">
                    <div className="impact-equiv-emoji">🍾</div>
                    <div className="impact-equiv-val">{bottlesEquiv.toLocaleString('en-IN')}</div>
                    <div className="impact-equiv-label">Bottles Avoided</div>
                  </div>
                  <div className="impact-equiv-card">
                    <div className="impact-equiv-emoji">🌳</div>
                    <div className="impact-equiv-val">{treesEquiv}</div>
                    <div className="impact-equiv-label">Trees / Year Eq.</div>
                  </div>
                  <div className="impact-equiv-card">
                    <div className="impact-equiv-emoji">🪴</div>
                    <div className="impact-equiv-val">{compostKg.toLocaleString('en-IN')} kg</div>
                    <div className="impact-equiv-label">Soil Compost</div>
                  </div>
                </div>

                <div style={{ marginTop: 20 }}>
                  <a href="#inquiry" className="btn btn-primary btn-motion btn-magnetic hover-glow-border">
                    Switch to Eco Today →
                  </a>
                </div>
              </div>

              {/* Right Graphical Dashboard: Donut Ring + Decay Comparison Bars */}
              <div>
                <div className="impact-visual-panel">
                  <div className="impact-ring-wrap">
                    <svg width="148" height="148" viewBox="0 0 148 148" aria-hidden="true">
                      <circle
                        cx="74"
                        cy="74"
                        r={radius}
                        fill="none"
                        stroke="rgba(27, 77, 46, 0.12)"
                        strokeWidth="14"
                      />
                      <motion.circle
                        cx="74"
                        cy="74"
                        r={radius}
                        fill="none"
                        stroke="url(#rdvRingGrad)"
                        strokeWidth="14"
                        strokeLinecap="round"
                        strokeDasharray={circumference}
                        animate={{ strokeDashoffset: dashOffset }}
                        transition={{ duration: 0.45, ease: MOTION_EASE }}
                        transform="rotate(-90 74 74)"
                      />
                      <defs>
                        <linearGradient id="rdvRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#1B4D2E" />
                          <stop offset="100%" stopColor="#F06554" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="impact-ring-center">
                      <strong>{plasticAvoidedKg.toLocaleString('en-IN')} kg</strong>
                      <span>Plastic Cut / Mo</span>
                    </div>
                  </div>

                  <div className="impact-decay-chart">
                    <div className="impact-decay-title">Decomposition Timeline</div>

                    <div className="impact-decay-row">
                      <div className="impact-decay-label">
                        <span>🌿 RDV Bagasse</span>
                        <span style={{ color: '#1B4D2E' }}>90 Days</span>
                      </div>
                      <div className="impact-decay-track">
                        <motion.div
                          className="impact-decay-fill"
                          style={{ background: 'linear-gradient(90deg, #1B4D2E, #22C55E)' }}
                          initial={{ width: 0 }}
                          whileInView={{ width: '9%' }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.65, ease: MOTION_EASE }}
                        />
                      </div>
                    </div>

                    <div className="impact-decay-row">
                      <div className="impact-decay-label">
                        <span>🚫 Thermocol / Plastic</span>
                        <span style={{ color: '#B91C1C' }}>450+ Years</span>
                      </div>
                      <div className="impact-decay-track">
                        <motion.div
                          className="impact-decay-fill"
                          style={{ background: 'linear-gradient(90deg, #F06554, #B91C1C)' }}
                          initial={{ width: 0 }}
                          whileInView={{ width: '100%' }}
                          viewport={{ once: true }}
                          transition={{ duration: 0.9, delay: 0.12, ease: MOTION_EASE }}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Metric Tiles */}
                <div className="impact-equiv-grid">
                  <div className="impact-equiv-card">
                    <div className="impact-equiv-val" style={{ color: '#DE4C3B' }}>
                      {plasticAvoidedKg.toLocaleString('en-IN')} kg
                    </div>
                    <div className="impact-equiv-label">Monthly Plastic Saved</div>
                  </div>
                  <div className="impact-equiv-card">
                    <div className="impact-equiv-val" style={{ color: '#2563EB' }}>
                      {co2SavedKg.toLocaleString('en-IN')} kg
                    </div>
                    <div className="impact-equiv-label">CO₂ Cut / Month</div>
                  </div>
                  <div className="impact-equiv-card">
                    <div className="impact-equiv-val" style={{ color: '#1B4D2E' }}>
                      100%
                    </div>
                    <div className="impact-equiv-label">Soil Return</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollScaleBanner>
      </div>
    </section>
  );
}
