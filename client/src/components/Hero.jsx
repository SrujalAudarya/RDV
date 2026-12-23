import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring } from 'framer-motion';
import restaurantHeroBg from '../assets/rdv-restaurant-hero.jpg';
import { CountUpNumber, MOTION_EASE } from './motion/MotionPrimitives';
import { useSiteContent } from '../context/SiteContentContext';

export default function Hero({ onOpenSampleKit }) {
  const { siteConfig } = useSiteContent();
  const hero = siteConfig.hero;
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.4,
  });

  // Live continuous scroll-linked choreography
  const bgY = useTransform(smoothProgress, [0, 1], ['0%', '20%']);
  const bgScale = useTransform(smoothProgress, [0, 1], [1.0, 1.14]);
  const textY = useTransform(smoothProgress, [0, 1], [0, -68]);
  const textOpacity = useTransform(smoothProgress, [0, 0.72], [1, 0.08]);
  const orbTopY = useTransform(smoothProgress, [0, 1], [0, -120]);
  const orbBotY = useTransform(smoothProgress, [0, 1], [0, 90]);
  const scrollCueOpacity = useTransform(smoothProgress, [0, 0.22], [1, 0]);

  const handleScrollExplore = () => {
    const target = document.getElementById('smart-design');
    if (target) target.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      ref={heroRef}
      className="hero-showcase-section section-flow"
      id="hero"
      aria-label="Hero Showcase"
    >
      {/* Continuous scroll-linked parallax background image */}
      <motion.div
        className="hero-parallax-bg"
        style={{
          backgroundImage: `url(${restaurantHeroBg})`,
          backgroundPosition: 'center right',
          backgroundSize: 'cover',
          y: bgY,
          scale: bgScale,
        }}
        aria-hidden="true"
      />

      {/* Grain overlay for tactile editorial depth */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* Directional contrast gradient */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(90deg, rgba(14,12,10,0.88) 0%, rgba(14,12,10,0.62) 40%, rgba(14,12,10,0.24) 72%, rgba(14,12,10,0.06) 100%)',
          zIndex: 1,
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      />

      {/* Counter-parallax ambient glowing orbs */}
      <div className="orb-layer" aria-hidden="true" style={{ zIndex: 1 }}>
        <motion.div
          className="orb orb--coral"
          style={{ width: 480, height: 480, top: '10%', left: '-8%', y: orbTopY }}
        />
        <motion.div
          className="orb orb--amber"
          style={{ width: 340, height: 340, bottom: '12%', right: '10%', animationDelay: '-6s', y: orbBotY }}
        />
      </div>

      {/* Floating ambient particles */}
      <div className="particles-container" style={{ zIndex: 1 }} aria-hidden="true">
        {[
          { size: 90, top: '18%', left: '78%', delay: '0s', dur: '14s', type: 'particle-coral' },
          { size: 55, top: '62%', left: '86%', delay: '-4s', dur: '11s', type: 'particle-amber' },
          { size: 70, top: '38%', left: '92%', delay: '-8s', dur: '16s', type: 'particle-cream' },
          { size: 40, top: '75%', left: '70%', delay: '-2s', dur: '9s', type: 'particle-coral' },
          { size: 60, top: '12%', left: '58%', delay: '-11s', dur: '13s', type: 'particle-amber' },
        ].map((p, i) => (
          <div
            key={i}
            className={`particle ${p.type}`}
            style={{
              width: p.size,
              height: p.size,
              top: p.top,
              left: p.left,
              '--float-delay': p.delay,
              '--float-dur': p.dur,
            }}
          />
        ))}
      </div>

      {/* Hero foreground typography with mount stagger + scroll drift */}
      <motion.div
        className="container hero-container"
        style={{ position: 'relative', zIndex: 2, y: textY, opacity: textOpacity }}
      >
        <div className="hero-text-block">
          <motion.div
            className="section-flow-label"
            style={{ color: 'rgba(251,169,25,0.95)', marginBottom: 20 }}
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.08, ease: MOTION_EASE }}
          >
            {hero.statusPill}
          </motion.div>

          <h1 className="hero-main-title">
            <motion.span
              className="hero-line-white"
              initial={{ opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: MOTION_EASE }}
            >
              {hero.headlineTop}
            </motion.span>
            <motion.span
              className="hero-line-gold"
              initial={{ opacity: 0, y: 36 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.26, ease: MOTION_EASE }}
            >
              {hero.headlineGold}
            </motion.span>
            <motion.span
              className="hero-line-brand"
              initial={{ opacity: 0, scale: 0.9, y: 28 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.36, ease: MOTION_EASE }}
            >
              <span className="hero-brand-top">{hero.brandTop}</span>
              <span className="hero-brand-sub">{hero.brandSub}</span>
            </motion.span>
          </h1>

          <motion.p
            className="hero-trust-subtitle"
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.46, ease: MOTION_EASE }}
          >
            {hero.subtitle}
          </motion.p>

          <motion.div
            className="hero-actions-row"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.56, ease: MOTION_EASE }}
          >
            <button
              type="button"
              className="btn-pill btn-pill-white btn-motion btn-magnetic hover-shine"
              onClick={onOpenSampleKit}
              id="hero-btn-sample-kit"
            >
              {hero.primaryCtaLabel}
            </button>

            <a
              href={hero.buyNowUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill btn-pill-coral btn-motion btn-magnetic hover-shine"
              id="hero-btn-buy-now"
            >
              {hero.secondaryCtaLabel}
            </a>
          </motion.div>

          {/* Animated floating KPI stat badges */}
          <motion.div
            style={{ display: 'flex', gap: 12, marginTop: 32, flexWrap: 'wrap' }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.68, ease: MOTION_EASE }}
          >
            <div
              className="glass-badge rdv-floating-chip"
              style={{ flexDirection: 'column', gap: 0, padding: '8px 18px', textAlign: 'center' }}
            >
              <span style={{ fontSize: '1.12rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.01em' }}>
                <CountUpNumber target={hero.stat1Value} suffix={hero.stat1Suffix} duration={1100} />
              </span>
              <span style={{ fontSize: '0.68rem', opacity: 0.78, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>
                {hero.stat1Label}
              </span>
            </div>

            <div
              className="glass-badge rdv-floating-chip"
              style={{ flexDirection: 'column', gap: 0, padding: '8px 18px', textAlign: 'center' }}
            >
              <span style={{ fontSize: '1.12rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.01em' }}>
                <CountUpNumber target={hero.stat2Value} suffix={hero.stat2Suffix} duration={1200} />
              </span>
              <span style={{ fontSize: '0.68rem', opacity: 0.78, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>
                {hero.stat2Label}
              </span>
            </div>

            <div
              className="glass-badge rdv-floating-chip"
              style={{ flexDirection: 'column', gap: 0, padding: '8px 18px', textAlign: 'center' }}
            >
              <span style={{ fontSize: '1.12rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.01em' }}>
                <CountUpNumber target={hero.stat3Value} suffix={hero.stat3Suffix} duration={1000} />
              </span>
              <span style={{ fontSize: '0.68rem', opacity: 0.78, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>
                {hero.stat3Label}
              </span>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Interactive scroll cue pill (fades out once user starts scrolling) */}
      <motion.button
        type="button"
        className="hero-scroll-cue"
        onClick={handleScrollExplore}
        style={{ opacity: scrollCueOpacity }}
        aria-label="Scroll down to explore"
      >
        <span className="scroll-cue-mouse" aria-hidden="true">
          <span className="scroll-cue-wheel" />
        </span>
        <span>Scroll to Explore</span>
      </motion.button>

      {/* Bottom organic wave divider transitioning into warm cream */}
      <div className="wave-divider" style={{ position: 'absolute', bottom: -2, left: 0, right: 0, zIndex: 3 }}>
        <svg viewBox="0 0 1440 72" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0,48 C260,12 520,74 780,40 C1040,8 1260,64 1440,34 L1440,72 L0,72 Z" fill="var(--bg-cream)" />
        </svg>
      </div>
    </section>
  );
}