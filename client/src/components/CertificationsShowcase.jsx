import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ScrollReveal } from './motion/MotionPrimitives';

const CERTIFICATES = [
  {
    id: 'cpcb',
    eyebrow: 'Compliance Summary',
    title: 'CPCB PWM Rules 2022',
    authority: 'Central Pollution Control Board Standard',
    scope: 'Supplied eco tableware meets India single-use plastic compliance norms for hotels, banquets & caterers.',
    sealTop: 'CPCB',
    sealSub: '2022',
    emerald: true,
    refNote: 'Doc on Invoice',
  },
  {
    id: 'cipet',
    eyebrow: 'Laboratory Summary',
    title: 'CIPET Biodegradable Tested',
    authority: 'Central Institute of Petrochemicals Eng. & Tech.',
    scope: 'Validated for natural soil disintegration in 90–180 days with zero microplastic residue.',
    sealTop: 'CIPET',
    sealSub: '90D',
    emerald: false,
    refNote: 'Lab Copy Ready',
  },
  {
    id: 'fda',
    eyebrow: 'Food Safety Summary',
    title: 'US FDA 21 CFR Standard',
    authority: 'Food & Drug Administration Contact Norms',
    scope: 'Safe for direct aqueous, acidic, and hot fatty Indian food contact up to 140°C.',
    sealTop: 'FDA',
    sealSub: 'SAFE',
    emerald: false,
    refNote: 'Food Grade',
  },
  {
    id: 'iso',
    eyebrow: 'Quality Assurance',
    title: 'ISO 9001:2015 Standard',
    authority: 'Quality & Hygiene Management Practices',
    scope: 'Manufactured under sanitized high-temperature compression molding for institutional dining.',
    sealTop: 'ISO',
    sealSub: '9001',
    emerald: true,
    refNote: 'QA Verified',
  },
  {
    id: 'pfas',
    eyebrow: 'Material Declaration',
    title: 'PFAS & Fluorine Free',
    authority: 'Natural Sugarcane Bagasse Declaration',
    scope: 'Free from fluorinated coatings, BPA, phthalates, and chlorine bleaches.',
    sealTop: 'PFAS',
    sealSub: 'FREE',
    emerald: true,
    refNote: '0 ppm Toxins',
  },
  {
    id: 'thermal',
    eyebrow: 'Performance Summary',
    title: 'Thermal Endurance (-20° to 140°C)',
    authority: 'Commercial Kitchen Stress Standard',
    scope: 'Rigid structure safe for deep freezers, boiling gravies, microwave & oven reheating.',
    sealTop: '140°C',
    sealSub: 'OVEN',
    emerald: false,
    refNote: 'No Warp / Leak',
  },
];

const EXTRA_SPECS = [
  { badge: '-20°C', title: 'Deep Freezer Safe', sub: 'Zero crack in cold storage' },
  { badge: '90 D', title: 'Soil Compostable', sub: 'Backyard organic return' },
  { badge: '0 ppm', title: 'PFAS & BPA Free', sub: 'Pure sugarcane agri-fiber' },
  { badge: '140°C', title: 'Oven & Microwave', sub: 'Zero warp or gravy leak' },
];

function TiltCertificateCard({ cert, onClick }) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 40 });

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - py) * 18,
      ry: (px - 0.5) * 20,
      gx: px * 100,
      gy: py * 100,
    });
  };

  const handleLeave = () => {
    setTilt({ rx: 0, ry: 0, gx: 50, gy: 40 });
  };

  return (
    <div className="cert-3d-slot">
      <button
        type="button"
        className="cert-frame-btn"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        onClick={onClick}
        aria-label={`Rotate and inspect ${cert.title} certificate`}
      >
        <div
          className="cert-3d-glare"
          style={{
            background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,248,224,0.45) 0%, transparent 56%)`,
          }}
          aria-hidden="true"
        />
        <div className="cert-paper">
          <div className="cert-gold-border">
            <span className="cert-corner tl" aria-hidden="true" />
            <span className="cert-corner tr" aria-hidden="true" />
            <span className="cert-corner bl" aria-hidden="true" />
            <span className="cert-corner br" aria-hidden="true" />

            <div>
              <div className="cert-doc-eyebrow">{cert.eyebrow}</div>
              <div className="cert-doc-title">{cert.title}</div>
              <div className="cert-doc-rule" />
              <div className="cert-doc-body">{cert.authority}</div>
              <div className="cert-doc-recipient">Renuka Designers Villa</div>
            </div>

            <div className="cert-doc-footer">
              <div className="cert-sig-block">
                <div className="cert-sig-line" />
                <span>{cert.refNote}</span>
              </div>
              <div className={`cert-wax-seal ${cert.emerald ? 'is-emerald' : ''}`}>
                <span>{cert.sealTop}</span>
                <span>{cert.sealSub}</span>
              </div>
            </div>
          </div>
        </div>

        <span className="cert-hover-inspect">↻ Open 3D Rotate</span>
      </button>
    </div>
  );
}

export default function CertificationsShowcase({ onOpenSampleKit }) {
  const [selectedCert, setSelectedCert] = useState(null);
  const [isPaused, setIsPaused] = useState(false);
  const scrollRef = useRef(null);
  const dragRef = useRef({ active: false, startX: 0, scrollLeft: 0 });

  // 3D modal rotation state
  const [rotY, setRotY] = useState(0);
  const [rotX, setRotX] = useState(0);
  const [autoSpin, setAutoSpin] = useState(true);
  const [modalDrag, setModalDrag] = useState(false);
  const modalDragRef = useRef({ x: 0, y: 0, ry: 0, rx: 0 });

  // Auto-slide horizontal rail with hover pause
  useEffect(() => {
    if (isPaused || selectedCert) return;
    const id = setInterval(() => {
      const el = scrollRef.current;
      if (!el) return;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 14) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: 354, behavior: 'smooth' });
      }
    }, 3900);
    return () => clearInterval(id);
  }, [isPaused, selectedCert]);

  // Reset modal rotation on open
  useEffect(() => {
    if (selectedCert) {
      setRotY(-10);
      setRotX(5);
      setAutoSpin(true);
    }
  }, [selectedCert]);

  // Gentle auto-orbit in 3D modal
  useEffect(() => {
    if (!selectedCert || !autoSpin || modalDrag) return;
    let raf;
    const start = performance.now();
    const tick = (now) => {
      const t = (now - start) / 1000;
      setRotY(Math.sin(t * 0.75) * 24);
      setRotX(Math.cos(t * 0.55) * 7);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [selectedCert, autoSpin, modalDrag]);

  useEffect(() => {
    if (!selectedCert) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedCert(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedCert]);

  const onRailMouseDown = (e) => {
    const el = scrollRef.current;
    if (!el) return;
    dragRef.current = { active: true, startX: e.pageX - el.offsetLeft, scrollLeft: el.scrollLeft };
  };
  const onRailMouseMove = (e) => {
    if (!dragRef.current.active || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    scrollRef.current.scrollLeft = dragRef.current.scrollLeft - (x - dragRef.current.startX) * 1.3;
  };
  const onRailMouseUp = () => {
    dragRef.current.active = false;
  };

  const onModalDown = (e) => {
    e.preventDefault();
    setAutoSpin(false);
    setModalDrag(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
    modalDragRef.current = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX };
  };
  const onModalMove = (e) => {
    if (!modalDrag) return;
    const dx = e.clientX - modalDragRef.current.x;
    const dy = e.clientY - modalDragRef.current.y;
    setRotY(modalDragRef.current.ry + dx * 0.55);
    setRotX(Math.max(-35, Math.min(35, modalDragRef.current.rx - dy * 0.35)));
  };
  const onModalUp = () => setModalDrag(false);

  return (
    <section className="cert-wall-section section-flow" id="certifications">
      <div className="container">
        <ScrollReveal variant="up" className="section-header text-center">
          <div className="trust-status-eyebrow">
            <span className="trust-live-pulse" aria-hidden="true" />
            <span>3D Interactive Compliance Gallery</span>
          </div>
          <h2 className="section-title">Certificates &amp; Compliance Standards</h2>
        </ScrollReveal>

        {/* Single-Line Horizontal 3D Certificate Row (Like Feedback!) */}
        <div
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            setIsPaused(false);
            onRailMouseUp();
          }}
        >
          <div
            ref={scrollRef}
            className="cert-rail-scroll"
            onMouseDown={onRailMouseDown}
            onMouseMove={onRailMouseMove}
            onMouseUp={onRailMouseUp}
            onWheel={(e) => {
              if (scrollRef.current && e.deltaY !== 0) scrollRef.current.scrollLeft += e.deltaY;
            }}
          >
            {CERTIFICATES.map((cert) => (
              <TiltCertificateCard
                key={cert.id}
                cert={cert}
                onClick={() => setSelectedCert(cert)}
              />
            ))}
          </div>
        </div>

        {/* Extra Spec & Safety Tiles Below the Row */}
        <div className="cert-extra-strip">
          {EXTRA_SPECS.map((item) => (
            <div key={item.title} className="cert-extra-tile hover-lift">
              <div className="cert-extra-badge">{item.badge}</div>
              <div>
                <strong>{item.title}</strong>
                <span>{item.sub}</span>
              </div>
            </div>
          ))}
        </div>

        <p className="cert-wall-disclaimer">
          Visual compliance summaries shown above. Official signed supplier lab reports &amp; declarations are provided with wholesale orders or on request.
        </p>

        {/* Bottom Dark Forest Action Bar */}
        <div className="trust-action-bar">
          <div>
            <h3>Need Official Certificate PDFs for Your Audit?</h3>
            <p>GSTIN: <strong>27AVPPT8792E1ZN</strong> &bull; Lab copies &amp; CPCB declarations supplied on request.</p>
          </div>
          <div className="trust-action-btns">
            {onOpenSampleKit && (
              <button type="button" className="trust-btn-coral" onClick={onOpenSampleKit}>
                Request Official Cert Pack
              </button>
            )}
            <a href="tel:8378965139" className="trust-btn-outline">
              Call Compliance Desk
            </a>
          </div>
        </div>
      </div>

      {/* Interactive 360° 3D Rotating Front & Back Certificate Modal */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            className="custom-lightbox-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCert(null)}
            role="dialog"
            aria-modal="true"
            aria-label={selectedCert.title}
          >
            <div className="cert-modal-3d-wrap" onClick={(e) => e.stopPropagation()}>
              <div
                className="cert-modal-3d-scene"
                onPointerDown={onModalDown}
                onPointerMove={onModalMove}
                onPointerUp={onModalUp}
                onPointerCancel={onModalUp}
              >
                <div
                  className="cert-modal-3d-object"
                  style={{ transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)` }}
                >
                  {/* Front Ornate Parchment Certificate */}
                  <div className="cert-modal-3d-face">
                    <div className="cert-modal-paper" style={{ height: '100%' }}>
                      <div className="cert-modal-inner" style={{ height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                        <span className="cert-corner tl" aria-hidden="true" />
                        <span className="cert-corner tr" aria-hidden="true" />
                        <span className="cert-corner bl" aria-hidden="true" />
                        <span className="cert-corner br" aria-hidden="true" />

                        <div>
                          <div className="cert-doc-eyebrow">{selectedCert.eyebrow}</div>
                          <div className="cert-doc-title">{selectedCert.title}</div>
                          <div className="cert-doc-rule" style={{ width: 96, margin: '10px auto 12px' }} />
                          <p className="cert-doc-body" style={{ fontWeight: 700, color: '#153622', marginBottom: 6 }}>
                            {selectedCert.authority}
                          </p>
                          <p className="cert-doc-body">{selectedCert.scope}</p>
                          <div className="cert-doc-recipient">
                            Renuka Designers Villa &bull; GSTIN: 27AVPPT8792E1ZN
                          </div>
                        </div>

                        <div className="cert-doc-footer" style={{ padding: '0 10px' }}>
                          <div className="cert-sig-block" style={{ fontSize: '0.68rem' }}>
                            <div className="cert-sig-line" style={{ width: 110 }} />
                            <span>Official copy on request ({selectedCert.refNote})</span>
                          </div>
                          <div className={`cert-wax-seal ${selectedCert.emerald ? 'is-emerald' : ''}`}>
                            <span>{selectedCert.sealTop}</span>
                            <span>{selectedCert.sealSub}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Embossed Emerald & Gold Back Cover */}
                  <div className="cert-modal-3d-face is-back">
                    <div className="cert-back-cover">
                      <div className="cert-back-emblem">RDV</div>
                      <h4>Renuka Designers Villa</h4>
                      <p>
                        Visual summary of supplier compliance documentation supplied with wholesale eco-tableware shipments across Central India.
                      </p>
                      <div className="cert-back-meta">GSTIN: 27AVPPT8792E1ZN</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="cert-modal-actions">
                <button
                  type="button"
                  className="trust-btn-outline"
                  onClick={() => {
                    setAutoSpin(false);
                    setRotY((y) => (Math.abs(y % 360) > 90 ? 0 : 180));
                    setRotX(0);
                  }}
                >
                  ↻ Flip Front / Back
                </button>
                <button
                  type="button"
                  className="trust-btn-outline"
                  onClick={() => setAutoSpin((s) => !s)}
                >
                  {autoSpin ? '⏸ Pause 3D' : '▶ Auto 3D'}
                </button>
                {onOpenSampleKit && (
                  <button
                    type="button"
                    className="trust-btn-coral"
                    onClick={() => {
                      setSelectedCert(null);
                      onOpenSampleKit();
                    }}
                  >
                    Request Official PDF
                  </button>
                )}
                <button
                  type="button"
                  className="trust-btn-outline"
                  onClick={() => setSelectedCert(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
