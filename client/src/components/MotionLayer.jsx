import React, { useEffect, useRef, useCallback } from 'react';

/**
 * MotionLayer — mounts:
 *   1. Custom cursor dot + ring
 *   2. Scroll progress bar
 *   3. Scroll-reveal observer (globally)
 *   4. Magnetic hover effect on .btn-magnetic elements
 */
export default function MotionLayer() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const progressRef = useRef(null);
  const rafRef = useRef(null);
  const mousePos = useRef({ x: -200, y: -200 });
  const ringPos = useRef({ x: -200, y: -200 });

  /* ------------ Cursor tracking (smooth ring lag) ------------ */
  const animateCursor = useCallback(() => {
    const dx = mousePos.current.x - ringPos.current.x;
    const dy = mousePos.current.y - ringPos.current.y;
    ringPos.current.x += dx * 0.12;
    ringPos.current.y += dy * 0.12;

    if (dotRef.current) {
      dotRef.current.style.transform = `translate(${mousePos.current.x - 5}px, ${mousePos.current.y - 5}px)`;
    }
    if (ringRef.current) {
      ringRef.current.style.transform = `translate(${ringPos.current.x - 19}px, ${ringPos.current.y - 19}px)`;
    }

    rafRef.current = requestAnimationFrame(animateCursor);
  }, []);

  /* ------------ Scroll progress bar ------------ */
  const updateProgress = useCallback(() => {
    const scrollTop = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressRef.current) {
      progressRef.current.style.width = `${pct}%`;
    }
  }, []);

  /* ------------ Scroll reveal observer ------------ */
  const setupReveal = useCallback(() => {
    const selector = '.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-fade';
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.10, rootMargin: '0px 0px -40px 0px' }
    );

    // Observe current elements
    const observe = () => {
      document.querySelectorAll(selector).forEach((el) => observer.observe(el));
    };
    observe();

    // Re-observe when new pages mount (MutationObserver)
    const mutObs = new MutationObserver(() => observe());
    mutObs.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutObs.disconnect();
    };
  }, []);

  /* ------------ Magnetic buttons ------------ */
  const setupMagnetic = useCallback(() => {
    const onMouseMove = (e) => {
      const btn = e.currentTarget;
      const rect = btn.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = (e.clientX - cx) * 0.22;
      const dy = (e.clientY - cy) * 0.22;
      btn.style.transform = `translate(${dx}px, ${dy}px)`;
    };
    const onMouseLeave = (e) => {
      e.currentTarget.style.transform = '';
    };

    const attach = () => {
      document.querySelectorAll('.btn-magnetic').forEach((btn) => {
        btn.addEventListener('mousemove', onMouseMove);
        btn.addEventListener('mouseleave', onMouseLeave);
      });
    };
    attach();

    const mutObs = new MutationObserver(() => attach());
    mutObs.observe(document.body, { childList: true, subtree: true });
    return () => mutObs.disconnect();
  }, []);

  /* ------------ Hover state for cursor ring ------------ */
  const setupCursorHover = useCallback(() => {
    const onEnter = () => ringRef.current?.classList.add('is-hovering');
    const onLeave = () => ringRef.current?.classList.remove('is-hovering');

    const attach = () => {
      document
        .querySelectorAll('a, button, [role="button"], .hover-lift, .hover-tilt')
        .forEach((el) => {
          el.addEventListener('mouseenter', onEnter);
          el.addEventListener('mouseleave', onLeave);
        });
    };
    attach();

    const mutObs = new MutationObserver(() => attach());
    mutObs.observe(document.body, { childList: true, subtree: true });
    return () => mutObs.disconnect();
  }, []);

  useEffect(() => {
    /* Cursor */
    const onMouseMove = (e) => {
      mousePos.current = { x: e.clientX, y: e.clientY };
    };
    window.addEventListener('mousemove', onMouseMove);
    rafRef.current = requestAnimationFrame(animateCursor);

    /* Scroll */
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();

    /* Reveals */
    const cleanReveal = setupReveal();
    const cleanMagnetic = setupMagnetic();
    const cleanHover = setupCursorHover();

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('scroll', updateProgress);
      cancelAnimationFrame(rafRef.current);
      cleanReveal?.();
      cleanMagnetic?.();
      cleanHover?.();
    };
  }, [animateCursor, updateProgress, setupReveal, setupMagnetic, setupCursorHover]);

  return (
    <>
      {/* Scroll Progress Bar */}
      <div
        ref={progressRef}
        className="scroll-progress-bar"
        aria-hidden="true"
        style={{ width: '0%', position: 'fixed', top: 0, left: 0, height: '3px', zIndex: 99999 }}
      />

      {/* Custom Cursor */}
      <div ref={dotRef} className="cursor-dot" aria-hidden="true" />
      <div ref={ringRef} className="cursor-ring" aria-hidden="true" />
    </>
  );
}
