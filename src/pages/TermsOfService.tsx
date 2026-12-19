import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import SEO from '../components/SEO';

function renderWithEmailLink(text: string, email: string) {
  if (!text.includes(email)) return text;
  const parts = text.split(email);
  return (
    <>
      {parts[0]}
      <a href={`mailto:${email}`} className="text-premium-gold hover:underline underline-offset-4">
        {email}
      </a>
      {parts.slice(1).join(email)}
    </>
  );
}

export default function TermsOfService() {
  const { content, language } = useLanguage();

  return (
    <>
      <SEO
        title={`${content.ui.termsOfService} | Denis Alexandrescu`}
        description={
          language === 'es'
            ? 'Términos de servicio y condiciones generales de contratación de Denis Alexandrescu.'
            : 'Terms of service and general engagement conditions for Denis Alexandrescu.'
        }
        url="https://denisalexandrescu.com/terms"
      />
      <section className="pt-32 sm:pt-36 pb-24 min-h-screen">
        <div className="editorial-container">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-3xl"
          >
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--ink)] transition-colors text-xs font-mono uppercase tracking-widest mb-10"
          >
            <ArrowLeft size={15} />
            {content.ui.backToHome}
          </Link>

          <h1 className="text-4xl md:text-5xl font-display font-bold mb-6 text-[var(--ink)]">
            {content.ui.termsOfService}
          </h1>
          <div className="text-[var(--muted)] space-y-6 font-light leading-relaxed">
            <p className="text-sm font-mono text-[var(--muted)]">{content.termsOfServiceContent.lastUpdated}</p>

            {content.termsOfServiceContent.sections.map((section, index) => (
              <div key={index}>
                <h2 className="text-xl md:text-2xl font-display font-bold text-[var(--ink)] mt-10 mb-3">
                  {section.title}
                </h2>
                <p>
                  {renderWithEmailLink(
                    section.content.replace('{name}', content.global.name),
                    content.global.email
                  )}
                </p>
              </div>
            ))}
          </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
