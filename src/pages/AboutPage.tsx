import { useLanguage } from '../context/LanguageContext';
import SEO from '../components/SEO';
import About from '../components/About';
import FinalCTA from '../components/FinalCTA';

// Página propia de "Sobre mí": quien llega aquí ya está decidiendo, así que acaba en el formulario.
export default function AboutPage() {
  const { content } = useLanguage();
  const t = content.frontier.pages.about;
  return (
    <>
      <SEO title={t.seoTitle} description={t.seoDescription} url="https://denisalexandrescu.com/about" />
      <div className="relative bg-[var(--bg)]">
        <About asPage />
        <FinalCTA />
      </div>
    </>
  );
}
