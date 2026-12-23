import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Product3DFocusModal({
  product,
  render3DUrl = null,
  siblings = [],
  onSelectProduct,
  onClose,
  onOpenQuickView,
  onRequestQuote,
  primaryLabel = 'Order on Store ↗',
  secondaryLabel = 'Bulk RFQ',
  sizesLabel = 'Sizes & Options',
  studioPhoto = false,
}) {
  const [rotY, setRotY] = useState(-14);
  const [rotX, setRotX] = useState(8);
  const [zoom, setZoom] = useState(1);
  const [autoSpin, setAutoSpin] = useState(true);
  const [dragging, setDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, ry: -14, rx: 8 });

  useEffect(() => {
    if (product) {
      setRotY(-12);
      setRotX(6);
      setZoom(1);
      setAutoSpin(true);
    }
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  // Smooth gentle 3D turntable swing when autoSpin is active and not dragging
  useEffect(() => {
    if (!product || !autoSpin || dragging) return;
    let rafId;
    const start = performance.now();
    const tick = (now) => {
      const elapsed = (now - start) / 1000;
      setRotY(Math.sin(elapsed * 0.85) * 26);
      setRotX(6 + Math.cos(elapsed * 0.6) * 5);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [product, autoSpin, dragging]);

  if (!product) return null;

  const isDark3D = Boolean(render3DUrl);
  const isStudioPhoto = !isDark3D && (studioPhoto || Boolean(product.isStudioPhoto));
  const activeImg = render3DUrl || product.image;

  const handlePointerDown = (e) => {
    e.preventDefault();
    setAutoSpin(false);
    setDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragStartRef.current = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX };
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setRotY(Math.max(-55, Math.min(55, dragStartRef.current.ry + dx * 0.45)));
    setRotX(Math.max(-32, Math.min(32, dragStartRef.current.rx - dy * 0.35)));
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const handleWheel = (e) => {
    e.preventDefault();
    setZoom((z) => Math.max(0.85, Math.min(1.9, Number((z - e.deltaY * 0.0012).toFixed(2)))));
  };

  const shadowOffsetX = Math.sin((rotY * Math.PI) / 180) * -28;
  const shadowScale = 0.86 + zoom * 0.14;

  return (
    <AnimatePresence>
      <motion.div
        className="focus3d-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        role="dialog"
        aria-modal="true"
        aria-label={`3D Focus View: ${product.name}`}
      >
        <motion.div
          className="focus3d-shell"
          initial={{ opacity: 0, scale: 0.94, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          transition={{ duration: 0.26 }}
          onClick={(e) => e.stopPropagation()}
        >
          <div className="focus3d-topbar">
            <div className="focus3d-pill-row">
              <span className="focus3d-mode-pill">
                {isDark3D ? 'Studio 3D Focus' : 'Product Focus View'}
              </span>
              {isDark3D && <span className="focus3d-badge-nano">3D Render</span>}
              <span className="focus3d-hint-text">Drag to tilt &amp; rotate &bull; Scroll to zoom</span>
            </div>
            <button
              type="button"
              className="focus3d-close-btn"
              onClick={onClose}
              aria-label="Exit Focus Mode"
            >
              ✕
            </button>
          </div>

          <div className="focus3d-grid">
            {/* Seamless Floating Stage — NO White Box Around Product! */}
            <div
              className={`focus3d-stage ${isDark3D ? 'is-dark-3d' : isStudioPhoto ? 'is-studio-photo' : 'is-light-photo'} ${dragging ? 'is-dragging' : ''}`}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              onWheel={handleWheel}
            >
              <div className="focus3d-spotlight" aria-hidden="true" />

              <div className="focus3d-scene">
                <div
                  className="focus3d-object"
                  style={{
                    transform: `scale(${zoom}) rotateX(${rotX}deg) rotateY(${rotY}deg)`,
                  }}
                >
                  <div className="focus3d-face focus3d-front">
                    <img src={activeImg} alt={product.name} draggable={false} />
                  </div>
                </div>
              </div>

              <div
                className="focus3d-floor-shadow"
                style={{
                  transform: `translateX(${shadowOffsetX}px) scale(${shadowScale})`,
                }}
                aria-hidden="true"
              />

              <div className="focus3d-controls" onPointerDown={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  className={`focus3d-ctrl-btn ${autoSpin ? 'is-active' : ''}`}
                  onClick={() => setAutoSpin((s) => !s)}
                >
                  {autoSpin ? '⏸ Pause' : '↻ Orbit'}
                </button>
                <button
                  type="button"
                  className="focus3d-ctrl-btn"
                  onClick={() => {
                    setAutoSpin(false);
                    setRotY(0);
                    setRotX(0);
                    setZoom(1);
                  }}
                >
                  Reset
                </button>
                <label className="focus3d-zoom-wrap">
                  <span>Zoom</span>
                  <input
                    type="range"
                    min="0.85"
                    max="1.9"
                    step="0.05"
                    value={zoom}
                    onChange={(e) => setZoom(Number(e.target.value))}
                  />
                </label>
              </div>
            </div>

            <div className="focus3d-info">
              <div>
                <span className="focus3d-cat-tag">{product.badge}</span>
                <h2 className="focus3d-title">{product.name}</h2>
                <p className="focus3d-spec">{product.spec}</p>

                <div className="focus3d-price-box">
                  <span className="focus3d-price">{product.price}</span>
                  <span className="focus3d-unit">{product.unit}</span>
                </div>

                {siblings.length > 1 && (
                  <div className="focus3d-sizes">
                    <span className="focus3d-sizes-label">
                      {sizesLabel} ({siblings.length})
                    </span>
                    <div className="focus3d-sizes-row">
                      {siblings.map((v) => (
                        <button
                          key={v.id}
                          type="button"
                          className={`focus3d-size-pill ${v.id === product.id ? 'is-active' : ''}`}
                          onClick={() => onSelectProduct?.(v)}
                        >
                          {v.sizeLabel || v.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <ul className="focus3d-features">
                  {(product.features || []).map((f, idx) => (
                    <li key={idx}>✓ {f}</li>
                  ))}
                </ul>
              </div>

              <div className="focus3d-actions">
                <a
                  href={product.orderUrl || 'https://vyaparapp.in/store/smitadisposableandplastics'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus3d-btn-primary"
                >
                  {primaryLabel}
                </a>
                <button
                  type="button"
                  className="focus3d-btn-secondary"
                  onClick={() => {
                    onClose?.();
                    onRequestQuote?.(product.quoteLabel || product.name);
                  }}
                >
                  {secondaryLabel}
                </button>
                {onOpenQuickView && (
                  <button
                    type="button"
                    className="focus3d-btn-ghost"
                    onClick={() => {
                      const target = product;
                      onClose?.();
                      onOpenQuickView(target);
                    }}
                  >
                    Bulk Price Calculator &amp; Full Specs
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
