import React, { useRef, useEffect, useState } from 'react';
import {
  motion,
  useScroll,
  useTransform,
  useSpring,
  useVelocity,
  useAnimationFrame,
  useMotionValue,
  useInView,
} from 'framer-motion';

/* ==========================================================================
   RDV Live Motion & Scroll-Driven Primitives (Framer Motion)
   GPU-composited · Spring-tuned · Accessible (prefers-reduced-motion)
   ========================================================================== */

export const MOTION_EASE = [0.16, 1, 0.3, 1];
export const SPRING_SNAPPY = { type: 'spring', stiffness: 260, damping: 28, mass: 0.9 };
export const SPRING_SMOOTH = { type: 'spring', stiffness: 120, damping: 24, mass: 1 };

/**
 * ScrollProgressBar — silky GPU-composited reading progress indicator
 */
export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  return (
    <motion.div
      className="scroll-progress-bar"
      aria-hidden="true"
      style={{ scaleX, transformOrigin: '0% 50%' }}
    />
  );
}

/**
 * ScrollReveal — smooth whileInView reveal with directional variants
 */
export function ScrollReveal({
  children,
  variant = 'up',
  delay = 0,
  duration = 0.65,
  className = '',
  style = {},
  amount = 0.14,
}) {
  const variants = {
    up: { hidden: { opacity: 0, y: 42 }, visible: { opacity: 1, y: 0 } },
    down: { hidden: { opacity: 0, y: -36 }, visible: { opacity: 1, y: 0 } },
    left: { hidden: { opacity: 0, x: -48 }, visible: { opacity: 1, x: 0 } },
    right: { hidden: { opacity: 0, x: 48 }, visible: { opacity: 1, x: 0 } },
    scale: { hidden: { opacity: 0, scale: 0.9, y: 24 }, visible: { opacity: 1, scale: 1, y: 0 } },
    fade: { hidden: { opacity: 0 }, visible: { opacity: 1 } },
    blur: {
      hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
      visible: { opacity: 1, y: 0, filter: 'blur(0px)' },
    },
  };

  const chosen = variants[variant] || variants.up;

  return (
    <motion.div
      className={className}
      style={style}
      variants={chosen}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: MOTION_EASE }}
    >
      {children}
    </motion.div>
  );
}

/**
 * ParallaxFrame — continuous scroll-linked vertical + scale depth motion
 */
export function ParallaxFrame({
  children,
  offset = 45,
  rotate = 0,
  scaleRange = [0.97, 1.02],
  className = '',
  style = {},
}) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.5,
  });

  const y = useTransform(smoothProgress, [0, 1], [offset, -offset]);
  const r = useTransform(smoothProgress, [0, 1], [-rotate, rotate]);
  const s = useTransform(smoothProgress, [0, 0.5, 1], [scaleRange[0], scaleRange[1], scaleRange[0]]);

  return (
    <div ref={ref} className={`scroll-parallax-stage ${className}`} style={style}>
      <motion.div style={{ y, rotate: rotate ? r : 0, scale: s, willChange: 'transform' }}>
        {children}
      </motion.div>
    </div>
  );
}

/**
 * ScrollScaleBanner — subtle live perspective expansion as banner scrolls through center
 */
export function ScrollScaleBanner({ children, className = '', style = {} }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'center center'],
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const scale = useTransform(smooth, [0, 1], [0.94, 1]);
  const y = useTransform(smooth, [0, 1], [34, 0]);
  const opacity = useTransform(smooth, [0, 0.55, 1], [0.55, 0.92, 1]);

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ ...style, scale, y, opacity, willChange: 'transform, opacity' }}
    >
      {children}
    </motion.div>
  );
}

/**
 * VelocityMarquee — infinite marquee that dynamically speeds up & reverses with scroll velocity
 */
export function VelocityMarquee({
  children,
  baseVelocity = -1.8,
  className = '',
  pauseOnHover = true,
}) {
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVelocity = useVelocity(scrollY);
  const smoothVelocity = useSpring(scrollVelocity, {
    damping: 50,
    stiffness: 350,
  });
  const velocityFactor = useTransform(smoothVelocity, [0, 1000], [0, 4], {
    clamp: false,
  });

  const isHoveredRef = useRef(false);
  const directionFactor = useRef(1);

  const wrapPct = (min, max, v) => {
    const rangeSize = max - min;
    return ((((v - min) % rangeSize) + rangeSize) % rangeSize) + min;
  };

  const x = useTransform(baseX, (v) => `${wrapPct(-50, 0, v)}%`);

  useAnimationFrame((_t, delta) => {
    if (pauseOnHover && isHoveredRef.current) return;

    const clampedDelta = Math.min(delta, 64);
    const vf = velocityFactor.get();
    if (vf < 0) {
      directionFactor.current = -1;
    } else if (vf > 0) {
      directionFactor.current = 1;
    }

    const signedSpeed = directionFactor.current * baseVelocity * (clampedDelta / 1000);
    const boost = signedSpeed * Math.min(Math.abs(vf), 4.5);
    baseX.set(baseX.get() + signedSpeed + boost);
  });

  return (
    <div
      className={`velocity-marquee-viewport ${className}`}
      onMouseEnter={() => { isHoveredRef.current = true; }}
      onMouseLeave={() => { isHoveredRef.current = false; }}
    >
      <motion.div className="velocity-marquee-track" style={{ x }}>
        <div className="marquee-group">{children}</div>
        <div className="marquee-group" aria-hidden="true">{children}</div>
        <div className="marquee-group" aria-hidden="true">{children}</div>
        <div className="marquee-group" aria-hidden="true">{children}</div>
      </motion.div>
    </div>
  );
}

/**
 * CountUpNumber — smoothly animates numeric KPI values when scrolled into view
 */
export function CountUpNumber({
  target,
  suffix = '',
  prefix = '',
  duration = 1200,
  className = '',
}) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!isInView) return;
    let startTime = null;
    let rafId = null;

    const tick = (now) => {
      if (!startTime) startTime = now;
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [isInView, target, duration]);

  return (
    <span ref={ref} className={`animated-number ${className}`}>
      {prefix}
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

/**
 * InnerPageHeroMotion — gives every inner page hero banner live scroll parallax on its blurred image
 */
export function InnerPageHeroMotion({ className = '', children }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '22%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.05, 1.18]);
  const contentY = useTransform(scrollYProgress, [0, 1], [0, 42]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.25]);

  return (
    <section ref={ref} className={`page-hero-banner ${className}`}>
      <motion.div
        className="page-hero-bg-blur"
        aria-hidden="true"
        style={{ y: bgY, scale: bgScale, willChange: 'transform' }}
      />
      <div className="page-hero-overlay" aria-hidden="true" />
      <motion.div
        className="container"
        style={{ y: contentY, opacity: contentOpacity, position: 'relative', zIndex: 3 }}
      >
        {children}
      </motion.div>
    </section>
  );
}
