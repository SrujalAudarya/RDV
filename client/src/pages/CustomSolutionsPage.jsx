import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MOTION_EASE } from '../components/motion/MotionPrimitives';
import Product3DFocusModal from '../components/Product3DFocusModal';
import { useSiteContent } from '../context/SiteContentContext';
import { clientSuiteToFocusProduct, VERIFIED_PRINT_BRANDS } from '../data/clientSuites';

import bakeryImg from '../assets/visuals/sector-bakery.jpg';
import banquetImg from '../assets/visuals/sector-banquet.jpg';
import hotelImg from '../assets/visuals/sector-hotel.jpg';
import hospitalImg from '../assets/visuals/sector-hospital.jpg';

const BRAND_PALETTES = [
  { id: 'emerald', name: 'Heritage Emerald', bg: '#153622', ink: '#FDE68A', cup: '#1F4D32', bag: '#D8C3A5', bagInk: '#153622' },
  { id: 'maroon', name: 'Royal Maroon', bg: '#6B1D1D', ink: '#FDE68A', cup: '#881337', bag: '#F6E7D1', bagInk: '#6B1D1D' },
  { id: 'noir', name: 'Matte Noir', bg: '#141417', ink: '#E5B869', cup: '#1F2024', bag: '#232327', bagInk: '#E5B869' },
  { id: 'teal', name: 'Chai Teal', bg: '#0D5C52', ink: '#FFFFFF', cup: '#0F766E', bag: '#DEC4A3', bagInk: '#0D5C52' },
  { id: 'cobalt', name: 'Patisserie Blue', bg: '#1E3A8A', ink: '#FFFFFF', cup: '#E8EFF8', bag: '#F4F7FB', bagInk: '#1E3A8A' },
];

const FINISH_OPTIONS = [
  { id: 'soy', label: 'Soy Ink Print', sub: 'Food-safe 4-color' },
  { id: 'foil', label: 'Matte Gold Foil', sub: 'Luxury sheen' },
  { id: 'emboss', label: 'Thermal Emboss', sub: 'Zero-ink relief' },
];

const OEM_STEPS = [
  { num: '01', title: 'Upload / Send Logo', note: 'WhatsApp or form — PDF, PNG, AI' },
  { num: '02', title: 'Free 3D Die-Line', note: 'Visual approval in 24 hours' },
  { num: '03', title: 'Factory Production', note: 'Food-safe inks & rigid board' },
  { num: '04', title: 'Nagpur Dispatch', note: 'Sealed cartons in 7–10 days' },
];

const SECTOR_CARDS = [
  {
    id: 'cloud-kitchen',
    name: 'Cloud Kitchens',
    img: bakeryImg,
    skus: ['123 MM Round Bowl', 'Kraft Feast Box', 'Spout Tea Pouch'],
  },
  {
    id: 'catering',
    name: 'Banquets & Catering',
    img: banquetImg,
    skus: ['Embossed 3CP Thali', 'Clay Chai Kulhad', 'Birch Cutlery Set'],
  },
  {
    id: 'hotels',
    name: 'Hotels & Resorts',
    img: hotelImg,
    skus: ['Eco Dental Kit', 'Wooden Hangers', 'Guest Slippers'],
  },
  {
    id: 'institutions',
    name: 'Hospitals & Corporate',
    img: hospitalImg,
    skus: ['10" Buffet Plate', 'M-Fold Napkins', 'Sealed Meal Tray'],
  },
];

export default function CustomSolutionsPage({ onSelectProductForQuote, onOpenSampleKit }) {
  const { oemSuites } = useSiteContent();
  const [heroIdx, setHeroIdx] = useState(0);
  const [focusedSuite, setFocusedSuite] = useState(null);

  // Live Brand Mockup Previewer State
  const [previewBrand, setPreviewBrand] = useState('YOUR BRAND');
  const [previewTagline, setPreviewTagline] = useState('Crafted For Freshness');
  const [paletteId, setPaletteId] = useState('emerald');
  const [finishId, setFinishId] = useState('soy');

  // Proposal Form State
  const [customFormState, setCustomFormState] = useState({
    businessName: '',
    contactPerson: '',
    phone: '',
    email: '',
    productType: 'printed-paper',
    monthlyVolume: '10000-50000',
    brandingDetails: '',
  });
  const [formSubmitted, setFormSubmitted] = useState(false);

  const safeHeroIdx = heroIdx % Math.max(1, oemSuites.length);
  const focusSuites = useMemo(() => oemSuites.map(clientSuiteToFocusProduct), [oemSuites]);
  const activeHeroSuite = oemSuites[safeHeroIdx] || oemSuites[0];
  const palette = BRAND_PALETTES.find((p) => p.id === paletteId) || BRAND_PALETTES[0];
  const finish = FINISH_OPTIONS.find((f) => f.id === finishId) || FINISH_OPTIONS[0];
  const displayBrand = previewBrand.trim() || 'YOUR BRAND';
  const displayTag = previewTagline.trim() || 'Eco Packaging';

  const jumpToFormWithNote = (note, brandName = '') => {
    setCustomFormState((prev) => ({
      ...prev,
      businessName: brandName || prev.businessName,
      brandingDetails: note,
    }));
    const el = document.getElementById('custom-configurator');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
    else if (onSelectProductForQuote) onSelectProductForQuote(note);
  };

  const handleApplyPreviewToForm = () => {
    jumpToFormWithNote(
      `Live Studio Mockup — Brand: "${displayBrand}", Tagline: "${displayTag}", Palette: ${palette.name}, Finish: ${finish.label}.`,
      previewBrand.trim()
    );
  };

  const handleSubmitCustomQuote = (e) => {
    e.preventDefault();
    if (!customFormState.phone || !customFormState.businessName) return;
    const msg = `*Custom OEM Studio Inquiry - RDV*%0A` +
      `Brand: ${encodeURIComponent(customFormState.businessName)}%0A` +
      `Contact: ${encodeURIComponent(customFormState.contactPerson)}%0A` +
      `Phone: ${encodeURIComponent(customFormState.phone)}%0A` +
      `Type: ${encodeURIComponent(customFormState.productType)}%0A` +
      `Volume: ${encodeURIComponent(customFormState.monthlyVolume)}%0A` +
      `Specs: ${encodeURIComponent(customFormState.brandingDetails)}`;
    window.open(`https://wa.me/919665668952?text=${msg}`, '_blank', 'noopener,noreferrer');
    setFormSubmitted(true);
  };

  return (
    <div className="page-container custom-solutions-page-view">
      {/* Split Magazine OEM Studio Hero with Full-Bleed Cover Background */}
      <section
        className="oem-studio-hero"
        style={{
          '--oem-aura': activeHeroSuite.theme.aura,
          '--oem-accent': activeHeroSuite.theme.accent,
        }}
      >
        <img
          src={bakeryImg}
          alt=""
          aria-hidden="true"
          className="oem-hero-bg-img"
        />
        <div className="oem-hero-bg-scrim" aria-hidden="true" />
        <div className="container oem-hero-grid" style={{ position: 'relative', zIndex: 2 }}>
          <div className="oem-hero-copy">
            <span className="oem-eyebrow">Bespoke OEM Packaging Studio</span>
            <h1 className="oem-hero-title">
              Packaging That Wears
              <span>Your Brand Name.</span>
            </h1>
            <p className="oem-hero-sub">
              Private-label bags, spill-proof spout pouches, double-wall cups &amp; embossed bagasse tableware engineered in Nagpur.
            </p>

            <div className="oem-proof-strip">
              <span><strong>500</strong> Starter MOQ</span>
              <span><strong>24h</strong> Free 3D Proof</span>
              <span><strong>7–10d</strong> Dispatch</span>
            </div>

            <div className="oem-hero-actions">
              <a href="#brand-lab" className="btn-pill btn-pill-coral">
                Try Live Brand Preview ↓
              </a>
              {onOpenSampleKit && (
                <button type="button" className="ps-btn-outline" onClick={onOpenSampleKit}>
                  Order Sample Box
                </button>
              )}
            </div>
          </div>

          {/* Interactive Arched Showcase Frame — Switches All 5 Real Client Brands */}
          <div className="oem-hero-stage">
            <button
              type="button"
              className="oem-arch-card"
              onClick={() => setFocusedSuite(focusSuites[safeHeroIdx])}
              aria-label={`Open ${activeHeroSuite.name} in 3D Focus Mode`}
            >
              <AnimatePresence mode="wait">
                <motion.img
                  key={activeHeroSuite.id}
                  src={activeHeroSuite.image}
                  alt={activeHeroSuite.name}
                  initial={{ opacity: 0.25, scale: 1.05 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0.25, scale: 0.97 }}
                  transition={{ duration: 0.35, ease: MOTION_EASE }}
                />
              </AnimatePresence>
              <span className="oem-arch-focus">↻ 3D Focus</span>
              <div className="oem-arch-caption">
                <div>
                  <strong>{activeHeroSuite.name}</strong>
                  <small>{activeHeroSuite.badge} &bull; {activeHeroSuite.moq}</small>
                </div>
                <span className="oem-arch-arrow">↗</span>
              </div>
            </button>

            <div className="oem-thumb-rail" role="tablist" aria-label="Switch featured client brand">
              {oemSuites.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  role="tab"
                  aria-selected={idx === safeHeroIdx}
                  className={`oem-thumb-btn ${idx === safeHeroIdx ? 'is-active' : ''}`}
                  onClick={() => setHeroIdx(idx)}
                  title={s.name}
                >
                  <img src={s.image} alt={s.name} />
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* UNIQUE INTERACTIVE WIDGET: Live Brand Packaging Mockup Lab */}
      <section className="oem-lab-section" id="brand-lab">
        <div className="container">
          <div className="oem-lab-shell">
            {/* Left: Live Generated Packaging Trio Preview */}
            <div
              className="oem-lab-canvas"
              style={{
                '--lab-bg': palette.bg,
                '--lab-ink': palette.ink,
                '--lab-cup': palette.cup,
                '--lab-bag': palette.bag,
                '--lab-bag-ink': palette.bagInk,
              }}
            >
              <span className="oem-lab-live-pill">● Live Preview &bull; {finish.label}</span>

              <div className="oem-mock-trio">
                {/* Carry Bag Mockup */}
                <div className={`oem-mock-bag ${finishId === 'foil' ? 'is-foil' : ''} ${finishId === 'emboss' ? 'is-emboss' : ''}`}>
                  <span className="oem-bag-handle" aria-hidden="true" />
                  <div className="oem-bag-print">
                    <span className="oem-mock-crest">✦</span>
                    <strong>{displayBrand}</strong>
                    <small>{displayTag}</small>
                  </div>
                </div>

                {/* Feast Box Mockup */}
                <div className={`oem-mock-box ${finishId === 'foil' ? 'is-foil' : ''}`}>
                  <span className="oem-box-band" />
                  <strong>{displayBrand}</strong>
                  <small>{displayTag}</small>
                  <span className="oem-box-seal">100% ECO</span>
                </div>

                {/* Insulated Cup Mockup */}
                <div className="oem-mock-cup">
                  <span className="oem-cup-lid" aria-hidden="true" />
                  <div className="oem-cup-body">
                    <strong>{displayBrand}</strong>
                    <small>HOT &bull; COLD</small>
                  </div>
                </div>
              </div>

              <div className="oem-lab-foot-note">
                Concept preview only — free print-ready 3D die-line provided within 24 hrs.
              </div>
            </div>

            {/* Right: Instant Customizer Controls */}
            <div className="oem-lab-controls">
              <span className="oem-eyebrow">Interactive Studio</span>
              <h2 className="oem-lab-title">Preview Your Brand Live</h2>

              <label className="oem-ctrl-field">
                <span>Brand Name</span>
                <input
                  type="text"
                  maxLength={22}
                  value={previewBrand}
                  onChange={(e) => setPreviewBrand(e.target.value)}
                  placeholder="Type your cafe or restaurant name"
                />
              </label>

              <label className="oem-ctrl-field">
                <span>Short Tagline</span>
                <input
                  type="text"
                  maxLength={28}
                  value={previewTagline}
                  onChange={(e) => setPreviewTagline(e.target.value)}
                  placeholder="e.g. Freshly Brewed Daily"
                />
              </label>

              <div className="oem-ctrl-block">
                <span className="oem-ctrl-label">Color Theme</span>
                <div className="oem-palette-row">
                  {BRAND_PALETTES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      className={`oem-swatch-btn ${paletteId === p.id ? 'is-active' : ''}`}
                      onClick={() => setPaletteId(p.id)}
                      title={p.name}
                      aria-label={p.name}
                    >
                      <i style={{ background: p.bg }} />
                      <em style={{ background: p.bag }} />
                    </button>
                  ))}
                </div>
              </div>

              <div className="oem-ctrl-block">
                <span className="oem-ctrl-label">Print Finish</span>
                <div className="oem-finish-row">
                  {FINISH_OPTIONS.map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      className={`oem-finish-btn ${finishId === f.id ? 'is-active' : ''}`}
                      onClick={() => setFinishId(f.id)}
                    >
                      <strong>{f.label}</strong>
                      <small>{f.sub}</small>
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="btn-pill btn-pill-coral oem-lab-cta"
                onClick={handleApplyPreviewToForm}
              >
                Request Quote With This Look →
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Horizontal 4-Step Process Rail (Distinct From Other Pages) */}
      <section className="oem-steps-section">
        <div className="container">
          <div className="oem-steps-rail">
            {OEM_STEPS.map((st, idx) => (
              <div key={st.num} className="oem-step-node">
                <div className="oem-step-head">
                  <span className="oem-step-num">{st.num}</span>
                  {idx < OEM_STEPS.length - 1 && <span className="oem-step-line" aria-hidden="true" />}
                </div>
                <h3>{st.title}</h3>
                <p>{st.note}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sector Lookbook Mosaic (4 Clean Photo Cards With Clickable SKU Chips) */}
      <section className="oem-sectors-section">
        <div className="container">
          <div className="oem-section-split-head">
            <div>
              <span className="oem-eyebrow">Built For Your Industry</span>
              <h2 className="oem-sec-title">Curated OEM Starter Kits</h2>
            </div>
            <p>Tap any item chip to pre-fill your custom quote below.</p>
          </div>

          <div className="oem-sector-mosaic">
            {SECTOR_CARDS.map((sec) => (
              <div key={sec.id} className="oem-sector-card">
                <img src={sec.img} alt={sec.name} loading="lazy" />
                <div className="oem-sector-scrim" aria-hidden="true" />
                <div className="oem-sector-overlay">
                  <h3>{sec.name}</h3>
                  <div className="oem-sector-tags">
                    {sec.skus.map((sku) => (
                      <button
                        key={sku}
                        type="button"
                        onClick={() => jumpToFormWithNote(`Sector Kit (${sec.name}): ${sku}`)}
                      >
                        {sku} ↗
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="rdv-brands-pill-wall" style={{ marginTop: 34 }}>
            <span className="rdv-brands-wall-label">Cafes, restaurants, bakeries &amp; cloud kitchens we print for:</span>
            <div className="rdv-brands-pills">
              {VERIFIED_PRINT_BRANDS.map((brand) => (
                <span key={brand} className="rdv-brand-pill">{brand}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Split Proposal Desk */}
      <section className="oem-desk-section" id="custom-configurator">
        <div className="container">
          <div className="oem-desk-grid">
            <aside className="oem-desk-summary">
              <span className="oem-eyebrow" style={{ color: '#FDE68A' }}>Direct Factory Desk</span>
              <h2>Get Your Free 3D Mockup in 24 Hours</h2>
              <p>
                Nagpur wholesale hub serving hotels, cloud kitchens &amp; retail chains across Central India.
              </p>

              <div className="oem-summary-box">
                <div><span>Active Mockup</span><strong>{displayBrand}</strong></div>
                <div><span>Palette</span><strong>{palette.name}</strong></div>
                <div><span>Print Finish</span><strong>{finish.label}</strong></div>
                <div><span>Starter MOQ</span><strong>500 Sets</strong></div>
              </div>

              <div className="oem-desk-contact">
                <span>📞 +91 8378965139</span>
                <span>🧾 GSTIN: 27AVPPT8792E1ZN</span>
              </div>
            </aside>

            <div className="oem-desk-form-wrap">
              {formSubmitted ? (
                <div className="configurator-success-state">
                  <div className="success-icon-disc">✅</div>
                  <h3>Custom OEM Brief Sent to WhatsApp!</h3>
                  <p>
                    Thank you, <strong>{customFormState.businessName}</strong>. Our Nagpur packaging team will reply to <strong>{customFormState.phone}</strong> with your 3D die-line &amp; pricing.
                  </p>
                  <div className="success-actions-row">
                    <button
                      type="button"
                      className="btn-pill btn-pill-coral"
                      onClick={() => setFormSubmitted(false)}
                    >
                      Configure Another Brand
                    </button>
                  </div>
                </div>
              ) : (
                <form className="configurator-form-grid" onSubmit={handleSubmitCustomQuote}>
                  <div className="form-group">
                    <label htmlFor="cfg-biz-name">Brand / Business Name *</label>
                    <input
                      id="cfg-biz-name"
                      type="text"
                      required
                      placeholder="e.g. Aroma Roasters"
                      value={customFormState.businessName}
                      onChange={(e) => setCustomFormState({ ...customFormState, businessName: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="cfg-person">Contact Name *</label>
                    <input
                      id="cfg-person"
                      type="text"
                      required
                      placeholder="Your name"
                      value={customFormState.contactPerson}
                      onChange={(e) => setCustomFormState({ ...customFormState, contactPerson: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="cfg-phone">WhatsApp / Phone *</label>
                    <input
                      id="cfg-phone"
                      type="tel"
                      required
                      placeholder="+91 98XXXXXXXX"
                      value={customFormState.phone}
                      onChange={(e) => setCustomFormState({ ...customFormState, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="cfg-email">Email</label>
                    <input
                      id="cfg-email"
                      type="email"
                      placeholder="orders@brand.com"
                      value={customFormState.email}
                      onChange={(e) => setCustomFormState({ ...customFormState, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="cfg-prod-type">Packaging Type</label>
                    <select
                      id="cfg-prod-type"
                      value={customFormState.productType}
                      onChange={(e) => setCustomFormState({ ...customFormState, productType: e.target.value })}
                    >
                      <option value="printed-paper">Printed Bags, Cups &amp; Boxes</option>
                      <option value="embossed-bagasse">Embossed Bagasse Plates</option>
                      <option value="spout-pouches">100°C Spout Tea Pouches</option>
                      <option value="tamper-containers">Meal Bowls &amp; Printed Lids</option>
                      <option value="hotel-amenities">Private Label Hotel Amenities</option>
                      <option value="full-turnkey">Full Turnkey Suite</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label htmlFor="cfg-volume">Monthly Volume</label>
                    <select
                      id="cfg-volume"
                      value={customFormState.monthlyVolume}
                      onChange={(e) => setCustomFormState({ ...customFormState, monthlyVolume: e.target.value })}
                    >
                      <option value="500-2000">500 – 2,000 sets</option>
                      <option value="2000-10000">2,000 – 10,000 sets</option>
                      <option value="10000-50000">10,000 – 50,000 sets</option>
                      <option value="50000+">50,000+ sets / mo</option>
                    </select>
                  </div>
                  <div className="form-group full-width">
                    <label htmlFor="cfg-details">Notes &amp; Specifications</label>
                    <textarea
                      id="cfg-details"
                      rows="3"
                      placeholder="Sizes, colors, delivery location, or logo notes..."
                      value={customFormState.brandingDetails}
                      onChange={(e) => setCustomFormState({ ...customFormState, brandingDetails: e.target.value })}
                    />
                  </div>
                  <div className="form-submit-row full-width">
                    <button type="submit" className="btn-pill btn-pill-coral btn-lg">
                      Send Brief &amp; Open WhatsApp →
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive 3D Focus Mode for Client Packaging Suites */}
      <Product3DFocusModal
        product={focusedSuite}
        siblings={focusSuites}
        sizesLabel="Client Packaging Suites"
        primaryLabel="WhatsApp Setup ↗"
        secondaryLabel="Request Quote"
        onSelectProduct={setFocusedSuite}
        onClose={() => setFocusedSuite(null)}
        onRequestQuote={(label) => jumpToFormWithNote(`Inspired by ${label}. Please share MOQ pricing & 3D mockup.`)}
      />
    </div>
  );
}
