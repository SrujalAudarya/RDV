import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { ScrollReveal, MOTION_EASE } from '../components/motion/MotionPrimitives';
import Product3DFocusModal from '../components/Product3DFocusModal';
import { useSiteContent } from '../context/SiteContentContext';
import { clientSuiteToFocusProduct, VERIFIED_PRINT_BRANDS } from '../data/clientSuites';
import restaurantHero from '../assets/rdv-restaurant-hero.jpg';
import stackImg from '../assets/rdv-tableware-stack.jpg';
import smartPlateImg from '../assets/rdv-smart-compartment-plate.jpg';
import banquetImg from '../assets/visuals/sector-banquet.jpg';
import hotelImg from '../assets/visuals/sector-hotel.jpg';
import bakeryImg from '../assets/visuals/sector-bakery.jpg';
import hospitalImg from '../assets/visuals/sector-hospital.jpg';
import lifecycleImg from '../assets/visuals/bagasse-lifecycle.jpg';
import chukpataAwardImg from '../assets/visuals/chukpata-award.jpg';

export default function AboutPage({ onOpenSampleKit, onNavigateInquiry, onSelectProductForQuote }) {
  const { oemSuites } = useSiteContent();
  const [focusedSuite, setFocusedSuite] = useState(null);
  const focusSuites = useMemo(() => oemSuites.map(clientSuiteToFocusProduct), [oemSuites]);
  const heroStats = [
    { val: '500+', label: 'Active Partners' },
    { val: '119', label: 'Live Store SKUs' },
    { val: '10M+', label: 'Plastics Replaced' },
    { val: '24–48h', label: 'Nagpur Dispatch' },
  ];

  const mosaic = [
    { img: stackImg, label: 'Sugarcane Stacks' },
    { img: banquetImg, label: 'Banquet Scale' },
    { img: hotelImg, label: 'Hotel Amenities' },
    { img: bakeryImg, label: 'Custom Packaging' },
  ];

  const journey = [
    { step: '01', title: 'Eco Vision', desc: 'Started to replace thermocol & plastic in Indian dining.', img: lifecycleImg },
    { step: '02', title: 'Nagpur Hub', desc: 'Experience showroom in Dev Nagar, Khamla.', img: restaurantHero },
    { step: '03', title: '7 Divisions', desc: 'Bagasse, paper, kulhads, boxes, glass & hygiene.', img: smartPlateImg },
    { step: '04', title: '500+ Partners', desc: 'Powering hotels, hospitals & cloud kitchens.', img: hospitalImg },
  ];

  const handleSuiteQuote = (label) => {
    if (onSelectProductForQuote) {
      onSelectProductForQuote(label);
    } else if (onNavigateInquiry) {
      onNavigateInquiry();
    }
  };

  return (
    <div className="page-container">
      {/* Full-Bleed Pictorial Hero */}
      <section className="vp-hero">
        <img src={restaurantHero} alt="Renuka Designers Villa eco tableware" className="vp-hero-img" />
        <div className="vp-hero-scrim" aria-hidden="true" />
        <div className="container vp-hero-inner">
          <span className="vp-eyebrow">Renuka Designers Villa &bull; Nagpur</span>
          <h1 className="vp-hero-title">Central India&apos;s Eco-Tableware Hub</h1>

          <div className="vp-kpi-strip">
            {heroStats.map((s) => (
              <div key={s.label} className="vp-kpi-box">
                <strong>{s.val}</strong>
                <span>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Photo Mosaic + Visual Facts Split */}
      <section className="vp-section">
        <div className="container">
          <div className="vp-mosaic-split">
            <div className="vp-photo-mosaic">
              {mosaic.map((m, idx) => (
                <motion.div
                  key={m.label}
                  className="vp-mosaic-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: idx * 0.06, ease: MOTION_EASE }}
                >
                  <img src={m.img} alt={m.label} loading="lazy" />
                  <span className="vp-mosaic-chip">{m.label}</span>
                </motion.div>
              ))}
            </div>

            <div>
              <div className="section-flow-label">Who We Are</div>
              <h2 className="section-title" style={{ marginBottom: 10 }}>
                Built for Speed, Hygiene &amp; Zero Plastic
              </h2>
              <p style={{ color: '#5C554F', fontSize: '0.94rem', lineHeight: 1.55 }}>
                Factory-direct wholesale supply from <strong>Smita Disposable &amp; Plastics (RDV)</strong> with ready Central India inventory and CPCB-compliant documentation.
              </p>

              <div className="vp-stat-stack">
                <div className="vp-stat-tile">
                  <strong>0%</strong>
                  <span>Toxic Plastic / Styrofoam</span>
                </div>
                <div className="vp-stat-tile">
                  <strong>7</strong>
                  <span>Product Divisions Ready</span>
                </div>
                <div className="vp-stat-tile">
                  <strong>500</strong>
                  <span>Minimum Custom OEM MOQ</span>
                </div>
                <div className="vp-stat-tile">
                  <strong>100%</strong>
                  <span>GST Input Billing</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pictorial Brand Journey Timeline */}
      <section className="vp-section is-white">
        <div className="container">
          <ScrollReveal variant="up" className="section-header text-center">
            <div className="section-flow-label">Our Journey</div>
            <h2 className="section-title">From Idea to 500+ Kitchens</h2>
          </ScrollReveal>

          <div className="vp-timeline-grid">
            {journey.map((item, idx) => (
              <motion.article
                key={item.step}
                className="vp-timeline-card hover-lift"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08, ease: MOTION_EASE }}
              >
                <div className="vp-timeline-media">
                  <img src={item.img} alt={item.title} loading="lazy" />
                  <span className="vp-step-badge">{item.step}</span>
                </div>
                <div className="vp-timeline-body">
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* Real Client Packaging Strip */}
      <section className="vp-section">
        <div className="container">
          <ScrollReveal variant="up" className="section-header text-center">
            <div className="section-flow-label">Real Client Work</div>
            <h2 className="section-title">Brands We Package Every Day</h2>
          </ScrollReveal>

          <div className="vp-client-strip">
            {oemSuites.map((suite, idx) => (
              <button
                key={suite.id}
                type="button"
                className="vp-client-tile"
                onClick={() => setFocusedSuite(focusSuites[idx])}
                aria-label={`Open ${suite.name} in 3D Focus Mode`}
              >
                <div className="vp-client-media">
                  <img src={suite.image} alt={suite.name} loading="lazy" />
                  <span className="vp-client-focus-pill" aria-hidden="true">🔍 Focus</span>
                </div>
                <span className="vp-client-name">{suite.name}</span>
              </button>
            ))}
          </div>

          {/* 13 Official Brands Printed For (from rdvgroup.in) */}
          <div className="rdv-brands-pill-wall">
            <span className="rdv-brands-wall-label">Also printed &amp; supplied for:</span>
            <div className="rdv-brands-pills">
              {VERIFIED_PRINT_BRANDS.map((brand) => (
                <span key={brand} className="rdv-brand-pill">{brand}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Real Sales Recognition Award (CHUKPATA Q2 2026 Winner) */}
      <section className="vp-section is-white" style={{ paddingTop: 52, paddingBottom: 34 }}>
        <div className="container">
          <div className="rdv-award-card">
            <div className="rdv-award-photo">
              <img
                src={chukpataAwardImg}
                alt="Framed CHUKPATA Q2 2026 winner certificate awarded to Renuka Designers Villa"
                loading="lazy"
              />
            </div>
            <div className="rdv-award-copy">
              <span className="section-flow-label">Recognition</span>
              <h2 className="section-title" style={{ fontSize: '1.85rem', marginBottom: 10 }}>
                CHUKPATA Q2 2026 Winner
              </h2>
              <p>
                <strong>CHUK</strong>, the sugarcane bagasse tableware we stock, named <strong>Renuka Designers Villa</strong> a <strong>Q2 2026 winner</strong> in its CHUKPATA incentive scheme, in recognition of our sales performance.
              </p>
              <p className="rdv-award-disclaimer">
                This is a sales award, not a product certification. Official certificate copies for our CHUK and paper products are available on request.
              </p>
              <a
                href="https://wa.me/919665668952?text=Hi%2C%20please%20share%20the%20certificate%20copies%20for%20your%20CHUK%20and%20paper%20products."
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pill btn-pill-coral"
                style={{ alignSelf: 'flex-start', marginTop: 6 }}
              >
                Request Certificate Copies on WhatsApp ↗
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Showroom & Contact Action Strip */}
      <section className="vp-section is-white" style={{ paddingTop: 22, paddingBottom: 70 }}>
        <div className="container">
          <div className="vp-loc-bar">
            <div>
              <h3>Visit Our Nagpur Showroom &amp; Warehouse</h3>
              <p>
                📍 23/A, Dev Nagar, Khamla Road, opp. lane of Sanjay Traders, Nagpur – 440015 &bull; GSTIN: <strong>27AVPPT8792E1ZN</strong>
              </p>
            </div>
            <div className="trust-action-btns">
              {onOpenSampleKit && (
                <button type="button" className="trust-btn-coral" onClick={onOpenSampleKit}>
                  Request Sample Kit
                </button>
              )}
              {onNavigateInquiry ? (
                <button type="button" className="trust-btn-outline" onClick={onNavigateInquiry}>
                  Get Wholesale Quote →
                </button>
              ) : (
                <a href="tel:8378965139" className="trust-btn-outline">
                  Call +91 8378965139
                </a>
              )}
            </div>
          </div>
        </div>
      </section>
      <Product3DFocusModal
        product={focusedSuite}
        siblings={focusSuites}
        sizesLabel="Client Packaging Suites"
        primaryLabel="WhatsApp Setup ↗"
        secondaryLabel="Request Quote"
        onSelectProduct={setFocusedSuite}
        onClose={() => setFocusedSuite(null)}
        onRequestQuote={handleSuiteQuote}
      />
    </div>
  );
}
