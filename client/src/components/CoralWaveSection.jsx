import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import lifecycleImg from '../assets/visuals/bagasse-lifecycle.jpg';
import { ScrollReveal, MOTION_EASE } from './motion/MotionPrimitives';
import { useSiteContent } from '../context/SiteContentContext';

export default function CoralWaveSection() {
  const { siteConfig } = useSiteContent();
  const ecoWave = siteConfig.ecoWave;
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  const orbLeftY = useTransform(scrollYProgress, [0, 1], [-45, 55]);
  const orbRightY = useTransform(scrollYProgress, [0, 1], [50, -50]);

  const lifecycleSteps = [
    { num: '01', title: 'Sugarcane Stalk', sub: '100% Agri-Residue' },
    { num: '02', title: 'Natural Pulp', sub: 'Zero Chlorine Bleach' },
    { num: '03', title: 'Molded Plate', sub: 'Heat & Oil Proof' },
    { num: '04', title: 'Backyard Soil', sub: 'Composts in 90 Days' },
  ];

  const features = [
    {
      icon: '🌿',
      metric: '0 Trees Cut',
      title: 'Sugarcane Bagasse',
      desc: 'Pure renewable plant fiber.'
    },
    {
      icon: '🌱',
      metric: '90 Days',
      title: 'Home Compostable',
      desc: 'Turns directly into rich soil.'
    },
    {
      icon: '🍲',
      metric: '-20°C to +140°C',
      title: 'Microwave & Oven Safe',
      desc: 'Zero warping or melting.'
    },
    {
      icon: '🛡️',
      metric: '100% Leak-Free',
      title: 'Oil & Gravy Proof',
      desc: 'Built for heavy Indian curries.'
    }
  ];

  return (
    <section ref={sectionRef} className="coral-wave-section section-flow" id="benefits">
      {/* Top Wave Curve (never clipped!) */}
      <svg
        className="coral-wave-top-svg"
        viewBox="0 0 1440 60"
        fill="currentColor"
        preserveAspectRatio="none"
      >
        <path d="M0,0 C320,50 640,65 960,35 C1200,10 1360,40 1440,55 L1440,60 L0,60 Z"></path>
      </svg>

      {/* Scroll-linked counter-parallax ambient orbs */}
      <div className="orb-layer" aria-hidden="true">
        <motion.div
          className="orb orb--cream"
          style={{ width: 350, height: 350, top: '22%', right: '-5%', y: orbRightY }}
        />
        <motion.div
          className="orb orb--amber"
          style={{ width: 220, height: 220, bottom: '10%', left: '4%', opacity: 0.14, y: orbLeftY }}
        />
      </div>

      <div className="container coral-inner-container">
        <ScrollReveal variant="up" delay={0.04}>
          <div className="section-flow-label" style={{ color: 'rgba(255,255,255,0.82)' }}>
            {ecoWave.eyebrow}
          </div>
        </ScrollReveal>
        <ScrollReveal variant="up" delay={0.12}>
          <h2 className="coral-main-title">{ecoWave.title}</h2>
        </ScrollReveal>

        {/* Visual 4-Stage Sugarcane -> Compost Lifecycle Story */}
        <motion.div
          className="lifecycle-visual-card"
          initial={{ opacity: 0, y: 28, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: MOTION_EASE }}
        >
          <img
            src={lifecycleImg}
            alt="Sugarcane stalk to natural fiber pulp to molded 3-compartment plate to rich compost soil"
            className="lifecycle-visual-img"
            loading="lazy"
          />
          <div className="lifecycle-steps-bar">
            {lifecycleSteps.map((step) => (
              <div key={step.num} className="lifecycle-step-pill">
                <span className="lifecycle-step-num">{step.num}</span>
                <div style={{ textAlign: 'left' }}>
                  <strong>{step.title}</strong>
                  <span>{step.sub}</span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        <div className="coral-features-grid">
          {features.map((feat, idx) => (
            <motion.div
              key={idx}
              className="coral-feature-card hover-lift hover-shine spotlight-card"
              initial={{ opacity: 0, y: 36, scale: 0.94 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.18 }}
              transition={{ duration: 0.55, delay: idx * 0.08, ease: MOTION_EASE }}
            >
              <div className="coral-icon-circle hover-icon-pulse">{feat.icon}</div>
              <h3 className="coral-card-title">{feat.title}</h3>
              <span className="coral-metric-badge">{feat.metric}</span>
              <p className="coral-card-desc" style={{ marginTop: 8 }}>{feat.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Bottom Wave Curve */}
      <svg
        className="coral-wave-bottom-svg"
        viewBox="0 0 1440 60"
        fill="currentColor"
        preserveAspectRatio="none"
      >
        <path d="M0,60 C320,10 640,0 960,30 C1200,50 1360,20 1440,5 L1440,0 L0,0 Z"></path>
      </svg>
    </section>
  );
}
