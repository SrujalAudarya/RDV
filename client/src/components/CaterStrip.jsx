import React from 'react';
import { motion } from 'framer-motion';
import restaurantImg from '../assets/rdv-restaurant-hero.jpg';
import bowlsImg from '../assets/rdv-spillproof-bowls.jpg';
import banquetImg from '../assets/visuals/sector-banquet.jpg';
import hotelImg from '../assets/visuals/sector-hotel.jpg';
import hospitalImg from '../assets/visuals/sector-hospital.jpg';
import bakeryImg from '../assets/visuals/sector-bakery.jpg';
import { ScrollReveal, MOTION_EASE } from './motion/MotionPrimitives';

export default function CaterStrip() {
  const sectors = [
    {
      emoji: '🍛',
      tag: 'Top Demand',
      title: 'Restaurants & QSRs',
      image: restaurantImg,
      chips: ['3CP Thalis', 'Gravy Bowls', 'Cutlery']
    },
    {
      emoji: '🎉',
      tag: 'Bulk Volume',
      title: 'Banquets & Caterers',
      image: banquetImg,
      chips: ['Buffet Plates', '5CP & 8CP', 'Napkins']
    },
    {
      emoji: '🏨',
      tag: 'Hospitality',
      title: 'Hotels & Resorts',
      image: hotelImg,
      chips: ['Amenity Kits', 'Bamboo Brush', 'Hangers']
    },
    {
      emoji: '🛵',
      tag: 'Zero Spill',
      title: 'Cloud Kitchens',
      image: bowlsImg,
      chips: ['Seal Bowls', 'Wok Boxes', 'Lids']
    },
    {
      emoji: '🏥',
      tag: 'Sanitized',
      title: 'Cafeterias & Hospitals',
      image: hospitalImg,
      chips: ['Meal Trays', 'Wooden Sets', 'Eco Rolls']
    },
    {
      emoji: '🥐',
      tag: 'Custom Print',
      title: 'Bakeries & Sweet Shops',
      image: bakeryImg,
      chips: ['Cake Boxes', 'Carry Bags', 'Gold Boards']
    }
  ];

  return (
    <section className="sectors-section section-flow" id="sectors">
      <div className="container">
        <ScrollReveal variant="up" className="section-header text-center">
          <div className="section-flow-label">Who We Supply</div>
          <h2 className="section-title">Industries We Proudly Serve</h2>
        </ScrollReveal>

        <div className="sector-photo-grid">
          {sectors.map((sector, index) => (
            <motion.div
              key={sector.title}
              className="sector-photo-card"
              initial={{ opacity: 0, y: 32, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={{ once: true, amount: 0.16 }}
              transition={{ duration: 0.52, delay: (index % 3) * 0.08, ease: MOTION_EASE }}
            >
              <img
                src={sector.image}
                alt={sector.title}
                className="sector-photo-img"
                loading="lazy"
              />
              <div className="sector-photo-scrim" aria-hidden="true" />

              <div className="sector-photo-top">
                <span className="sector-photo-emoji" aria-hidden="true">{sector.emoji}</span>
                <span className="sector-photo-count">{sector.tag}</span>
              </div>

              <div className="sector-photo-overlay">
                <h3 className="sector-photo-title">{sector.title}</h3>
                <div className="sector-chip-row">
                  {sector.chips.map((chip) => (
                    <span key={chip} className="sector-sku-chip">{chip}</span>
                  ))}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
