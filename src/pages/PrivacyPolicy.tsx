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

export default function PrivacyPolicy() {
  const { content, language } = useLanguage();

  return (
    <>
      <SEO
        title={`${content.ui.privacyPolicy} | Denis Alexandrescu`}
        description={
          language === 'es'
            ? 'Política de privacidad y tratamiento de datos del sitio web de Denis Alexandrescu.'
            : 'Privacy policy and data handling information for Denis Alexandrescu.'
        }
        url="https://denisalexandrescu.com/privacy"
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
            {content.ui.privacyPolicy}
          </h1>
          <div className="text-[var(--muted)] space-y-6 font-light leading-relaxed">
            <p className="text-sm font-mono text-[var(--muted)]">{content.privacyPolicyContent.lastUpdated}</p>

            {content.privacyPolicyContent.sections.map((section, index) => (
              <div key={index}>
                <h2 className="text-xl md:text-2xl font-display font-bold text-[var(--ink)] mt-10 mb-3">
                  {section.title}
                </h2>
                <p>{renderWithEmailLink(section.content, content.global.email)}</p>
              </div>
            ))}
          </div>
          </motion.div>
        </div>
      </section>
    </>
  );
}
