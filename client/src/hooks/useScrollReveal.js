import { useEffect, useRef } from 'react';

/**
 * useScrollReveal — attaches an IntersectionObserver to all matching elements
 * inside `containerRef` (or document if null).  When an element enters the
 * viewport it receives the class `is-visible`, triggering CSS transition
 * animations defined in motion.css.
 *
 * Usage:
 *   const ref = useScrollReveal();
 *   return <section ref={ref}>…</section>
 *
 * Or to target the whole document:
 *   useScrollReveal(null, '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade');
 */
export default function useScrollReveal(
  containerRef = null,
  selector = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade',
  options = { threshold: 0.12, rootMargin: '0px 0px -50px 0px' }
) {
  const observerRef = useRef(null);

  useEffect(() => {
    const root = containerRef?.current ?? document;

    const callback = (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          // Once visible, no need to observe further
          observerRef.current?.unobserve(entry.target);
        }
      });
    };

    observerRef.current = new IntersectionObserver(callback, options);

    const elements = root.querySelectorAll(selector);
    elements.forEach((el) => observerRef.current.observe(el));

    return () => {
      observerRef.current?.disconnect();
    };
  }, [selector, options.threshold, options.rootMargin]);

  return containerRef;
}
