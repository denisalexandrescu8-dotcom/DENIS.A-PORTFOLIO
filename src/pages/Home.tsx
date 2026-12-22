import esContent from '../i18n/es.json';
import { useState, useCallback, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/Hero';
import Showreel from '../components/Showreel';
import TrustBar from '../components/TrustBar';
import CaseStudies from '../components/CaseStudies';
import Services from '../components/Services';
import Conditions from '../components/Conditions';
import About from '../components/About';
import Process from '../components/Process';
import FinalCTA from '../components/FinalCTA';
import SEO from '../components/SEO';

interface HomeLocationState {
  preselectedServiceIndex?: number;
}

export default function Home() {
  const location = useLocation();
  const [preselectedService, setPreselectedService] = useState<{ index: number; nonce: number } | null>(null);

  useEffect(() => {
    const state = location.state as HomeLocationState | null;
    if (typeof state?.preselectedServiceIndex === 'number') {
      setPreselectedService({ index: state.preselectedServiceIndex, nonce: Date.now() });
    }
  }, [location.state]);

  const handleSelectService = useCallback((optionIndex: number) => {
    setPreselectedService({ index: optionIndex, nonce: Date.now() });
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <>
      <SEO title={esContent.seo.title} description={esContent.seo.description} to="/" />
      {/* Act 1 [DARK]: Monumental Hero + Cursor-Reactive Particle Trail */}
      <Hero />
      {/* Act 2 [TRANSITION]: Showreel stage + Client Marquee */}
      <Showreel />
      <TrustBar />
      {/* Act 3 [LIGHT #FAFAFA]: Selected Works Gallery with Instant Discipline Filter */}
      <CaseStudies />
      {/* Act 4 [DARK #050505]: Services + Interactive 3D Particle Swarm */}
      <Services onSelectService={handleSelectService} />
      {/* Act 5 [LIGHT #FAFAFA]: Conditions (4-Col Band) + Editorial About */}
      <Conditions />
      <About />
      {/* Act 6 [DARK #050505]: How I Work (4-Step Process) */}
      <Process />
      {/* Act 7 [LIGHT #FAFAFA]: Frictionless Contact Form + Agency Block */}
      <FinalCTA preselectedService={preselectedService} />
    </>
  );
}
