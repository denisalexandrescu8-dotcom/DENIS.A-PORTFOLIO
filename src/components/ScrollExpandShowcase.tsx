import { useState, useRef, useMemo, useEffect } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useReducedMotion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { cardWebpSrcSet } from '../lib/utils';

const SHOWCASE_IDS = ['tabletop-creator', 'creator-pro-assets', 'teros-motion', 'vanguard-campaign'];

export default function ScrollExpandShowcase() {
  const { content, language } = useLanguage();
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [failedIds, setFailedIds] = useState<Record<string, boolean>>({});

  const showcaseProjects = useMemo(() => {
    const byId = new Map(content.archive.projects.map((p) => [p.id, p]));
    const picked = SHOWCASE_IDS.map((id) => byId.get(id)).filter(
      (p): p is (typeof content.archive.projects)[number] => Boolean(p)
    );
    return picked.length > 0 ? picked : content.archive.projects.slice(0, 3);
  }, [content.archive.projects]);

  useEffect(() => {
    if (prefersReducedMotion || isPaused || showcaseProjects.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % showcaseProjects.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [prefersReducedMotion, isPaused, showcaseProjects.length]);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start 92%', 'center 50%'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [1, 1] : [0.9, 1]);
  const yOffset = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [20, 0]);

  const activeProject = showcaseProjects[activeIndex] || showcaseProjects[0];
  if (!activeProject) return null;

  return (
    <section
      ref={sectionRef}
      aria-label={language === 'es' ? 'Escaparate visual destacado' : 'Featured visual showcase'}
      className="relative z-10 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-10"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <motion.div
        style={{ scale, y: yOffset }}
        className="max-w-[1360px] mx-auto will-change-transform"
      >
        {/* Frameless Sculptural Cinema Stage */}
        <div className="relative rounded-2xl [corner-shape:squircle] overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,0.85)] ring-1 ring-white/[0.12] bg-[#070709]">
          <Link
            to={`/project/${activeProject.id}`}
            className="group relative block aspect-[16/10] sm:aspect-[16/9] lg:aspect-[21/9] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-premium-gold"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={activeProject.id}
                initial={{ opacity: 0, scale: 1.04 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.99 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="absolute inset-0"
              >
                {failedIds[activeProject.id] ? (
                  <div className="w-full h-full flex items-center justify-center bg-[#0B0B0D] p-8">
                    <span className="font-display text-2xl font-semibold text-white/35">
                      {activeProject.project}
                    </span>
                  </div>
                ) : (
                  <picture className="contents">
                    <source type="image/webp" srcSet={cardWebpSrcSet(activeProject.image)} sizes="100vw" />
                    <img
                      src={activeProject.image}
                      alt={`${activeProject.project}, ${activeProject.category}`}
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setFailedIds((prev) => ({ ...prev, [activeProject.id]: true }))
                      }
                    />
                  </picture>
                )}
              </motion.div>
            </AnimatePresence>

            {/* Measured Bottom Contrast Scrim for Floating Editorial Caption */}
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent pointer-events-none"
            />

            {/* Floating Editorial Overlay Inside the Cinema Frame */}
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 lg:p-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs font-mono text-white/75 mb-2">
                  <span className="text-[#F4F4F0] tabular-nums">
                    {String(activeIndex + 1).padStart(2, '0')} / {String(showcaseProjects.length).padStart(2, '0')}
                  </span>
                  {activeProject.client !== activeProject.project && (
                    <>
                      <span>{activeProject.client}</span>
                    </>
                  )}
                  <span className="text-white/90">{activeProject.category}</span>
                </div>
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-semibold text-[#F4F4F0] tracking-tight">
                  {activeProject.project}
                </h2>
              </div>

              <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#F4F4F0] group-hover:text-[#F4F4F0] transition-colors shrink-0">
                <span>{language === 'es' ? 'Explorar caso' : 'Explore Case'}</span>
                <ArrowUpRight
                  size={16}
                  className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                />
              </span>
            </div>
          </Link>
        </div>

        {/* Open Minimalist Reel Selector Lines Below Stage (Zero Box Chrome) */}
        <div
          role="tablist"
          aria-label={language === 'es' ? 'Cambiar proyecto en escaparate' : 'Switch showcase project'}
          className="mt-5 grid grid-cols-4 gap-3 sm:gap-6 px-1"
        >
          {showcaseProjects.map((proj, idx) => {
            const selected = idx === activeIndex;
            return (
              <button
                key={proj.id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  setActiveIndex(idx);
                  setIsPaused(true);
                }}
                className="group text-left py-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-xs"
              >
                <div className="h-[2px] w-full bg-white/12 overflow-hidden mb-2.5">
                  <div
                    className={`h-full transition-all duration-300 ${
                      selected
                        ? 'w-full bg-[#F4F4F0]'
                        : 'w-0 group-hover:w-1/2 bg-white/45'
                    }`}
                  />
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <span
                    className={`font-mono tabular-nums transition-colors ${
                      selected ? 'text-[#F4F4F0]' : 'text-white/40 group-hover:text-white/70'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span
                    className={`font-display truncate transition-colors ${
                      selected ? 'text-[#F4F4F0] font-medium' : 'text-white/45 group-hover:text-white/75'
                    }`}
                  >
                    {proj.project}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </motion.div>
    </section>
  );
}
