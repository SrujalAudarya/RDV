import { useEffect } from 'react';

/**
 * useParallax — adds a subtle parallax scroll offset to elements with
 * [data-parallax] attribute. The attribute value is the speed factor:
 *   data-parallax="0.3"  → slow/subtle
 *   data-parallax="0.6"  → moderate
 *
 * Also handles the hero background parallax via `.hero-parallax-bg` class.
 */
export default function useParallax() {
  useEffect(() => {
    const onScroll = () => {
      const scrollY = window.scrollY;

      // Generic data-parallax elements
      document.querySelectorAll('[data-parallax]').forEach((el) => {
        const speed = parseFloat(el.getAttribute('data-parallax')) || 0.3;
        el.style.transform = `translateY(${scrollY * speed}px)`;
      });

      // Hero background
      document.querySelectorAll('.hero-parallax-bg').forEach((el) => {
        el.style.transform = `translateY(${scrollY * 0.25}px)`;
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);
}
