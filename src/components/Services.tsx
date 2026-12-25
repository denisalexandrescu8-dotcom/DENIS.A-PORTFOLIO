import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Link } from './LocalLink';
import ServiceIcon from './ServiceIcon';
import { SERVICE_PAGES } from '../lib/routes';
import { SERVICE_CONTENT } from '../content-services';

const serviceToFormOptionIndex: Record<string, number> = {
  'brand-identity': 0,
  'video-editing': 1,
  editing: 2,
  'graphic-pieces': 3,
  'art-direction': 4,
};

interface ServicesProps {
  onSelectService?: (optionIndex: number) => void;
  /** En su propia página el título es el h1 */
  asPage?: boolean;
}

export default function Services({ onSelectService, asPage = false }: ServicesProps) {
  const Title = asPage ? 'h1' : 'h2';
  const { content, language } = useLanguage();

  const handleServiceSelect = (serviceId: string, index: number) => {
    const optionIndex = serviceToFormOptionIndex[serviceId] ?? index;
    if (onSelectService) {
      onSelectService(optionIndex);
    } else {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="services" className={asPage ? 'pt-32 sm:pt-36 pb-16 sm:pb-24' : 'section-padding border-t border-[var(--line)]'}>
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-12">
          <div className="lg:col-span-5">
            <Title className="text-3xl sm:text-5xl font-display font-semibold text-[var(--ink)]">
              {content.services.sectionTitle}
            </Title>
          </div>
          <div className="lg:col-span-7">
            <p className="text-[var(--muted)] text-base sm:text-lg font-light leading-relaxed max-w-[58ch]">
              {content.services.sectionSubtitle}
            </p>
          </div>
        </div>

        <div className="flex md:grid md:grid-cols-2 gap-4 sm:gap-5 items-start md:items-stretch overflow-x-auto snap-x snap-mandatory -mx-6 px-6 scroll-px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:overflow-visible md:mx-0 md:px-0 md:scroll-px-0">
          {content.services.list.map((service, index) => {
            const cleanTitle = service.title.replace(/^\d+\.\s*/, '');
            const deliverables = service.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-[var(--muted)] font-light leading-relaxed">
                <span aria-hidden="true" className="w-3 h-px shrink-0 mt-2.5 bg-[var(--muted)]" />
                <span>{item}</span>
              </li>
            ));
            return (
              <motion.div
                key={service.id}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="group shrink-0 w-[84%] sm:w-[60%] md:w-auto md:last:odd:col-span-2 snap-start flex flex-col p-6 sm:p-8 rounded-[2rem] [corner-shape:squircle] bg-white ring-1 ring-[var(--line)] hover:bg-white hover:ring-[var(--line)] transition-colors duration-200"
              >
                <ServiceIcon id={service.id} className="w-8 h-8 shrink-0 -ml-1 mb-5 text-[var(--ink)]" />
                <h3 className="text-2xl sm:text-[1.7rem] font-display font-semibold text-[var(--ink)] mb-3">{cleanTitle}</h3>
                <p className="text-[var(--muted)] font-light leading-relaxed text-[15px] sm:text-base mb-6">{service.description}</p>
                {/* Mobile folds the deliverables to keep the page short; desktop shows them */}
                <details className="md:hidden mb-6 pt-4 border-t border-[var(--line)] group/inc">
                  <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden text-sm font-display font-medium text-[var(--muted)] flex items-center justify-between">
                    <span>{language === 'es' ? 'Qué incluye' : "What's included"}</span>
                    <span aria-hidden="true" className="text-[var(--muted)] transition-transform group-open/inc:rotate-45 text-lg leading-none">+</span>
                  </summary>
                  <ul className="space-y-2 pt-4">{deliverables}</ul>
                </details>
                <ul className="hidden md:block space-y-2 mb-7 pt-5 border-t border-[var(--line)]">{deliverables}</ul>
                {SERVICE_PAGES[service.id] && (
                  <p className="mb-6 flex flex-wrap gap-x-5 gap-y-1 text-sm">
                    {([SERVICE_PAGES[service.id].split('/').pop() as keyof typeof SERVICE_CONTENT]).map((k) => (
                      <Link key={k} to={`/services/${k}`} className="text-[var(--blue)] hover:underline underline-offset-4">
                        {language === 'es' ? 'Más sobre' : 'More about'} {SERVICE_CONTENT[k].copy[language].name.toLowerCase()}
                      </Link>
                    ))}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => handleServiceSelect(service.id, index)}
                  className="mt-auto self-start inline-flex items-center gap-2 text-sm font-display font-medium text-[var(--ink)] border-b border-[var(--line)] hover:border-[var(--ink)] py-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
                >
                  <span>{language === 'es' ? 'Consultar este servicio' : 'Ask about this service'}</span>
                  <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
