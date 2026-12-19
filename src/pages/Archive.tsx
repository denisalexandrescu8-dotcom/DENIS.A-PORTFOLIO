import { useState, useMemo } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import SEO from '../components/SEO';
import { cardWebpSrcSet } from '../lib/utils';
import { PROJECT_PREVIEWS } from '../lib/previews';

type FilterKey = 'all' | 'branding' | 'video-social';

export default function Archive() {
  const { content, language } = useLanguage();
  const [activeFilter, setActiveFilter] = useState<FilterKey>('all');

  const projects = content.archive.projects;

  const isBranding = (category: string) => category.toLowerCase().includes('branding');

  const counts = useMemo(() => {
    const brandingCount = projects.filter((p) => isBranding(p.category)).length;
    return {
      all: projects.length,
      branding: brandingCount,
      'video-social': projects.length - brandingCount,
    };
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'branding') return projects.filter((p) => isBranding(p.category));
    if (activeFilter === 'video-social') return projects.filter((p) => !isBranding(p.category));
    return projects;
  }, [projects, activeFilter]);

  const filterTabs: { key: FilterKey; label: string }[] = [
    { key: 'all', label: language === 'es' ? 'Todos' : 'All' },
    { key: 'branding', label: 'Branding' },
    { key: 'video-social', label: language === 'es' ? 'Motion y vídeo' : 'Motion and video' },
  ];

  return (
    <>
      <SEO
        title={
          language === 'es'
            ? 'Archivo de proyectos | Denis Alexandrescu'
            : 'Project archive | Denis Alexandrescu'
        }
        description={
          language === 'es'
            ? 'Proyectos de identidad visual, motion graphics y diseño gráfico de Denis Alexandrescu.'
            : 'Visual identity, motion graphics and graphic design projects by Denis Alexandrescu.'
        }
        url="https://denisalexandrescu.com/archive"
      />
      <section className="pt-32 sm:pt-36 pb-24 min-h-screen">
        <div className="editorial-container">
          <div className="mb-12">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--ink)] transition-colors text-xs font-mono uppercase tracking-wider mb-8"
            >
              <ArrowLeft size={14} />
              <span>{content.ui.backToHome}</span>
            </Link>
            <h1 className="text-4xl md:text-6xl font-display font-semibold mb-4 text-[var(--ink)]">
              {content.archive.title}{' '}
              <span className="text-[var(--soft)]">{content.archive.titleHighlight}</span>
            </h1>
            <p className="text-[var(--muted)] text-base sm:text-lg font-light max-w-2xl leading-relaxed">
              {content.archive.subtitle}
            </p>
          </div>

          {/* Open Borderless Typographic Category Filters with Sliding Gold Underline */}
          <div
            role="tablist"
            aria-label={language === 'es' ? 'Filtrar proyectos por categoría' : 'Filter projects by category'}
            className="flex flex-wrap items-center gap-7 mb-10"
          >
            {filterTabs.map((tab) => {
              const active = activeFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveFilter(tab.key)}
                  className={`relative py-2 text-sm font-display transition-colors duration-150 cursor-pointer whitespace-nowrap flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold ${
                    active
                      ? 'text-[var(--ink)] font-semibold'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-xs font-mono tabular-nums ${
                      active ? 'text-[var(--ink)]' : 'text-[var(--soft)]'
                    }`}
                  >
                    {counts[tab.key]}
                  </span>
                  {active && (
                    <motion.span
                      layoutId="archiveFilterUnderline"
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[var(--ink)]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
            {filteredProjects.map((project, index) => (
              <motion.article
                key={`${activeFilter}-${project.id}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.3), ease: [0.16, 1, 0.3, 1] }}
              >
                <Link
                  to={`/project/${project.id}`}
                  onMouseEnter={(e) => e.currentTarget.querySelector('video')?.play().catch(() => {})}
                  onMouseLeave={(e) => {
                    const v = e.currentTarget.querySelector('video');
                    if (v) { v.pause(); v.currentTime = 0; }
                  }}
                  className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-2xl"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-2xl [corner-shape:squircle] bg-[#e9e9e6] ring-1 ring-[var(--line)] group-hover:ring-[var(--line)] transition-all duration-300">
                    <picture className="contents">
                      <source type="image/webp" srcSet={cardWebpSrcSet(project.image)} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                      <img
                        src={project.image}
                        alt={`${project.project}, ${project.category}`}
                        className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]"
                        loading="lazy"
                      />
                    </picture>
                    {PROJECT_PREVIEWS[project.id] && (
                      <video
                        src={PROJECT_PREVIEWS[project.id]}
                        muted
                        loop
                        playsInline
                        preload="none"
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
                      />
                    )}
                    {/v[ií]deo|motion/i.test(project.category) && (
                      <div className="absolute top-3 right-3 flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-white bg-black/70 backdrop-blur-md px-3 py-1 rounded-full">
                        <Play size={10} className="fill-current" />
                        <span>Video</span>
                      </div>
                    )}
                  </div>
                  <div className="pt-4 flex items-baseline justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="text-lg sm:text-xl font-display font-semibold text-[var(--ink)] truncate">
                          {project.project}
                        </h2>
                        <ArrowUpRight
                          size={16}
                          className="text-[var(--ink)] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                        />
                      </div>
                      <p className="mt-1 text-sm text-[var(--muted)] font-light truncate">
                        {project.client !== project.project ? `${project.client}, ` : ''}
                        {project.category}
                      </p>
                    </div>
                    <span className="text-xs font-mono text-[var(--muted)] tabular-nums shrink-0">{project.year}</span>
                  </div>
                </Link>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
