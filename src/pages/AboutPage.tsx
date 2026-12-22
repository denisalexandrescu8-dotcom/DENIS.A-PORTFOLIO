import { useLanguage } from '../context/LanguageContext';
import SEO from '../components/SEO';
import { personRef } from '../lib/head';
import About from '../components/About';
import FinalCTA from '../components/FinalCTA';

// Página propia de "Sobre mí": quien llega aquí ya está decidiendo, así que acaba en el formulario.
export default function AboutPage() {
  const { content, language } = useLanguage();
  const t = content.frontier.pages.about;
  return (
    <>
      <SEO title={t.seoTitle} description={t.seoDescription} to="/about" jsonLd={[{ '@type': 'ProfilePage', mainEntity: personRef, inLanguage: language }]} />
      <div className="relative bg-[var(--bg)]">
        <About asPage />
        <FinalCTA />
      </div>
    </>
  );
}
