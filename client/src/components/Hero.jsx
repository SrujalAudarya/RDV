import React from 'react';
import restaurantHeroBg from '../assets/rdv-restaurant-hero.jpg';

export default function Hero({ onOpenSampleKit }) {
  return (
    <section
      className="hero-showcase-section section-flow"
      id="hero"
      aria-label="Hero Showcase"
    >
      {/* Parallax background layer */}
      <div
        className="hero-parallax-bg"
        style={{ backgroundImage: `url(${restaurantHeroBg})`, backgroundPosition: 'center right', backgroundSize: 'cover' }}
        aria-hidden="true"
      />

      {/* Grain overlay for premium texture */}
      <div className="grain-overlay" aria-hidden="true" />

      {/* Gradient overlay */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'linear-gradient(90deg, rgba(14,12,10,0.88) 0%, rgba(14,12,10,0.65) 38%, rgba(14,12,10,0.28) 70%, rgba(14,12,10,0.08) 100%)',
          zIndex: 1,
        }}
        aria-hidden="true"
      />

      {/* Ambient floating orbs */}
      <div className="orb-layer" aria-hidden="true" style={{ zIndex: 1 }}>
        <div className="orb orb--coral" style={{ width: 480, height: 480, top: '10%', left: '-8%', animationDelay: '0s' }} />
        <div className="orb orb--amber" style={{ width: 320, height: 320, bottom: '15%', right: '12%', animationDelay: '-6s' }} />
      </div>

      {/* Floating particles */}
      <div className="particles-container" style={{ zIndex: 1 }} aria-hidden="true">
        {[
          { size: 90, top: '18%', left: '78%', delay: '0s', dur: '14s', type: 'particle-coral' },
          { size: 55, top: '62%', left: '86%', delay: '-4s', dur: '11s', type: 'particle-amber' },
          { size: 70, top: '38%', left: '92%', delay: '-8s', dur: '16s', type: 'particle-cream' },
          { size: 40, top: '75%', left: '70%', delay: '-2s', dur: '9s',  type: 'particle-coral' },
          { size: 60, top: '12%', left: '58%', delay: '-11s', dur: '13s', type: 'particle-amber' },
        ].map((p, i) => (
          <div
            key={i}
            className={`particle ${p.type}`}
            style={{
              width: p.size,
              height: p.size,
              top: p.top,
              left: p.left,
              '--float-delay': p.delay,
              '--float-dur': p.dur,
            }}
          />
        ))}
      </div>

      <div className="container hero-container" style={{ position: 'relative', zIndex: 2 }}>
        <div className="hero-text-block">

          {/* Flow label */}
          <div className="section-flow-label reveal" style={{ color: 'rgba(251,169,25,0.9)', marginBottom: 20 }}>
            <span style={{ background: 'linear-gradient(90deg, var(--amber-gold), var(--coral-primary))' }} />
            India's Premier Eco Tableware
          </div>

          <h1 className="hero-main-title">
            <span className="hero-line-white reveal delay-100">EVERYTHING TASTES</span>
            <span className="hero-line-gold reveal delay-200">BETTER IN</span>
            <span className="hero-line-brand reveal-scale delay-300">
              <span className="hero-brand-top">RENUKA</span>
              <span className="hero-brand-sub">DESIGNERS VILLA</span>
            </span>
          </h1>

          <p className="hero-trust-subtitle reveal delay-400">
            Trusted by 500+ restaurants across India
          </p>

          <div className="hero-actions-row reveal delay-500">
            <button
              type="button"
              className="btn-pill btn-pill-white btn-motion btn-magnetic hover-shine"
              onClick={onOpenSampleKit}
              id="hero-btn-sample-kit"
            >
              Request a Sample Kit
            </button>

            <a
              href="https://vyaparapp.in/store/smitadisposableandplastics"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pill btn-pill-coral btn-motion btn-magnetic hover-shine"
              id="hero-btn-buy-now"
            >
              Buy Now!
            </a>
          </div>

          {/* Floating stat badges */}
          <div className="reveal delay-600" style={{ display: 'flex', gap: 12, marginTop: 32, flexWrap: 'wrap' }}>
            {[
              { label: '500+', sub: 'Restaurants' },
              { label: '200+', sub: 'SKUs' },
              { label: '100%', sub: 'Compostable' },
            ].map((s) => (
              <div key={s.label} className="glass-badge" style={{ flexDirection: 'column', gap: 0, padding: '8px 18px', textAlign: 'center' }}>
                <span style={{ fontSize: '1.1rem', fontWeight: 900, color: '#fff', letterSpacing: '-0.01em' }}>{s.label}</span>
                <span style={{ fontSize: '0.7rem', opacity: 0.75, letterSpacing: '0.08em', textTransform: 'uppercase', fontWeight: 600 }}>{s.sub}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom wave divider */}
      <div className="wave-divider" style={{ position: 'absolute', bottom: -2, left: 0, right: 0, zIndex: 3 }}>
        <svg viewBox="0 0 1440 80" fill="none" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none">
          <path d="M0,60 C240,20 480,80 720,50 C960,20 1200,70 1440,40 L1440,80 L0,80 Z" fill="var(--bg-cream)" />
        </svg>
      </div>
    </section>
  );
}
