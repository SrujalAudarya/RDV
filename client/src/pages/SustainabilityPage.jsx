import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ScrollReveal, MOTION_EASE } from '../components/motion/MotionPrimitives';
import lifecycleImg from '../assets/visuals/bagasse-lifecycle.jpg';
import stackImg from '../assets/rdv-tableware-stack.jpg';
import bowlsImg from '../assets/rdv-spillproof-bowls.jpg';
import hospitalImg from '../assets/visuals/sector-hospital.jpg';

export default function SustainabilityPage({ onOpenSampleKit, onNavigateInquiry }) {
  const [dailyMeals, setDailyMeals] = useState(300);

  const annualMeals = dailyMeals * 365;
  const plasticSavedKg = Math.round(annualMeals * 0.035);
  const compostKg = Math.round(annualMeals * 0.028);
  const co2Tonnes = ((plasticSavedKg * 2.4) / 1000).toFixed(1);
  const bottlesAvoided = Math.round(plasticSavedKg * 40);
  const treesEq = Math.max(1, Math.round((plasticSavedKg * 2.4) / 22));

  const pct = Math.min(100, Math.round((dailyMeals / 2000) * 100));
  const r = 62;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - pct / 100);

  const cycleSteps = [
    { step: '01', title: 'Agri Harvest', desc: 'Sugarcane fiber upcycled — zero trees cut.', img: lifecycleImg },
    { step: '02', title: 'Steam Molding', desc: '180°C heat press. Zero PFAS or bleach.', img: stackImg },
    { step: '03', title: 'Heavy Service', desc: 'Boiling gravies, microwave & freezer safe.', img: bowlsImg },
    { step: '04', title: '90-Day Soil', desc: 'Returns to earth with zero microplastics.', img: hospitalImg },
  ];

  const verdicts = [
    {
      name: 'RDV Bagasse',
      tag: 'Best Choice',
      ok: true,
      bars: [
        { label: 'Soil Decay Speed', val: '90 Days', pct: 96, color: '#1B4D2E' },
        { label: 'Heat Safety (140°C)', val: 'Safe', pct: 98, color: '#1B4D2E' },
        { label: 'Toxin-Free Score', val: '100%', pct: 100, color: '#22C55E' },
        { label: 'CPCB Compliance', val: 'Approved', pct: 100, color: '#15803D' },
      ],
    },
    {
      name: 'Plastic',
      tag: 'Banned',
      ok: false,
      bars: [
        { label: 'Soil Decay Speed', val: '450+ Yrs', pct: 10, color: '#DC2626' },
        { label: 'Heat Safety', val: 'Leaches BPA', pct: 28, color: '#EA580C' },
        { label: 'Toxin-Free Score', val: 'Poor', pct: 20, color: '#DC2626' },
        { label: 'CPCB Compliance', val: 'Fined', pct: 12, color: '#B91C1C' },
      ],
    },
    {
      name: 'Thermocol',
      tag: 'Prohibited',
      ok: false,
      bars: [
        { label: 'Soil Decay Speed', val: 'Never', pct: 4, color: '#991B1B' },
        { label: 'Heat Safety', val: 'Melts / Toxic', pct: 12, color: '#991B1B' },
        { label: 'Toxin-Free Score', val: 'Hazardous', pct: 10, color: '#B91C1C' },
        { label: 'CPCB Compliance', val: 'Banned', pct: 5, color: '#7F1D1D' },
      ],
    },
  ];

  const materials3D = [
    { img: '/assets/3d/round-3cp-thali-3d.jpg', title: 'Sugarcane Fiber', tag: '90-Day Decay' },
    { img: '/assets/3d/clay-kulhad-3d.jpg', title: 'River Clay Kulhad', tag: '100% Natural' },
    { img: '/assets/3d/wooden-forks-3d.jpg', title: 'Birch Wood Cutlery', tag: 'Zero Plastic' },
  ];

  return (
    <div className="page-container">
      {/* Full-Bleed Visual Hero */}
      <section className="vp-hero">
        <img src={lifecycleImg} alt="Sugarcane bagasse lifecycle from stalk to soil" className="vp-hero-img" />
        <div className="vp-hero-scrim" aria-hidden="true" />
        <div className="container vp-hero-inner">
          <span className="vp-eyebrow">Zero Plastic &bull; 100% Circular Earth</span>
          <h1 className="vp-hero-title">From Sugarcane Stalk Back to Soil in 90 Days</h1>

          <div className="vp-kpi-strip">
            <div className="vp-kpi-box">
              <strong>90 Days</strong>
              <span>To Soil Humus</span>
            </div>
            <div className="vp-kpi-box">
              <strong>0%</strong>
              <span>Microplastics</span>
            </div>
            <div className="vp-kpi-box">
              <strong>140°C</strong>
              <span>Microwave Safe</span>
            </div>
            <div className="vp-kpi-box">
              <strong>100%</strong>
              <span>CPCB Compliant</span>
            </div>
          </div>
        </div>
      </section>

      {/* 4-Stage Visual Circular Bio-Cycle */}
      <section className="vp-section">
        <div className="container">
          <ScrollReveal variant="up" className="section-header text-center">
            <div className="section-flow-label">Circular Process</div>
            <h2 className="section-title">How Every RDV Plate Lives &amp; Returns</h2>
          </ScrollReveal>

          <div className="vp-timeline-grid">
            {cycleSteps.map((s, idx) => (
              <motion.article
                key={s.step}
                className="vp-timeline-card hover-lift"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: MOTION_EASE }}
              >
                <div className="vp-timeline-media">
                  <img src={s.img} alt={s.title} loading="lazy" />
                  <span className="vp-step-badge">{s.step}</span>
                </div>
                <div className="vp-timeline-body">
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Dark 3D Natural Materials Showcase */}
      <section className="vp-section is-dark">
        <div className="container">
          <ScrollReveal variant="up" className="section-header text-center">
            <div className="vp-eyebrow">Raw Natural Materials</div>
            <h2 className="section-title" style={{ color: '#FFFFFF' }}>
              3 Earth-First Materials. Zero Petroleum.
            </h2>
          </ScrollReveal>

          <div className="vp-3d-trio">
            {materials3D.map((m) => (
              <div key={m.title} className="vp-3d-card hover-lift">
                <img src={m.img} alt={m.title} loading="lazy" />
                <div className="vp-3d-card-foot">
                  <strong>{m.title}</strong>
                  <span>{m.tag}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Graphical Material Comparison Bars */}
      <section className="vp-section is-white">
        <div className="container">
          <ScrollReveal variant="up" className="section-header text-center">
            <div className="section-flow-label">Visual Scorecard</div>
            <h2 className="section-title">Bagasse vs Plastic vs Thermocol</h2>
          </ScrollReveal>

          <div className="vp-compare-grid">
            {verdicts.map((v) => (
              <div key={v.name} className={`vp-verdict-card ${v.ok ? 'is-winner' : ''}`}>
                <div className="vp-verdict-head">
                  <h3>{v.name}</h3>
                  <span className={`vp-verdict-pill ${v.ok ? 'is-ok' : 'is-bad'}`}>
                    {v.ok ? '✓ ' : '✕ '}
                    {v.tag}
                  </span>
                </div>

                {v.bars.map((b) => (
                  <div key={b.label} className="vp-meter-row">
                    <div className="vp-meter-label">
                      <span>{b.label}</span>
                      <span style={{ color: b.color }}>{b.val}</span>
                    </div>
                    <div className="vp-meter-track">
                      <motion.div
                        className="vp-meter-fill"
                        style={{ background: b.color }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${b.pct}%` }}
                        viewport={{ once: true, amount: 0.25 }}
                        transition={{ duration: 0.65, ease: MOTION_EASE }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Graphical Annual Impact Simulator */}
      <section className="vp-section">
        <div className="container">
          <div className="vp-calc-card">
            <div>
              <div className="section-flow-label">Live Impact Graph</div>
              <h2 className="section-title" style={{ fontSize: '2rem', marginBottom: 14 }}>
                Your Yearly Plastic Offset
              </h2>

              <div className="slider-label-row" style={{ marginBottom: 8 }}>
                <span style={{ color: '#5C554F', fontWeight: 600 }}>Daily Meals Served:</span>
                <strong style={{ color: '#153622', fontSize: '1.3rem' }}>
                  {dailyMeals.toLocaleString('en-IN')} / day
                </strong>
              </div>
              <input
                type="range"
                min="50"
                max="2000"
                step="50"
                value={dailyMeals}
                onChange={(e) => setDailyMeals(Number(e.target.value))}
                className="slider-input"
                aria-label="Daily meals served slider"
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#7E7771', marginTop: 6 }}>
                <span>50 Cafe</span>
                <span>1,000 Hotel</span>
                <span>2,000 Banquet</span>
              </div>

              <div className="impact-equiv-grid" style={{ marginTop: 22 }}>
                <div className="impact-equiv-card">
                  <div className="impact-equiv-emoji">🍾</div>
                  <div className="impact-equiv-val">{bottlesAvoided.toLocaleString('en-IN')}</div>
                  <div className="impact-equiv-label">Bottles / Yr</div>
                </div>
                <div className="impact-equiv-card">
                  <div className="impact-equiv-emoji">🌳</div>
                  <div className="impact-equiv-val">{treesEq}</div>
                  <div className="impact-equiv-label">Trees Eq.</div>
                </div>
                <div className="impact-equiv-card">
                  <div className="impact-equiv-emoji">☁️</div>
                  <div className="impact-equiv-val">{co2Tonnes} t</div>
                  <div className="impact-equiv-label">CO₂ Cut</div>
                </div>
              </div>
            </div>

            <div className="vp-calc-visual">
              <div className="impact-ring-wrap">
                <svg width="156" height="156" viewBox="0 0 156 156" aria-hidden="true">
                  <circle cx="78" cy="78" r={r} fill="none" stroke="rgba(21,54,34,0.12)" strokeWidth="14" />
                  <motion.circle
                    cx="78"
                    cy="78"
                    r={r}
                    fill="none"
                    stroke="url(#sustRingGrad)"
                    strokeWidth="14"
                    strokeLinecap="round"
                    strokeDasharray={circ}
                    animate={{ strokeDashoffset: offset }}
                    transition={{ duration: 0.4, ease: MOTION_EASE }}
                    transform="rotate(-90 78 78)"
                  />
                  <defs>
                    <linearGradient id="sustRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#153622" />
                      <stop offset="100%" stopColor="#F06554" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="impact-ring-center">
                  <strong>{plasticSavedKg.toLocaleString('en-IN')} kg</strong>
                  <span>Plastic / Yr</span>
                </div>
              </div>

              <div className="impact-decay-chart">
                <div className="impact-decay-title">Annual Material Shift</div>
                <div className="impact-decay-row">
                  <div className="impact-decay-label">
                    <span>Plastic Diverted</span>
                    <span style={{ color: '#DE4C3B' }}>{plasticSavedKg.toLocaleString('en-IN')} kg</span>
                  </div>
                  <div className="impact-decay-track">
                    <motion.div
                      className="impact-decay-fill"
                      style={{ background: '#F06554' }}
                      animate={{ width: `${Math.max(12, pct)}%` }}
                    />
                  </div>
                </div>
                <div className="impact-decay-row">
                  <div className="impact-decay-label">
                    <span>Compost Returned</span>
                    <span style={{ color: '#153622' }}>{compostKg.toLocaleString('en-IN')} kg</span>
                  </div>
                  <div className="impact-decay-track">
                    <motion.div
                      className="impact-decay-fill"
                      style={{ background: '#1B4D2E' }}
                      animate={{ width: `${Math.max(10, Math.round(pct * 0.8))}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="vp-loc-bar" style={{ marginTop: 26 }}>
            <div>
              <h3>Switch Your Kitchen to Zero-Plastic Today</h3>
              <p>Free physical sample box + compliance certificate pack shipped from Nagpur.</p>
            </div>
            <div className="trust-action-btns">
              {onOpenSampleKit && (
                <button type="button" className="trust-btn-coral" onClick={onOpenSampleKit}>
                  Request Sample Kit
                </button>
              )}
              {onNavigateInquiry && (
                <button type="button" className="trust-btn-outline" onClick={onNavigateInquiry}>
                  Get Wholesale Quote →
                </button>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
