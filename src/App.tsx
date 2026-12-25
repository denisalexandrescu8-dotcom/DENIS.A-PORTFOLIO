/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { Header, Footer } from './components/frontier/Chrome';
import { LanguageProvider } from './context/LanguageContext';
import { LEGACY, localize } from './lib/routes';
import ScrollToTop from './components/ScrollToTop';
import BackToTop from './components/BackToTop';
import '@fontsource-variable/geist';
import './pages/frontier.css';

const Frontier = lazy(() => import('./pages/Frontier'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const Archive = lazy(() => import('./pages/Archive'));
const Concepts = lazy(() => import('./pages/Concepts'));
const ConceptDetail = lazy(() => import('./pages/ConceptDetail'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const ServicePage = lazy(() => import('./pages/ServicePage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const AboutPage = lazy(() => import('./pages/AboutPage'));

// Only opacity animates between routes: a transformed parent would break the
// fixed canvas and sticky sections of the home page.
function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      >
        <Suspense fallback={<div className="min-h-screen" />}>
          <Routes location={location}>
            {(['es', 'en'] as const).flatMap((lang) => [
              <Route key={`${lang}-home`} path={localize('/', lang)} element={<Frontier />} />,
              <Route key={`${lang}-services`} path={localize('/services', lang)} element={<ServicesPage />} />,
              ...(['motion', 'identity', 'editing'] as const).map((k) => (
                <Route key={`${lang}-${k}`} path={localize(`/services/${k}`, lang)} element={<ServicePage key={k} service={k} />} />
              )),
              <Route key={`${lang}-archive`} path={localize('/archive', lang)} element={<Archive />} />,
              <Route key={`${lang}-project`} path={`${localize('/archive', lang)}:slug`} element={<ProjectDetail />} />,
              <Route key={`${lang}-concepts`} path={localize('/concepts', lang)} element={<Concepts />} />,
              <Route key={`${lang}-concept`} path={`${localize('/concepts', lang)}:slug`} element={<ConceptDetail />} />,
              <Route key={`${lang}-about`} path={localize('/about', lang)} element={<AboutPage />} />,
              <Route key={`${lang}-privacy`} path={localize('/privacy', lang)} element={<PrivacyPolicy />} />,
              <Route key={`${lang}-terms`} path={localize('/terms', lang)} element={<TermsOfService />} />,
            ])}
            {/* URLs anteriores; en producción además hay una página de redirección por cada una */}
            {Object.entries(LEGACY).map(([from, to]) => <Route key={from} path={from} element={<Navigate to={to} replace />} />)}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

function Shell() {
  return (
    <div className="fr">
      <BackToTop />
      <Header />
      <main className="relative">
        <AnimatedRoutes />
      </main>
      <Footer />
    </div>
  );
}

// El Router lo pone cada entrada: main.tsx en el navegador, entry-server.tsx al escribir el HTML.
export function AppShell() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <ScrollToTop />
        <Shell />
      </LanguageProvider>
    </MotionConfig>
  );
}
