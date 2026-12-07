import React, { useMemo, useRef, useState } from 'react';
import { PROJECT_PREVIEWS } from '../lib/previews';
import { motion } from 'motion/react';
import { ArrowUpRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { cardWebpSrcSet } from '../lib/utils';

type HomeFilterKey = 'all' | 'branding' | 'video-social';

const isVideoUrl = (url: string) =>
  typeof url === 'string' &&
  (url.match(/\.(mp4|webm|ogg|mov)$/i) ||
    (url.includes('drive.google.com/file/d/') && url.includes('/preview')));

// Curated order: the home already opens with the showcase (Tabletop Creator, Anna, Teros, L'Heure d'Or),
// so the selected work shows the rest and the whole portfolio is on the home page once, with no repeats.
const FEATURED_IDS = ['arcade-shangoclub', 'conef-2025', 'luxe-wear-launch', 'techflow-web', 'puerta-madriz'];
const FEATURED_LAYOUT = ['hero-wide', 'asymmetric-left', 'asymmetric-right', 'narrow-left', 'wide-right', 'hero-wide'] as const;

const isBrandingCategory = (category: string) => category.toLowerCase().includes('branding');

const ProjectCard: React.FC<{
  project: any;
  index: number;
  layoutVariant: 'hero-wide' | 'asymmetric-left' | 'asymmetric-right' | 'narrow-left' | 'wide-right' | 'staggered';
}> = ({ project, index, layoutVariant }) => {
  const { content } = useLanguage();
  const [imgFailed, setImgFailed] = useState(false);
  const preview = PROJECT_PREVIEWS[project.id];
  const previewRef = useRef<HTMLVideoElement>(null);

  const primaryIsVideo = isVideoUrl(project.image);
  const fallbackStaticImage =
    primaryIsVideo && Array.isArray(project.gallery)
      ? project.gallery.find((item: string) => !isVideoUrl(item))
      : null;

  const displayUrl = fallbackStaticImage || project.image;
  const displayIsVideo = isVideoUrl(displayUrl);

  const colSpanClass =
    layoutVariant === 'hero-wide'
      ? 'lg:col-span-12'
      : layoutVariant === 'asymmetric-left'
      ? 'lg:col-span-7'
      : layoutVariant === 'asymmetric-right'
      ? 'lg:col-span-5 lg:mt-16'
      : layoutVariant === 'narrow-left'
      ? 'lg:col-span-5'
      : layoutVariant === 'wide-right'
      ? 'lg:col-span-7 lg:mt-16'
      : index % 2 === 1
      ? 'lg:col-span-6 lg:mt-14'
      : 'lg:col-span-6';

  const aspectClass =
    layoutVariant === 'hero-wide'
      ? 'aspect-[16/10] lg:aspect-[21/9]'
      : layoutVariant === 'asymmetric-right' || layoutVariant === 'narrow-left'
      ? 'aspect-[4/3]'
      : 'aspect-[16/10]';

  return (
    <motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.2), ease: [0.16, 1, 0.3, 1] }}
      className={colSpanClass}
    >
      <Link
        to={`/project/${project.id}`}
        onMouseEnter={() => previewRef.current?.play().catch(() => {})}
        onMouseLeave={() => {
          const v = previewRef.current;
          if (v) { v.pause(); v.currentTime = 0; }
        }}
        className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-2xl"
      >
        {/* Sculptural Soft-Radius Artwork Stage (Zero Box Chrome) */}
        <div
          className={`relative overflow-hidden rounded-2xl [corner-shape:squircle] bg-[#09090C] ring-1 ring-white/[0.1] group-hover:ring-white/30 shadow-[0_24px_70px_rgba(0,0,0,0.65)] transition-all duration-300 ${aspectClass}`}
        >
          {imgFailed ? (
            <div className="w-full h-full bg-[#0B0B0D] flex items-center justify-center p-8">
              <span className="font-display text-2xl font-semibold text-white/30 text-center">
                {project.title}
              </span>
            </div>
          ) : displayIsVideo ? (
            displayUrl.includes('drive.google.com') ? (
              <div className="w-full h-full relative bg-[#0A0A0C]">
                <iframe
                  src={displayUrl.replace('/view', '/preview')}
                  className="w-full h-full scale-[1.28] pointer-events-none opacity-90 group-hover:opacity-100 transition-opacity border-0"
                  title={`${project.title} preview`}
                  loading="lazy"
                />
              </div>
            ) : (
              <video
                src={`${displayUrl}#t=0.001`}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                muted
                playsInline
                preload="metadata"
              />
            )
          ) : (
            <picture className="contents">
              <source type="image/webp" srcSet={cardWebpSrcSet(displayUrl)} sizes="(min-width: 1024px) 60vw, 100vw" />
              <img
                src={displayUrl}
                alt={`${project.title}, ${project.category}`}
                className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                loading="lazy"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
              />
            </picture>
          )}

          {preview && (
            <video
              ref={previewRef}
              src={preview}
              muted
              loop
              playsInline
              preload="none"
              aria-hidden="true"
              className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
            />
          )}

          {/* Subtle Corner Video Indicator */}
          {(primaryIsVideo || /v[ií]deo|motion/i.test(project.category)) && (
            <div className="absolute top-4 right-4 flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-[#F4F4F0] bg-black/70 backdrop-blur-md px-3 py-1 rounded-full">
              <Play size={10} className="fill-current text-premium-gold" />
              <span>{content.ui.videoBadge}</span>
            </div>
          )}
        </div>

        {/* Open Editorial Caption Below Artwork */}
        <div className="pt-5 flex items-baseline justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h3 className="text-xl sm:text-2xl font-display font-semibold text-[#F4F4F0] group-hover:text-white transition-colors truncate">
                {project.title}
              </h3>
              <ArrowUpRight
                size={18}
                className="text-[#F4F4F0] opacity-0 -translate-x-1 translate-y-1 group-hover:opacity-100 group-hover:translate-x-0 group-hover:translate-y-0 transition-all duration-200 shrink-0"
              />
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm text-white/60 font-light">
              {project.client !== project.title && (
                <>
                  <span>{project.client}</span>
                </>
              )}
              <span className="text-white/80">{project.category}</span>
            </div>
          </div>

          <span className="text-xs font-mono text-white/60 tabular-nums shrink-0">
            {project.year}
          </span>
        </div>
      </Link>
    </motion.article>
  );
};

export default function CaseStudies() {
  const { content, language } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<HomeFilterKey>('all');


  const displayedProjects = useMemo(() => {
    const all = content.archive.projects;
    if (activeFilter === 'branding') {
      return all
        .filter((p) => isBrandingCategory(p.category))
        .map((p) => ({ ...p, title: p.project }));
    }
    if (activeFilter === 'video-social') {
      return all
        .filter((p) => !isBrandingCategory(p.category))
        .map((p) => ({ ...p, title: p.project }));
    }
    const byId = new Map(all.map((p) => [p.id, p]));
    return FEATURED_IDS
      .map((id) => byId.get(id))
      .filter((p): p is (typeof all)[number] => Boolean(p))
      .map((p) => ({ ...p, title: p.project }));
  }, [content.archive.projects, activeFilter]);

  const filterTabs: { key: HomeFilterKey; label: string }[] = [
    { key: 'all', label: language === 'es' ? 'Todos' : 'All' },
    { key: 'branding', label: 'Branding' },
    { key: 'video-social', label: language === 'es' ? 'Motion y vídeo' : 'Motion & Video' },
  ];

  return (
    <section id="work" className="section-padding">
      <div className="editorial-container">
        {/* Section Header + Open Typographic Filter Strip */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between mb-14 pb-6 border-b border-white/[0.1] gap-8">
          <div className="max-w-2xl">
            <h2 className="text-3xl sm:text-5xl font-display font-semibold mb-4 text-[#F4F4F0]">
              {content.caseStudies.sectionTitle}
            </h2>
            <p className="text-white/70 text-base sm:text-lg font-light leading-relaxed">
              {content.caseStudies.sectionSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between lg:justify-end gap-6 sm:gap-8">
            {/* Borderless Editorial Filter Tabs with Sliding Gold Underline */}
            <div
              role="tablist"
              aria-label={language === 'es' ? 'Filtrar trabajos por disciplina' : 'Filter work by discipline'}
              className="flex items-center gap-6"
            >
              {filterTabs.map((tab) => {
                const isSelected = activeFilter === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveFilter(tab.key)}
                    className={`relative py-2 text-xs sm:text-sm font-display transition-colors duration-150 cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold ${
                      isSelected ? 'text-[#F4F4F0] font-semibold' : 'text-white/50 hover:text-white/85'
                    }`}
                  >
                    {tab.label}
                    {isSelected && (
                      <motion.span
                        layoutId="workFilterUnderline"
                        className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#F4F4F0]"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <Link
              to="/archive"
              className="group inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider text-white/75 hover:text-[#F4F4F0] transition-colors whitespace-nowrap shrink-0"
            >
              <span>{content.caseStudies.viewAllCta || content.ui.viewArchive}</span>
              <ArrowUpRight
                size={14}
                className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
              />
            </Link>
          </div>
        </div>

        {/* Asymmetric Editorial 12-Column Gallery */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-x-8 lg:gap-x-10 gap-y-12 lg:gap-y-16 items-start">
          {displayedProjects.map((project, index) => {
            const layoutVariant = activeFilter === 'all' ? FEATURED_LAYOUT[index % FEATURED_LAYOUT.length] : 'staggered';
            return (
              <ProjectCard
                key={`${activeFilter}-${project.id}`}
                project={project}
                index={index}
                layoutVariant={layoutVariant}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
