import { useEffect } from 'react';

/**
 * useParallax — GPU-accelerated rAF-throttled parallax scroll handler for
 * elements with [data-parallax="<speed>"]. Respects prefers-reduced-motion.
 */
export default function useParallax() {
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    let ticking = false;

    const update = () => {
      const scrollY = window.scrollY;
      document.querySelectorAll('[data-parallax]').forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax')) || 0.25;
        el.style.transform = `translate3d(0, ${(scrollY * speed).toFixed(2)}px, 0)`;
      });
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    update();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
}
