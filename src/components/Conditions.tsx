import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

export default function Conditions() {
  const { content } = useLanguage();

  return (
    <section id="conditions" className="section-padding border-t border-white/[0.08]">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Sticky Heading */}
          <div className="lg:col-span-4 lg:sticky lg:top-28">
            <h2 className="text-3xl sm:text-4xl font-display font-semibold text-[#F4F4F0]">
              {content.conditions.sectionTitle}
            </h2>
            <div className="w-10 h-px bg-[#F4F4F0]/60 mt-5" aria-hidden="true" />
          </div>

          {/* Right Open 2x2 Architectural Principles (Zero Boxes) */}
          <div className="lg:col-span-8 flex sm:grid sm:grid-cols-2 gap-x-6 sm:gap-x-12 gap-y-10 overflow-x-auto snap-x snap-mandatory -mx-6 px-6 scroll-px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:overflow-visible sm:mx-0 sm:px-0 sm:scroll-px-0">
            {content.conditions.items.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-50px' }}
                transition={{ duration: 0.35, delay: index * 0.05, ease: [0.16, 1, 0.3, 1] }}
                className="pt-6 border-t border-white/[0.14] group shrink-0 w-[78%] sm:w-auto snap-start"
              >
                <span className="block text-xs font-mono text-[#F4F4F0] tabular-nums mb-3">
                  0{index + 1}
                </span>
                <h3 className="text-lg sm:text-xl font-display font-semibold text-[#F4F4F0] mb-2.5 leading-snug">
                  {item.title}
                </h3>
                <p className="text-white/70 font-light leading-relaxed text-sm sm:text-[15px]">
                  {item.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
