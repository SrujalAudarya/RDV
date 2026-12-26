import React, { useState } from 'react';
import { useSiteContent } from '../context/SiteContentContext';
import rdvEmblem from '../assets/rdv-emblem-clean.png';

const FOOTER_DIVISIONS = [
  { id: 'bagasse', label: 'Bagasse & Wood' },
  { id: 'paper', label: 'Paper Cups & Boxes' },
  { id: 'bakery', label: 'Bakery & Pizza Boxes' },
  { id: 'containers', label: 'Containers & Lids' },
  { id: 'terracotta', label: 'Clay Kulhads' },
  { id: 'housekeeping', label: 'Housekeeping' },
  { id: 'bottles', label: 'Bottles' },
];

export default function Footer({ onNavigatePage, onSelectCategory, onOpenSampleKit }) {
  const { siteConfig, products } = useSiteContent();
  const c = siteConfig?.contact || {};
  const phone1 = c.phonePrimary || '+91 8378965139';
  const phone2 = c.phoneSecondary || '+91 9860544366';
  const waDigits = String(c.whatsappNumber || '919665668952').replace(/\D/g, '') || '919665668952';
  const email = c.email || 'renukadesignersvilla@gmail.com';
  const gstin = c.gstin || '27AVPPT8792E1ZN';
  const address = [c.addressLine1, c.addressLine2].filter(Boolean).join(', ') || '23/A, Dev Nagar, Khamla Road, opp. lane of Sanjay Traders, Nagpur – 440015';
  const hours = c.workingHours || 'Mon–Sat: 10 AM – 8 PM';
  const storeUrl = c.storeUrl || 'https://vyaparapp.in/store/smitadisposableandplastics';
  const instagramUrl = c.instagramUrl || 'https://www.instagram.com/renukadesignersvilla';
  const youtubeUrl = c.youtubeUrl || 'https://www.youtube.com/@renukadesignersvilla';
  const indiamartUrl = c.indiamartUrl || 'https://www.indiamart.com/renuka-designers-villa/';

  const [emailInput, setEmailInput] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const goDivision = (e, catId) => {
    e.preventDefault();
    onSelectCategory?.(catId);
    onNavigatePage?.('products');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goPage = (e, pageId) => {
    e.preventDefault();
    onNavigatePage?.(pageId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setSubscribed(true);
    setEmailInput('');
    setTimeout(() => setSubscribed(false), 4500);
  };

  return (
    <footer className="ft-root">
      <div className="container">
        {/* Crisp 4-Column Compact Footer Grid */}
        <div className="ft-grid">
          {/* Col 1: Brand */}
          <div className="ft-brand-col">
            <div className="ft-brand-row">
              <img src={rdvEmblem} alt="RDV" className="ft-logo" />
              <div>
                <strong>Renuka Designers Villa</strong>
                <span>{products.length} Live Store SKUs</span>
              </div>
            </div>
            <p className="ft-brand-text">
              Central India&apos;s trusted supplier for compostable tableware, food packaging &amp; custom-branded OEM suites.
            </p>
            <div className="ft-contact-mini">
              <a href={`tel:${phone1.replace(/\s+/g, '')}`}>{phone1}</a>
              <span>&bull;</span>
              <a href={`tel:${phone2.replace(/\s+/g, '')}`}>{phone2}</a>
            </div>
            <p className="ft-addr">📍 {address}</p>
          </div>

          {/* Col 2: Divisions */}
          <div>
            <h4>Shop Divisions</h4>
            <ul>
              {FOOTER_DIVISIONS.map((d) => (
                <li key={d.id}>
                  <a href="#products" onClick={(e) => goDivision(e, d.id)}>
                    {d.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 3: Pages */}
          <div>
            <h4>Explore</h4>
            <ul>
              <li><a href="#home" onClick={(e) => goPage(e, 'home')}>Home</a></li>
              <li><a href="#products" onClick={(e) => goPage(e, 'products')}>Products</a></li>
              <li><a href="#custom-solutions" onClick={(e) => goPage(e, 'custom-solutions')}>Custom OEM</a></li>
              <li><a href="#sustainability" onClick={(e) => goPage(e, 'sustainability')}>Sustainability</a></li>
              <li><a href="#about" onClick={(e) => goPage(e, 'about')}>About Us</a></li>
              <li><a href="#contact" onClick={(e) => goPage(e, 'contact')}>Contact</a></li>
              <li>
                <a href={storeUrl} target="_blank" rel="noopener noreferrer" className="ft-link-accent">
                  Online Store ↗
                </a>
              </li>
            </ul>
          </div>

          {/* Col 4: Price Alerts & Social */}
          <div>
            <h4>Price List Updates</h4>
            <p className="ft-news-sub">Weekly wholesale rates &amp; festive offers straight to your inbox.</p>

            {subscribed ? (
              <div className="ft-sub-ok">✓ You&apos;re subscribed!</div>
            ) : (
              <form className="ft-sub-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  aria-label="Email for wholesale price updates"
                />
                <button type="submit">Join</button>
              </form>
            )}

            <div className="ft-mini-links">
              <a href={`mailto:${email}`}>{email}</a>
              <div className="ft-social-row">
                <a href={`https://wa.me/${waDigits}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
                <a href={instagramUrl} target="_blank" rel="noopener noreferrer">Instagram</a>
                <a href={youtubeUrl} target="_blank" rel="noopener noreferrer">YouTube</a>
                <a href={indiamartUrl} target="_blank" rel="noopener noreferrer">IndiaMART</a>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Bottom Legal Bar */}
        <div className="ft-bottom">
          <div className="ft-legal">
            <span>&copy; {new Date().getFullYear()} Renuka Designers Villa</span>
            <span className="ft-dot">&bull;</span>
            <span>GSTIN: <strong>{gstin}</strong></span>
            <span className="ft-dot">&bull;</span>
            <span>CPCB Plastic-Ban Compliant</span>
          </div>

          <button
            type="button"
            className="ft-top-btn"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            aria-label="Back to top"
          >
            ↑ Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
