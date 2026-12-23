import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { CATEGORIES } from '../data/masterCatalog.js';
import { ScrollReveal, ScrollScaleBanner, MOTION_EASE } from './motion/MotionPrimitives';
import { useSiteContent } from '../context/SiteContentContext';
import { get3DRenderUrl } from '../data/renders3D.js';
import Product3DFocusModal from './Product3DFocusModal';

export default function ProductCatalog({
  onSelectProductForQuote,
  externalCategory = 'all',
  onCategoryChange,
  onViewAllProducts,
}) {
  const { products: allProducts, homeProducts, siteConfig } = useSiteContent();
  const catalogSection = siteConfig.catalogSection;
  const [homeVariantMap, setHomeVariantMap] = useState({});
  const [focus3DProduct, setFocus3DProduct] = useState(null);

  const activeCategory = externalCategory || 'all';

  const handleCategoryClick = (catId) => {
    if (onCategoryChange) {
      onCategoryChange(catId);
    }
  };

  // Show curated Home products (controlled via Admin "On Home" toggle) when viewing "all";
  // when filtering a specific category pill, show up to 6 matching items so the grid stays crisp & visual.
  const displayedProducts = useMemo(() => {
    if (activeCategory === 'all') {
      return homeProducts;
    }
    const matching = homeProducts.filter((p) => p.category === activeCategory);
    if (matching.length > 0) return matching;
    // Fallback to unique families in allProducts if that category has none pinned to Home yet
    const seen = new Set();
    return allProducts
      .filter((p) => {
        if (p.category !== activeCategory) return false;
        const key = p.familyId || p.id;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      })
      .slice(0, 6);
  }, [homeProducts, allProducts, activeCategory]);

  // 3 live thumbnails for the bottom visual photo-fan CTA banner
  const fanThumbs = useMemo(() => {
    const pool = homeProducts.length >= 3 ? homeProducts : allProducts;
    return pool.slice(0, 3);
  }, [homeProducts, allProducts]);

  return (
    <section className="home-showcase-section section-flow" id="products">
      <div className="container">
        {/* Clean Minimal Heading (No text wall!) */}
        <ScrollReveal variant="up" className="home-showcase-head">
          <div className="section-flow-label">{catalogSection.eyebrow}</div>
          <h2 className="section-title">{catalogSection.title}</h2>
        </ScrollReveal>

        {/* Sleek Single-Row Category Pills */}
        <div className="home-cat-pills" role="tablist" aria-label="Product divisions">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={activeCategory === cat.id}
              className={`home-cat-pill ${activeCategory === cat.id ? 'is-active' : ''}`}
              onClick={() => handleCategoryClick(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Pictorial Product Gallery Grid */}
        {displayedProducts.length > 0 ? (
          <div className="home-pic-grid" key={activeCategory}>
            {displayedProducts.map((baseProduct, idx) => {
              const siblings = baseProduct.familyId
                ? allProducts
                    .filter((p) => p.familyId === baseProduct.familyId)
                    .sort((a, b) => (a.sortKey || 0) - (b.sortKey || 0))
                : [baseProduct];
              const activeVariantId = homeVariantMap[baseProduct.id];
              const product = siblings.find((s) => s.id === activeVariantId) || baseProduct;
              const title = siblings.length > 1 ? baseProduct.familyName || product.name : product.name;

              return (
                <motion.article
                  key={baseProduct.id}
                  className="home-pic-card"
                  initial={{ opacity: 0, y: 26, scale: 0.97 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: (idx % 3) * 0.06, ease: MOTION_EASE }}
                >
                  {/* Large Seamless White Photo Canvas — Click for 3D Focus Mode */}
                  <div
                    className="home-pic-stage"
                    onClick={() => setFocus3DProduct(product)}
                    title="Click for interactive 3D Focus Mode"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.style.opacity = '0.2';
                      }}
                    />
                    <span className="home-pic-tag">{product.badge}</span>
                    <span className="home-pic-3d-badge">↻ 3D Focus</span>
                  </div>

                  {/* Minimal Clean Footer: Name + Price + Size Pills + Buttons */}
                  <div className="home-pic-footer">
                    <div className="home-pic-title-row">
                      <h3 className="home-pic-name" title={product.name}>{title}</h3>
                      <span className="home-pic-price">{product.price}</span>
                    </div>

                    {siblings.length > 1 && (
                      <div className="mkt-sizes-row">
                        {siblings.map((v) => (
                          <button
                            key={v.id}
                            type="button"
                            className={`mkt-size-pill ${v.id === product.id ? 'is-selected' : ''}`}
                            onClick={() => setHomeVariantMap((prev) => ({ ...prev, [baseProduct.id]: v.id }))}
                            title={`${v.name} — ${v.price} ${v.unit}`}
                          >
                            {v.sizeLabel || v.name}
                          </button>
                        ))}
                      </div>
                    )}

                    <div className="home-pic-actions">
                      <a
                        href={product.orderUrl || 'https://vyaparapp.in/store/smitadisposableandplastics'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="home-pic-btn-order"
                      >
                        Order ↗
                      </a>
                      <button
                        type="button"
                        className="home-pic-btn-rfq"
                        onClick={() => onSelectProductForQuote?.(product.name)}
                      >
                        Bulk RFQ
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 48, color: '#7E7771' }}>
            <p style={{ marginBottom: 14 }}>No featured items in this category yet.</p>
            <button
              type="button"
              className="home-cat-pill is-active"
              onClick={() => handleCategoryClick('all')}
            >
              Show All Featured
            </button>
          </div>
        )}

        {/* Visual Photo-Fan Callout Banner */}
        <ScrollScaleBanner>
          <div className="home-visual-cta-bar">
            <div className="home-cta-fan-wrap">
              <div className="home-cta-fan" aria-hidden="true">
                {fanThumbs.map((t) => (
                  <img key={t.id} src={t.image} alt="" loading="lazy" />
                ))}
              </div>
              <div className="home-cta-copy">
                <h3>{allProducts.length} Live Store Products</h3>
                <span>7 Divisions &bull; Click any photo for 3D Focus View</span>
              </div>
            </div>

            {onViewAllProducts ? (
              <button type="button" className="home-cta-btn" onClick={onViewAllProducts}>
                Explore Full Catalog →
              </button>
            ) : (
              <a href="#/products" className="home-cta-btn">
                Explore Full Catalog →
              </a>
            )}
          </div>
        </ScrollScaleBanner>
      </div>

      {/* Interactive 3D Rotatable Focus Mode */}
      <Product3DFocusModal
        product={focus3DProduct}
        render3DUrl={get3DRenderUrl(focus3DProduct)}
        siblings={
          focus3DProduct?.familyId
            ? allProducts
                .filter((p) => p.familyId === focus3DProduct.familyId)
                .sort((a, b) => (a.sortKey || 0) - (b.sortKey || 0))
            : []
        }
        onSelectProduct={(v) => setFocus3DProduct(v)}
        onClose={() => setFocus3DProduct(null)}
        onRequestQuote={(name) => onSelectProductForQuote?.(name)}
      />
    </section>
  );
}
