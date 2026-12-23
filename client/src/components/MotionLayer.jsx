import React, { useEffect } from 'react';
import { ScrollProgressBar } from './motion/MotionPrimitives';
import useParallax from '../hooks/useParallax';

/**
 * MotionLayer — global live motion & interaction engine:
 *   1. Framer Motion GPU scroll progress bar
 *   2. Leak-free delegated magnetic hover & spotlight sheen tracking
 *   3. Smart IntersectionObserver for .reveal* fallback classes (never stalls)
 *   4. Global [data-parallax] scroll support via useParallax
 */
export default function MotionLayer() {
  useParallax();

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const isFinePointer =
      typeof window !== 'undefined' &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches;

    /* ------------ 1. Spotlight sheen & magnetic hover ------------ */
    let activeMagnetic = null;

    const onPointerMove = (e) => {
      if (!isFinePointer) return;

      const spot = e.target?.closest?.('.spotlight-card');
      if (spot) {
        const rect = spot.getBoundingClientRect();
        spot.style.setProperty('--mx', `${e.clientX - rect.left}px`);
        spot.style.setProperty('--my', `${e.clientY - rect.top}px`);
      }

      const mag = e.target?.closest?.('.btn-magnetic');
      if (mag) {
        const rect = mag.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = Math.max(-10, Math.min(10, (e.clientX - cx) * 0.18));
        const dy = Math.max(-8, Math.min(8, (e.clientY - cy) * 0.18));
        mag.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      }
    };

    const onPointerOver = (e) => {
      if (!isFinePointer) return;
      const mag = e.target?.closest?.('.btn-magnetic');
      if (mag && mag !== activeMagnetic) {
        if (activeMagnetic) activeMagnetic.style.transform = '';
        activeMagnetic = mag;
      }
    };

    const onPointerOut = (e) => {
      if (!isFinePointer) return;
      const related = e.relatedTarget;
      const mag = e.target?.closest?.('.btn-magnetic');
      if (mag && !related?.closest?.('.btn-magnetic')) {
        mag.style.transform = '';
        if (activeMagnetic === mag) activeMagnetic = null;
      }
    };

    if (isFinePointer) {
      document.addEventListener('pointermove', onPointerMove, { passive: true });
      document.addEventListener('pointerover', onPointerOver, { passive: true });
      document.addEventListener('pointerout', onPointerOut, { passive: true });
    }

    /* ------------ 2. Smart Scroll-Reveal Observer ------------ */
    const selector = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade';
    const observed = new WeakSet();

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );

    const observeUnseen = () => {
      document.querySelectorAll(selector).forEach((el) => {
        if (observed.has(el) || el.classList.contains('is-visible')) return;
        observed.add(el);
        observer.observe(el);
      });
    };

    observeUnseen();

    const mutObs = new MutationObserver(() => observeUnseen());
    mutObs.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (isFinePointer) {
        document.removeEventListener('pointermove', onPointerMove);
        document.removeEventListener('pointerover', onPointerOver);
        document.removeEventListener('pointerout', onPointerOut);
      }
      observer.disconnect();
      mutObs.disconnect();
    };
  }, []);

  return <ScrollProgressBar />;
}
