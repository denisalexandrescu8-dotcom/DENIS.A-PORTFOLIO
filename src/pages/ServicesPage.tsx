import { useCallback, useState } from 'react';
import { useLanguage } from '../context/LanguageContext';
import SEO from '../components/SEO';
import { breadcrumbs } from '../lib/head';
import Services from '../components/Services';
import Process from '../components/Process';
import FinalCTA from '../components/FinalCTA';

// Página propia de servicios: lo que hago, cómo trabajo y el formulario, sin salir de aquí.
// Elegir un servicio lo deja marcado en el formulario, igual que en la home.
export default function ServicesPage() {
  const { content, language } = useLanguage();
  const t = content.frontier.pages.services;
  const [preselected, setPreselected] = useState<{ index: number; nonce: number } | null>(null);
  const select = useCallback((index: number) => {
    setPreselected({ index, nonce: Date.now() });
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <>
      <SEO
        title={t.seoTitle}
        description={t.seoDescription}
        to="/services"
        jsonLd={[breadcrumbs(language, [{ name: 'Denis Alexandrescu', to: '/' }, { name: content.services.sectionTitle, to: '/services' }])]}
      />
      <div className="relative bg-[var(--bg)]">
        <Services asPage onSelectService={select} />
        <Process />
        <FinalCTA preselectedService={preselected} />
      </div>
    </>
  );
}
