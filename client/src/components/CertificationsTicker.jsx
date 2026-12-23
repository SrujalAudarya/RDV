import React from 'react';
import { VelocityMarquee } from './motion/MotionPrimitives';
import { useSiteContent } from '../context/SiteContentContext';

export default function CertificationsTicker() {
  const { siteConfig } = useSiteContent();
  const items = siteConfig.tickerItems?.length
    ? siteConfig.tickerItems
    : [
        'FDA Compliant',
        'SGS Certified',
        'Good Design Award',
        'CIPET Certified',
        '100% Home Compostable',
        'Microwave & Oven Safe',
        'Oil & Leak Proof',
        'PFAS Free & Food Safe',
      ];

  return (
    <div className="certifications-ticker-strip" aria-label="Certifications & Compliance">
      <VelocityMarquee baseVelocity={-2.2} pauseOnHover>
        {items.map((item, idx) => (
          <span key={`${item}-${idx}`} className="marquee-item">
            {item}
          </span>
        ))}
      </VelocityMarquee>
    </div>
  );
}
