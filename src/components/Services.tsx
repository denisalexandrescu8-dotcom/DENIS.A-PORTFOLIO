import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

const serviceToFormOptionIndex: Record<string, number> = {
  'brand-identity': 0,
  'video-editing': 1,
  'graphic-pieces': 2,
  'art-direction': 3,
};

interface ServicesProps {
  onSelectService?: (optionIndex: number) => void;
}

export default function Services({ onSelectService }: ServicesProps) {
  const { content, language } = useLanguage();

  const handleServiceSelect = (serviceId: string, index: number) => {
    const optionIndex = serviceToFormOptionIndex[serviceId] ?? Math.min(index, 3);
    if (onSelectService) {
      onSelectService(optionIndex);
    } else {
      document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <section id="services" className="section-padding border-t border-white/[0.08]">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-12">
          <div className="lg:col-span-5">
            <h2 className="text-3xl sm:text-5xl font-display font-semibold text-[#F4F4F0]">
              {content.services.sectionTitle}
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-white/75 text-base sm:text-lg font-light leading-relaxed max-w-[58ch]">
              {content.services.sectionSubtitle}
            </p>
          </div>
        </div>

        <div className="flex md:grid md:grid-cols-2 gap-4 sm:gap-5 items-start md:items-stretch overflow-x-auto snap-x snap-mandatory -mx-6 px-6 scroll-px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden md:overflow-visible md:mx-0 md:px-0 md:scroll-px-0">
          {content.services.list.map((service, index) => {
            const cleanTitle = service.title.replace(/^\d+\.\s*/, '');
            const deliverables = service.deliverables.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm text-white/80 font-light leading-relaxed">
                <span aria-hidden="true" className="w-3 h-px shrink-0 mt-2.5 bg-white/40" />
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
                className="group shrink-0 w-[84%] sm:w-[60%] md:w-auto snap-start flex flex-col p-6 sm:p-8 rounded-[2rem] [corner-shape:squircle] bg-white/[0.035] ring-1 ring-white/[0.09] hover:bg-white/[0.06] hover:ring-white/20 transition-colors duration-200"
              >
                <span className="text-sm font-mono tabular-nums text-white/60 mb-5">0{index + 1}</span>
                <h3 className="text-2xl sm:text-[1.7rem] font-display font-semibold text-[#F4F4F0] mb-3">{cleanTitle}</h3>
                <p className="text-white/75 font-light leading-relaxed text-[15px] sm:text-base mb-6">{service.description}</p>
                {/* Mobile folds the deliverables to keep the page short; desktop shows them */}
                <details className="md:hidden mb-6 pt-4 border-t border-white/[0.08] group/inc">
                  <summary className="cursor-pointer list-none [&::-webkit-details-marker]:hidden text-sm font-display font-medium text-white/80 flex items-center justify-between">
                    <span>{language === 'es' ? 'Qué incluye' : "What's included"}</span>
                    <span aria-hidden="true" className="text-white/60 transition-transform group-open/inc:rotate-45 text-lg leading-none">+</span>
                  </summary>
                  <ul className="space-y-2 pt-4">{deliverables}</ul>
                </details>
                <ul className="hidden md:block space-y-2 mb-7 pt-5 border-t border-white/[0.08]">{deliverables}</ul>
                <button
                  type="button"
                  onClick={() => handleServiceSelect(service.id, index)}
                  className="mt-auto self-start inline-flex items-center gap-2 text-sm font-display font-medium text-[#F4F4F0] border-b border-white/25 hover:border-[#F4F4F0] py-1 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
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
