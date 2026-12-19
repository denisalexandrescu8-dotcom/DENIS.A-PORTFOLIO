import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

export default function Process() {
  const { content } = useLanguage();

  return (
    <section id="process" className="section-padding border-t border-[var(--line)]">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-end mb-10 sm:mb-16">
          <div className="lg:col-span-5">
            <h2 className="text-3xl sm:text-5xl font-display font-semibold text-[var(--ink)]">
              {content.process.sectionTitle}
            </h2>
          </div>
          <div className="lg:col-span-7">
            <p className="text-[var(--muted)] text-base sm:text-lg font-light leading-relaxed max-w-[58ch]">
              {content.process.sectionSubtitle}
            </p>
          </div>
        </div>

        {/* Open Staggered Architectural Progression — Zero Closed Boxes */}
        <div className="flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 sm:gap-x-10 gap-y-12 items-start overflow-x-auto snap-x snap-mandatory -mx-6 px-6 scroll-px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:overflow-visible sm:mx-0 sm:px-0 sm:scroll-px-0">
          {content.process.steps.map((step, index) => (
            <motion.div
              key={step.number}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.45, delay: index * 0.06, ease: [0.16, 1, 0.3, 1] }}
              className={`group shrink-0 w-[78%] sm:w-auto snap-start ${index % 2 === 1 ? 'lg:mt-12' : ''}`}
            >
              <div className="text-5xl sm:text-6xl font-display font-light text-[var(--soft)] group-hover:text-[var(--ink)] transition-colors duration-300 mb-5 tabular-nums tracking-tight">
                {step.number}
              </div>
              <div className="h-px w-full bg-[var(--line)] group-hover:bg-[var(--ink)]/60 transition-colors duration-300 mb-6" />
              <h3 className="text-xl font-display font-semibold mb-3 text-[var(--ink)]">
                {step.title}
              </h3>
              <p className="text-[var(--muted)] font-light leading-relaxed text-sm sm:text-[15px]">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
