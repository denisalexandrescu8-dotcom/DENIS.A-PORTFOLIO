import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Hero() {
  const { content } = useLanguage();
  const microcopyItems: string[] = content.hero.microcopyItems || [];
  const bannerItems: string[] = content.topBannerItems || [];

  return (
    <section className="relative pt-32 sm:pt-40 lg:pt-48 pb-14 lg:pb-20 overflow-hidden">
      <div className="editorial-container relative z-10">
        <div className="max-w-[1120px]">
          {/* Subtle Unboxed Kicker Line (Zero pills, zero boxes) */}
          {bannerItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              className="mb-7 flex flex-wrap items-center gap-x-3.5 gap-y-1.5 text-xs font-mono tracking-wider uppercase text-white/55"
            >
              {bannerItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="h-3 w-px bg-white/20 shrink-0" />
                  )}
                  <span className={idx === 0 ? 'text-[#F4F4F0]' : ''}>{item}</span>
                </React.Fragment>
              ))}
            </motion.div>
          )}

          {/* Monumental Sculptural Display Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="text-[2.35rem] sm:text-6xl lg:text-[4.35rem] xl:text-[5rem] font-display font-semibold leading-[1.01] tracking-[-0.045em] text-[#F4F4F0] mb-10 text-balance"
          >
            <span className="bg-clip-text text-transparent bg-gradient-to-b from-white via-[#F4F4F0] to-white/70">
              {content.hero.h1}
            </span>
          </motion.h1>

          {/* Editorial Subheadline + Single Focal CTA & Borderless Secondary Link */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end pt-8 border-t border-white/[0.12]"
          >
            <p className="lg:col-span-7 text-base sm:text-lg lg:text-[1.2rem] text-white/75 font-light leading-[1.65] max-w-[54ch]">
              {content.hero.subheadline}
            </p>

            <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-6">
              <button
                type="button"
                onClick={() =>
                  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="group inline-flex items-center justify-center gap-2.5 h-12 sm:h-[52px] px-7 bg-[#F4F4F0] text-[#050505] hover:bg-white transition-all duration-200 rounded-full font-display font-semibold text-sm tracking-tight whitespace-nowrap shrink-0 cursor-pointer shadow-[0_12px_40px_rgba(244,244,240,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
              >
                <span>{content.hero.primaryCta}</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                type="button"
                onClick={() =>
                  document.getElementById('work')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="group inline-flex items-center gap-1.5 py-2 text-sm font-display font-medium text-white/80 hover:text-[#F4F4F0] border-b border-white/25 hover:border-[#F4F4F0] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
              >
                <span>{content.hero.secondaryCta}</span>
                <ArrowUpRight
                  size={15}
                  className="text-[#F4F4F0] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </button>
            </div>
          </motion.div>

          {/* Bottom Microcopy Strip — Open Typography with Vertical Hairlines */}
          {microcopyItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-white/50 tracking-wide"
            >
              {microcopyItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && (
                    <span aria-hidden="true" className="hidden sm:inline-block h-3 w-px bg-white/20" />
                  )}
                  <span>{item}</span>
                </React.Fragment>
              ))}
            </motion.div>
          )}
        </div>
      </div>
    </section>
  );
}
