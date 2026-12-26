import React, { useState, useRef, useEffect } from 'react';
import { ScrollReveal, CountUpNumber } from './motion/MotionPrimitives';

import banquetImg from '../assets/visuals/sector-banquet.jpg';
import bowlsImg from '../assets/rdv-spillproof-bowls.jpg';
import hotelImg from '../assets/visuals/sector-hotel.jpg';
import plateImg from '../assets/rdv-smart-compartment-plate.jpg';
import bakeryImg from '../assets/visuals/sector-bakery.jpg';
import hospitalImg from '../assets/visuals/sector-hospital.jpg';
import restaurantImg from '../assets/rdv-restaurant-hero.jpg';
import lifecycleImg from '../assets/visuals/bagasse-lifecycle.jpg';

export default function TestimonialsSection() {
  const [activeTab, setActiveTab] = useState('all');
  const [isPaused, setIsPaused] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);
  const scrollContainerRef = useRef(null);

  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  const testimonials = [
    {
      id: 1,
      category: 'banquet',
      sectorLabel: 'Banquet Hall',
      photo: banquetImg,
      highlight: 'Zero Gravy Leak',
      quote: 'Even with boiling dal makhani & heavy rice, RDV 3CP plates stay rock-solid. Wedding guests love the look.',
      author: 'Chef Anant Deshmukh',
      initials: 'AD',
      role: 'Executive Chef',
      company: 'Grand Heritage Banquets, Nagpur',
      rating: '5.0',
      avFrom: '#881337',
      avTo: '#BE123C',
    },
    {
      id: 2,
      category: 'cloud-kitchen',
      sectorLabel: 'Cloud Kitchen',
      photo: bowlsImg,
      highlight: '450+ Daily Orders',
      quote: 'Snap-fit 123mm round bowls wiped out our delivery spill complaints overnight — and passed CPCB checks.',
      author: 'Pooja Agarwal',
      initials: 'PA',
      role: 'Founder & Ops Head',
      company: 'Bowl & Box Cloud Kitchens',
      rating: '5.0',
      avFrom: '#0F766E',
      avTo: '#059669',
    },
    {
      id: 3,
      category: 'hotel',
      sectorLabel: 'Hotel & Resort',
      photo: hotelImg,
      highlight: '24h Dispatch',
      quote: 'From eco dental & shaving kits to buffet thalis, having their Khamla warehouse saves us every season.',
      author: 'Vikramaditya Shinde',
      initials: 'VS',
      role: 'General Manager',
      company: 'Green Leaf Resort & Spa, Pench',
      rating: '5.0',
      avFrom: '#1B4D2E',
      avTo: '#2E7D32',
    },
    {
      id: 4,
      category: 'catering',
      sectorLabel: 'Wedding Caterer',
      photo: plateImg,
      highlight: '15% Bulk Saved',
      quote: 'Earthen chai kulhads and square 3CP thalis elevated our live counters while cutting cost by 15%.',
      author: 'Sanjay Kulkarni',
      initials: 'SK',
      role: 'Master Caterer',
      company: 'Shree Krishna Catering, Dharampeth',
      rating: '5.0',
      avFrom: '#B45309',
      avTo: '#D97706',
    },
    {
      id: 5,
      category: 'bakery',
      sectorLabel: 'Sweets & Bakery',
      photo: bakeryImg,
      highlight: 'FSSAI & PFAS Free',
      quote: 'Consistent board thickness, zero odor, and crisp custom-printed boxes our gifting clients adore.',
      author: 'Rajesh Agrawal',
      initials: 'RA',
      role: 'Managing Director',
      company: 'Agrawal Sweets & Mithaiwala',
      rating: '5.0',
      avFrom: '#78350F',
      avTo: '#A16207',
    },
    {
      id: 6,
      category: 'hospital',
      sectorLabel: 'Healthcare',
      photo: hospitalImg,
      highlight: '140°C Safe',
      quote: 'Zero plastic leaching during hot meal reheating — essential for our patient dietary trays.',
      author: 'Dr. Meenakshi S.',
      initials: 'MS',
      role: 'Director of Healthcare',
      company: 'Central India Hospital, Ramdaspeth',
      rating: '5.0',
      avFrom: '#1D4ED8',
      avTo: '#2563EB',
    },
    {
      id: 7,
      category: 'restro',
      sectorLabel: 'Restro-Bar',
      photo: restaurantImg,
      highlight: 'Zero Oil Soak',
      quote: 'Tandoori platters stay crisp on 5-compartment bagasse plates even after 45 minutes on the table.',
      author: 'Kunal Vardhan',
      initials: 'KV',
      role: 'Culinary Director',
      company: 'The Spice Route, Civil Lines',
      rating: '5.0',
      avFrom: '#C2410C',
      avTo: '#F06554',
    },
    {
      id: 8,
      category: 'association',
      sectorLabel: 'Association',
      photo: lifecycleImg,
      highlight: '100% CPCB Shield',
      quote: 'Genuine CPCB PWM-2022 documentation & CIPET reports included with every single wholesale invoice.',
      author: 'Nitin Gadre',
      initials: 'NG',
      role: 'President',
      company: 'Vidarbha Caterers Association',
      rating: '5.0',
      avFrom: '#334155',
      avTo: '#0F172A',
    },
  ];

  const filtered = activeTab === 'all'
    ? testimonials
    : testimonials.filter((t) => t.category === activeTab);

  const updateScrollButtons = () => {
    if (!scrollContainerRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollContainerRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    updateScrollButtons();
    el.addEventListener('scroll', updateScrollButtons, { passive: true });
    return () => el.removeEventListener('scroll', updateScrollButtons);
  }, [filtered]);

  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      if (!scrollContainerRef.current) return;
      const el = scrollContainerRef.current;
      const card = el.querySelector('.pic-testimonial-card');
      const step = card ? card.offsetWidth + 20 : 360;
      if (el.scrollLeft + el.clientWidth >= el.scrollWidth - 20) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        el.scrollBy({ left: step, behavior: 'smooth' });
      }
    }, 4000);
    return () => clearInterval(interval);
  }, [isPaused, filtered]);

  const scrollStep = (direction) => {
    if (!scrollContainerRef.current) return;
    const el = scrollContainerRef.current;
    const card = el.querySelector('.pic-testimonial-card');
    const step = card ? card.offsetWidth + 20 : 360;
    el.scrollBy({ left: direction === 'left' ? -step : step, behavior: 'smooth' });
  };

  const handleWheel = (e) => {
    if (!scrollContainerRef.current || e.deltaY === 0) return;
    scrollContainerRef.current.scrollLeft += e.deltaY;
  };

  const handleMouseDown = (e) => {
    if (!scrollContainerRef.current) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - scrollContainerRef.current.offsetLeft;
    scrollLeftRef.current = scrollContainerRef.current.scrollLeft;
  };

  const handleMouseMove = (e) => {
    if (!isDraggingRef.current || !scrollContainerRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollContainerRef.current.offsetLeft;
    const walk = (x - startXRef.current) * 1.4;
    scrollContainerRef.current.scrollLeft = scrollLeftRef.current - walk;
  };

  const handleMouseUp = () => {
    isDraggingRef.current = false;
  };

  const tabs = [
    { id: 'all', label: `All Stories (${testimonials.length})` },
    { id: 'banquet', label: 'Banquets' },
    { id: 'cloud-kitchen', label: 'Cloud Kitchens' },
    { id: 'hotel', label: 'Hotels' },
    { id: 'catering', label: 'Caterers' },
    { id: 'bakery', label: 'Bakeries' },
  ];

  return (
    <section className="testimonials-section" id="testimonials">
      <div className="container">
        <ScrollReveal variant="up" className="section-header text-center">
          <div className="section-flow-label">Verified Visual Stories</div>
          <h2 className="section-title">Trusted by 500+ Hoteliers, Caterers &amp; Food Hubs</h2>
        </ScrollReveal>

        {/* Aggregate Credibility Stats Bar */}
        <ScrollReveal variant="scale" delay={0.08}>
          <div className="testimonials-stats-strip hover-shine">
            <div className="t-stat-item">
              <span className="t-stat-number animated-number">4.9 / 5.0</span>
              <span className="t-stat-label">★★★★★ Average Rating</span>
            </div>
            <div className="t-stat-divider" />
            <div className="t-stat-item">
              <span className="t-stat-number"><CountUpNumber target={500} suffix="+" /></span>
              <span className="t-stat-label">Active Partners</span>
            </div>
            <div className="t-stat-divider" />
            <div className="t-stat-item">
              <span className="t-stat-number"><CountUpNumber target={10} suffix="M+" /></span>
              <span className="t-stat-label">Plastics Replaced</span>
            </div>
            <div className="t-stat-divider" />
            <div className="t-stat-item">
              <span className="t-stat-number animated-number">99.8%</span>
              <span className="t-stat-label">On-Time Dispatch</span>
            </div>
          </div>
        </ScrollReveal>

        {/* Filter Tabs + Arrows */}
        <div className="testimonials-top-controls">
          <div className="testimonials-filter-tabs">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`t-tab-btn ${activeTab === t.id ? 'active' : ''}`}
                onClick={() => setActiveTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="testimonials-scroll-nav-btns">
            <button
              type="button"
              className={`t-nav-arrow-btn ${!canScrollLeft ? 'disabled' : ''}`}
              onClick={() => scrollStep('left')}
              aria-label="Scroll stories left"
              disabled={!canScrollLeft}
            >
              ‹
            </button>
            <span className="t-auto-rotate-badge">
              {isPaused ? '⏸ Paused' : '▶ Auto-Sliding'}
            </span>
            <button
              type="button"
              className={`t-nav-arrow-btn ${!canScrollRight ? 'disabled' : ''}`}
              onClick={() => scrollStep('right')}
              aria-label="Scroll stories right"
              disabled={!canScrollRight}
            >
              ›
            </button>
          </div>
        </div>

        {/* Pictorial Horizontal Feedback Story Cards */}
        <div
          className="testimonials-carousel-wrapper"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => {
            setIsPaused(false);
            handleMouseUp();
          }}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
        >
          <div
            ref={scrollContainerRef}
            className="pic-testimonials-row"
            onWheel={handleWheel}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
          >
            {filtered.map((item) => (
              <article key={item.id} className="pic-testimonial-card">
                {/* Edge-to-Edge Sector Photo with Star & Proof Metric Overlay */}
                <div className="pic-t-media">
                  <img src={item.photo} alt={`${item.company} tableware showcase`} loading="lazy" />
                  <div className="pic-t-scrim" aria-hidden="true" />

                  <div className="pic-t-top-badges">
                    <span className="pic-t-rating-pill">★★★★★ {item.rating}</span>
                    <span className="pic-t-sector-pill">{item.sectorLabel}</span>
                  </div>

                  <div className="pic-t-highlight-bar">
                    <span className="pic-t-metric-chip">✦ {item.highlight}</span>
                    <span className="pic-t-verified-dot">✔ Verified</span>
                  </div>
                </div>

                {/* Tight Punchy Quote + Clean Single-Line Author Footer */}
                <div className="pic-t-body">
                  <p className="pic-t-quote">&ldquo;{item.quote}&rdquo;</p>

                  <div className="pic-t-author">
                    <div
                      className="pic-t-avatar"
                      style={{ '--av-from': item.avFrom, '--av-to': item.avTo }}
                      aria-hidden="true"
                    >
                      {item.initials}
                    </div>
                    <div className="pic-t-author-text">
                      <h3>{item.author}</h3>
                      <p>{item.role}</p>
                      <span>{item.company}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Bottom CTA Strip */}
        <div className="testimonials-footer-cta">
          <p>Ready to switch your business to certified eco-tableware?</p>
          <div className="t-cta-actions">
            <a href="#inquiry" className="btn-pill btn-pill-coral">
              Request Wholesale Quote
            </a>
            <a
              href="https://wa.me/919665668952?text=Hello%20RDV,%20I%20would%20like%20to%20know%20more%20about%20your%20commercial%20client%20references%20and%20pricing."
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill btn-pill-outline-dark"
            >
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
