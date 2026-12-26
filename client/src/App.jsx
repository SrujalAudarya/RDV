import React, { useState, useEffect } from 'react';
import { MotionConfig, AnimatePresence, motion } from 'framer-motion';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteContentProvider, useSiteContent } from './context/SiteContentContext';
import MotionLayer from './components/MotionLayer';
import { MOTION_EASE } from './components/motion/MotionPrimitives';
import Navbar from './components/Navbar';
import WebsitePreloader from './components/WebsitePreloader';
import SpecialBannerModal from './components/SpecialBannerModal';
import Hero from './components/Hero';
import CertificationsTicker from './components/CertificationsTicker';
import SmartDesignSlider from './components/SmartDesignSlider';
import CoralWaveSection from './components/CoralWaveSection';
import CaterStrip from './components/CaterStrip';
import ProductCatalog from './components/ProductCatalog';
import CertificationsShowcase from './components/CertificationsShowcase';
import AwardSpotlight from './components/AwardSpotlight';
import PillarsSection from './components/PillarsSection';
import TestimonialsSection from './components/TestimonialsSection';
import ImpactCalculator from './components/ImpactCalculator';
import ShowroomGallery from './components/ShowroomGallery';
import InquiryForm from './components/InquiryForm';
import LocationMap from './components/LocationMap';
import Footer from './components/Footer';
import FloatingActions from './components/FloatingActions';
import SampleKitModal from './components/SampleKitModal';
import CustomBrandingShowcase from './components/CustomBrandingShowcase';

// Dedicated Pages (inner pages kept as-is)
import ProductsPage from './pages/ProductsPage';
import SustainabilityPage from './pages/SustainabilityPage';
import CustomSolutionsPage from './pages/CustomSolutionsPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AuthPage from './pages/AuthPage';
import AdminPage from './pages/AdminPage';

const VALID_PAGES = [
  'products',
  'sustainability',
  'custom-solutions',
  'about',
  'contact',
  'admin',
  'login',
  'dashboard',
];

const pageTransitionVariants = {
  initial: { opacity: 0, y: 16 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
};

function ProtectedAdminRoute({ onNavigatePage }) {
  const { isAuthenticated, isAdmin, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ minHeight: '70vh', display: 'grid', placeItems: 'center', paddingTop: 68, color: 'var(--saas-muted)' }}>
        Verifying administrator session...
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) {
    return (
      <AuthPage
        onSuccess={() => onNavigatePage('admin')}
        onBackHome={() => onNavigatePage('home')}
      />
    );
  }

  return <AdminPage onNavigatePage={onNavigatePage} />;
}

function AppShell() {
  const { siteConfig } = useSiteContent();
  const sections = siteConfig.sections;

  const [currentPage, setCurrentPage] = useState(() => {
    const hash = window.location.hash.replace(/^#\/?/, '');
    if (VALID_PAGES.includes(hash)) return hash === 'dashboard' || hash === 'login' ? 'admin' : hash;
    return 'home';
  });

  const [prefilledProduct, setPrefilledProduct] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [isSampleKitOpen, setIsSampleKitOpen] = useState(false);
  const [preloaderTrigger, setPreloaderTrigger] = useState(0);
  const [preloaderDone, setPreloaderDone] = useState(false);

  // Sync hash with browser history Back/Forward
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace(/^#\/?/, '');
      if (VALID_PAGES.includes(hash)) {
        setCurrentPage(hash === 'dashboard' || hash === 'login' ? 'admin' : hash);
      } else if (
        !hash ||
        hash === 'home' ||
        hash === 'inquiry' ||
        hash === 'why-rdv' ||
        hash === 'sectors' ||
        hash === 'testimonials' ||
        hash === 'certifications'
      ) {
        setCurrentPage('home');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigateToPage = (pageId, sectionAnchor = null) => {
    const resolved = pageId === 'dashboard' || pageId === 'login' ? 'admin' : pageId;
    setCurrentPage(resolved);
    window.location.hash = resolved === 'home' ? (sectionAnchor || '') : `#/${resolved}`;
    if (sectionAnchor) {
      setTimeout(() => {
        const el = document.querySelector(sectionAnchor);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 280);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSelectProductForQuote = (productName) => {
    setPrefilledProduct(productName);
    if (currentPage !== 'home') {
      setCurrentPage('home');
      window.location.hash = '';
    }
    setTimeout(() => {
      const formElement = document.getElementById('inquiry');
      if (formElement) formElement.scrollIntoView({ behavior: 'smooth' });
    }, 300);
  };

  const handleSelectCategory = (categoryId) => {
    setActiveCategory(categoryId);
  };

  const handleReplayPreloader = () => {
    sessionStorage.removeItem('rdv_preloader_viewed');
    setPreloaderTrigger((prev) => prev + 1);
  };

  const isAdminView = currentPage === 'admin';

  return (
    <MotionConfig reducedMotion="user">
      <div className="rdv-app-wrapper">
        <MotionLayer />

        <WebsitePreloader
          key={preloaderTrigger}
          forceShow={preloaderTrigger > 0}
          onFinish={() => setPreloaderDone(true)}
        />

        <SpecialBannerModal
          ready={preloaderDone}
          disabled={isAdminView}
        />

        <Navbar
          onNavigatePage={navigateToPage}
          onOpenSampleKit={() => setIsSampleKitOpen(true)}
          onSelectCategory={handleSelectCategory}
          currentPage={currentPage}
        />

        <main className="main-content-area">
          <AnimatePresence mode="wait">
            {currentPage === 'home' && (
              <motion.div
                key="home"
                className="home-view-wrapper"
                variants={pageTransitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.34, ease: MOTION_EASE }}
              >
                <Hero onOpenSampleKit={() => setIsSampleKitOpen(true)} />
                {sections.ticker !== false && <CertificationsTicker />}
                {sections.smartDesign !== false && (
                  <SmartDesignSlider
                    onSelectCategory={(catId) => {
                      setActiveCategory(catId);
                      navigateToPage('products');
                    }}
                  />
                )}
                {sections.ecoWave !== false && <CoralWaveSection />}
                {sections.sectors !== false && <CaterStrip />}
                {sections.catalog !== false && (
                  <ProductCatalog
                    onSelectProductForQuote={handleSelectProductForQuote}
                    externalCategory={activeCategory}
                    onCategoryChange={setActiveCategory}
                    onViewAllProducts={() => navigateToPage('products')}
                  />
                )}
                {sections.pillars !== false && <PillarsSection />}
                {sections.customBranding !== false && (
                  <CustomBrandingShowcase
                    onSelectProductForQuote={handleSelectProductForQuote}
                    onOpenSampleKit={() => setIsSampleKitOpen(true)}
                    onNavigateCustomPage={() => navigateToPage('custom-solutions')}
                  />
                )}
                {sections.certifications !== false && (
                  <CertificationsShowcase
                    onOpenSampleKit={() => setIsSampleKitOpen(true)}
                  />
                )}
                {sections.certifications !== false && <AwardSpotlight />}
                {sections.testimonials !== false && <TestimonialsSection />}
                {sections.impactCalculator !== false && <ImpactCalculator />}
                {sections.showroom !== false && <ShowroomGallery />}
                {sections.inquiry !== false && <InquiryForm prefilledProduct={prefilledProduct} />}
                {sections.map !== false && <LocationMap />}
              </motion.div>
            )}

            {currentPage === 'products' && (
              <motion.div
                key="products"
                className="page-view-wrapper"
                variants={pageTransitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.34, ease: MOTION_EASE }}
              >
                <ProductsPage
                  initialCategory={activeCategory}
                  onSelectProductForQuote={handleSelectProductForQuote}
                  onOpenSampleKit={() => setIsSampleKitOpen(true)}
                />
              </motion.div>
            )}

            {currentPage === 'sustainability' && (
              <motion.div
                key="sustainability"
                className="page-view-wrapper"
                variants={pageTransitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.34, ease: MOTION_EASE }}
              >
                <SustainabilityPage
                  onOpenSampleKit={() => setIsSampleKitOpen(true)}
                  onNavigateInquiry={() => navigateToPage('home', '#inquiry')}
                />
              </motion.div>
            )}

            {currentPage === 'custom-solutions' && (
              <motion.div
                key="custom-solutions"
                className="page-view-wrapper"
                variants={pageTransitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.34, ease: MOTION_EASE }}
              >
                <CustomSolutionsPage
                  onSelectProductForQuote={handleSelectProductForQuote}
                  onOpenSampleKit={() => setIsSampleKitOpen(true)}
                />
              </motion.div>
            )}

            {currentPage === 'about' && (
              <motion.div
                key="about"
                className="page-view-wrapper"
                variants={pageTransitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.34, ease: MOTION_EASE }}
              >
                <AboutPage
                  onOpenSampleKit={() => setIsSampleKitOpen(true)}
                  onNavigateInquiry={() => navigateToPage('home', '#inquiry')}
                  onSelectProductForQuote={handleSelectProductForQuote}
                />
              </motion.div>
            )}

            {currentPage === 'contact' && (
              <motion.div
                key="contact"
                className="page-view-wrapper"
                variants={pageTransitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.34, ease: MOTION_EASE }}
              >
                <ContactPage
                  onOpenSampleKit={() => setIsSampleKitOpen(true)}
                />
              </motion.div>
            )}

            {currentPage === 'admin' && (
              <motion.div
                key="admin"
                className="page-view-wrapper"
                variants={pageTransitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.3, ease: MOTION_EASE }}
              >
                <ProtectedAdminRoute onNavigatePage={navigateToPage} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        {!isAdminView && (
          <Footer
            onNavigatePage={navigateToPage}
            onSelectCategory={handleSelectCategory}
            onReplayPreloader={handleReplayPreloader}
            onOpenSampleKit={() => setIsSampleKitOpen(true)}
          />
        )}

        {!isAdminView && (
          <FloatingActions onOpenSampleKit={() => setIsSampleKitOpen(true)} />
        )}

        <SampleKitModal
          isOpen={isSampleKitOpen}
          onClose={() => setIsSampleKitOpen(false)}
        />
      </div>
    </MotionConfig>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <SiteContentProvider>
        <AppShell />
      </SiteContentProvider>
    </AuthProvider>
  );
}
