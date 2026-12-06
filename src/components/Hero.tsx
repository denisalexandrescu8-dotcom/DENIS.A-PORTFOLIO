import React from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from 'react-router-dom';
import { HERO_REEL } from '../lib/previews';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export default function Hero() {
  const { content } = useLanguage();
  const microcopyItems: string[] = content.hero.microcopyItems || [];
  const bannerItems: string[] = content.topBannerItems || [];
  const reduceMotion = useReducedMotion();
  const projectName = (id: string) =>
    (content.archive?.projects || []).find((p: any) => p.id === id)?.project || id;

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
              className="mb-7 flex flex-wrap items-center gap-x-7 gap-y-1.5 text-xs font-mono tracking-wider uppercase text-white/55"
            >
              {bannerItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  <span className={idx === 0 ? 'text-[#F4F4F0]' : ''}>{item}</span>
                </React.Fragment>
              ))}
            </motion.div>
          )}

          {/* Monumental Sculptural Display Headline */}
          <motion.h1
            initial={{ y: 14 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="text-[2.35rem] sm:text-6xl lg:text-[4.35rem] xl:text-[5rem] font-display font-semibold leading-[1.01] tracking-[-0.045em] text-[#F4F4F0] mb-10 text-balance"
          >
            {content.hero.h1}
            {content.hero.h1Accent && (
              <>
                {' '}
                <span className="block text-premium-gold">{content.hero.h1Accent}</span>
              </>
            )}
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
                className="group inline-flex items-center justify-center gap-2.5 h-12 sm:h-[52px] px-7 bg-premium-gold text-[#050505] hover:bg-[#76A8FF] transition-all duration-200 rounded-full font-display font-semibold text-sm tracking-tight whitespace-nowrap shrink-0 cursor-pointer shadow-[0_12px_40px_rgba(76,141,255,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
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

          {/* Bottom Microcopy Strip */}
          {microcopyItems.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.45, delay: 0.18 }}
              className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-2 text-xs font-mono text-white/60 tracking-wide"
            >
              {microcopyItems.map((item, idx) => (
                <React.Fragment key={idx}>
                  <span>{item}</span>
                </React.Fragment>
              ))}
            </motion.div>
          )}
        </div>

        {/* Work mosaic: silent loops from real projects */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
          className="mt-12 lg:mt-16 -mx-6 px-6 md:mx-0 md:px-0 flex md:grid md:grid-cols-5 gap-3 sm:gap-4 overflow-x-auto md:overflow-visible snap-x snap-mandatory scroll-px-6 md:scroll-px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {HERO_REEL.map((clip, i) => (
            <Link
              key={clip.src ?? clip.poster}
              to={`/project/${clip.id}`}
              aria-label={projectName(clip.id)}
              className={`group relative shrink-0 w-[42%] sm:w-[30%] md:w-auto aspect-[4/5] overflow-hidden rounded-2xl [corner-shape:squircle] bg-[#0B0B0D] ring-1 ring-white/10 hover:ring-white/35 transition-all duration-300 snap-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold ${i % 2 === 1 ? 'md:translate-y-6' : ''}`}
            >
              {clip.src ? (
                <video
                  src={clip.src}
                  poster={clip.poster}
                  autoPlay={!reduceMotion}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  aria-hidden="true"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              ) : (
                <img
                  src={clip.poster}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              )}
              <span className="absolute inset-x-0 bottom-0 p-3 pt-10 bg-gradient-to-t from-black/80 to-transparent text-xs font-mono text-[#F4F4F0]/90 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity">
                {projectName(clip.id)}
              </span>
            </Link>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
