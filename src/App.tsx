/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import { LanguageProvider } from './context/LanguageContext';
import ScrollToTop from './components/ScrollToTop';
import BackToTop from './components/BackToTop';
import { GradientBackground } from './components/ui/paper-design-shader-background';

import Home from './pages/Home';
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/TermsOfService'));
const Archive = lazy(() => import('./pages/Archive'));
const ProjectDetail = lazy(() => import('./pages/ProjectDetail'));

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -6 }}
        transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
      >
        <Suspense fallback={<div className="min-h-screen" />}>
        <Routes location={location}>
          <Route path="/" element={<Home />} />
          <Route path="/privacy" element={<PrivacyPolicy />} />
          <Route path="/terms" element={<TermsOfService />} />
          <Route path="/archive" element={<Archive />} />
          <Route path="/project/:id" element={<ProjectDetail />} />
        </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LanguageProvider>
        <Router>
          <ScrollToTop />
          <BackToTop />
          <main className="relative min-h-screen bg-[#050505] text-[#F4F4F0] selection:bg-[#F4F4F0] selection:text-[#050505]">
            <GradientBackground />
            <div className="relative z-10">
              <Navbar />
              <AnimatedRoutes />
              <Footer />
            </div>
          </main>
        </Router>
      </LanguageProvider>
    </MotionConfig>
  );
}
