import React, { useEffect, useRef } from 'react';

/**
 * AmbientCanvas — lightweight 60fps HTML5 canvas layer rendering warm glowing
 * eco-fiber motes and delicate connecting threads over hero stages.
 */
export default function AmbientCanvas({ className = '', density = 30 }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return undefined;

    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = null;
    let width = 0;
    let height = 0;

    const palette = [
      '251, 169, 25', // amber gold
      '240, 101, 84', // coral primary
      '250, 247, 242', // warm bagasse cream
    ];

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const motes = Array.from({ length: density }, (_, idx) => ({
      x: Math.random() * (width || 1200),
      y: Math.random() * (height || 700),
      vx: (Math.random() - 0.5) * 0.28,
      vy: -0.12 - Math.random() * 0.24,
      r: 1.2 + Math.random() * 2.4,
      alpha: 0.16 + Math.random() * 0.32,
      phase: Math.random() * Math.PI * 2,
      color: palette[idx % palette.length],
    }));

    const pointer = { x: -9999, y: -9999, active: false };
    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => { pointer.active = false; };

    const parent = canvas.parentElement;
    parent?.addEventListener('pointermove', onMove, { passive: true });
    parent?.addEventListener('pointerleave', onLeave, { passive: true });
    window.addEventListener('resize', resize, { passive: true });

    let t = 0;
    const render = () => {
      t += 0.014;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < motes.length; i += 1) {
        const a = motes[i];
        for (let j = i + 1; j < motes.length; j += 1) {
          const b = motes[j];
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < 115) {
            ctx.strokeStyle = `rgba(251, 169, 25, ${((1 - dist / 115) * 0.11).toFixed(3)})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < motes.length; i += 1) {
        const m = motes[i];
        m.x += m.vx + Math.sin(t + m.phase) * 0.14;
        m.y += m.vy;

        if (pointer.active) {
          const pdx = m.x - pointer.x;
          const pdy = m.y - pointer.y;
          const pdist = Math.hypot(pdx, pdy);
          if (pdist > 0 && pdist < 130) {
            const force = (1 - pdist / 130) * 0.55;
            m.x += (pdx / pdist) * force;
            m.y += (pdy / pdist) * force;
          }
        }

        if (m.y < -12) { m.y = height + 12; m.x = Math.random() * width; }
        if (m.x < -12) m.x = width + 12;
        if (m.x > width + 12) m.x = -12;

        const a = m.alpha * (0.72 + Math.sin(t * 1.6 + m.phase) * 0.28);
        const grad = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r * 4.2);
        grad.addColorStop(0, `rgba(${m.color}, ${(a * 0.85).toFixed(3)})`);
        grad.addColorStop(1, `rgba(${m.color}, 0)`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r * 4.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${m.color}, ${Math.min(0.95, a * 1.5).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      parent?.removeEventListener('pointermove', onMove);
      parent?.removeEventListener('pointerleave', onLeave);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      className={`ambient-hero-canvas ${className}`}
      aria-hidden="true"
    />
  );
}

