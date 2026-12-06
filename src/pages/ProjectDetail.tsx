import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X, Maximize2, ChevronLeft, ChevronRight, Play } from 'lucide-react';
import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useParams, Navigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import SEO from '../components/SEO';

const isVideoMedia = (url: string) =>
  typeof url === 'string' &&
  (url.match(/\.(mp4|webm|ogg|mov)$/i) || url.includes('/preview'));

const isVideoFile = (url: string) =>
  typeof url === 'string' && /\.(mp4|webm|ogg|mov)$/i.test(url);

// Self-hosted videos ship with a poster frame next to them (same name, .jpg).
const posterFor = (url: string) => url.replace(/\.(mp4|webm|ogg|mov)$/i, '.jpg');
// Files named "*-loop.mp4" are short silent loops: they play on their own.
const isLoopFile = (url: string) => /-loop\.(mp4|webm)$/i.test(url);
const absoluteUrl = (url: string) =>
  url.startsWith('/') ? `https://denisalexandrescu.com${url}` : url;

export default function ProjectDetail() {
  const { id } = useParams();
  const { content, language } = useLanguage();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const projects = content.archive.projects;
  const projectIndex = projects.findIndex((p) => p.id === id);
  const project = projectIndex >= 0 ? projects[projectIndex] : undefined;
  const nextProject =
    projectIndex >= 0 && projects.length > 1
      ? projects[(projectIndex + 1) % projects.length]
      : null;

  const imageItems = useMemo(() => {
    if (!project?.gallery) return [];
    return project.gallery.filter((src) => !isVideoMedia(src));
  }, [project]);

  const closeLightbox = useCallback(() => setLightboxIndex(null), []);

  const showPrev = useCallback(() => {
    if (imageItems.length <= 1) return;
    setLightboxIndex((prev) => (prev === null ? null : (prev - 1 + imageItems.length) % imageItems.length));
  }, [imageItems.length]);

  const showNext = useCallback(() => {
    if (imageItems.length <= 1) return;
    setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % imageItems.length));
  }, [imageItems.length]);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowLeft') showPrev();
      else if (e.key === 'ArrowRight') showNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxIndex, closeLightbox, showPrev, showNext]);

  useEffect(() => {
    setLightboxIndex(null);
    setFailedImages({});
  }, [id]);

  if (!project) {
    return <Navigate to="/archive" replace />;
  }

  const projectAny = project as any;
  const startingPoint = projectAny.startingPoint;
  const execution = projectAny.execution;
  const hasNarrative = Boolean(startingPoint || execution);

  const contextualServiceIndex = project.category.toLowerCase().includes('branding') ? 0 : 1;

  const nextProjectThumb = nextProject
    ? (!isVideoMedia(nextProject.image)
        ? nextProject.image
        : nextProject.gallery?.find((src) => !isVideoMedia(src)) || null)
    : null;

  const projectJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: `${project.project} - ${project.client}`,
    headline:
      language === 'es'
        ? `${project.project}: ${project.category} para ${project.client}`
        : `${project.project}: ${project.category} for ${project.client}`,
    image: absoluteUrl(project.image),
    creator: {
      '@type': 'Person',
      name: 'Denis Alexandrescu',
      url: 'https://denisalexandrescu.com',
    },
    dateCreated: project.year,
    genre: project.category,
    description: project.description,
  };

  const activeLightboxSrc = lightboxIndex !== null ? imageItems[lightboxIndex] : null;

  return (
    <>
      <SEO
        title={`${project.project} (${project.client}) | Denis Alexandrescu`}
        description={
          language === 'es'
            ? `${project.description} Proyecto de ${project.category} por Denis Alexandrescu.`
            : `${project.description} ${project.category} project by Denis Alexandrescu.`
        }
        image={absoluteUrl(project.image)}
        url={`https://denisalexandrescu.com/project/${project.id}`}
        type="article"
        jsonLd={projectJsonLd}
      />

      <section className="pt-32 sm:pt-36 pb-24 min-h-screen">
        <div className="editorial-container">
          {/* Navigation Back */}
          <div className="mb-10">
            <Link
              to="/archive"
              className="inline-flex items-center gap-2.5 text-white/65 hover:text-[#F4F4F0] transition-colors group text-xs font-mono uppercase tracking-wider"
            >
              <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
              <span>{content.ui.backToArchive}</span>
            </Link>
          </div>

          {/* Project Title & Bajada */}
          <div className="max-w-4xl mb-12">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-semibold mb-5 leading-[1.03] text-[#F4F4F0]">
              {project.project}
            </h1>
            <p className="text-lg sm:text-xl text-white/75 font-light leading-relaxed max-w-3xl">
              {project.description}
            </p>
          </div>

          {/* Open 4-Column Architectural Metadata Strip (Zero Closed Boxes) */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 py-7 border-y border-white/[0.12] mb-16">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-white/45 mb-1.5">
                {language === 'es' ? 'Año' : 'Year'}
              </div>
              <div className="text-sm sm:text-base font-mono text-[#F4F4F0] tabular-nums">
                {project.year}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-white/45 mb-1.5">
                {language === 'es' ? 'Categoría' : 'Category'}
              </div>
              <div className="text-sm sm:text-base text-[#F4F4F0]">
                {project.category}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-white/45 mb-1.5">
                {content.ui.client}
              </div>
              <div className="text-sm sm:text-base text-[#F4F4F0]">
                {project.client}
              </div>
            </div>
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-white/45 mb-1.5">
                {content.ui.role}
              </div>
              <div className="text-sm sm:text-base text-[#F4F4F0]">
                {project.role}
              </div>
            </div>
          </div>

          {/* Open Editorial Case Study Narrative + Unboxed Sticky Deliverables */}
          {hasNarrative ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 mb-20">
              <div className="lg:col-span-8 space-y-10">
                {startingPoint && (
                  <div className="space-y-3">
                    <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-premium-gold font-medium">
                      {language === 'es' ? 'EL PUNTO DE PARTIDA' : 'THE STARTING POINT'}
                    </h2>
                    <p className="text-white/85 leading-relaxed text-base md:text-lg font-light max-w-[65ch]">
                      {startingPoint}
                    </p>
                  </div>
                )}

                {execution && (
                  <div className="space-y-3">
                    <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-premium-gold font-medium">
                      {language === 'es' ? 'CRITERIO Y EJECUCIÓN' : 'CRITERIA AND EXECUTION'}
                    </h2>
                    <div className="space-y-5 text-white/85 leading-relaxed text-base md:text-lg font-light max-w-[65ch]">
                      {Array.isArray(execution) ? (
                        execution.map((par: string, idx: number) => <p key={idx}>{par}</p>)
                      ) : (
                        <p>{execution}</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="lg:col-span-4">
                {project.deliverables && project.deliverables.length > 0 && (
                  <div className="pt-6 border-t border-[#F4F4F0]/50 lg:sticky lg:top-28 space-y-5">
                    <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-premium-gold font-medium">
                      {language === 'es' ? 'ENTREGABLES' : 'DELIVERABLES'}
                    </h3>
                    <ul className="space-y-3">
                      {project.deliverables.map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 text-sm sm:text-[15px] text-white/90 font-light"
                        >
                          <span aria-hidden="true" className="w-3 h-px bg-premium-gold/75 shrink-0 mt-2.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          ) : (
            project.deliverables &&
            project.deliverables.length > 0 && (
              <div className="mb-16 pb-8 border-b border-white/10 flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-premium-gold font-medium shrink-0">
                  {language === 'es' ? 'ENTREGABLES' : 'DELIVERABLES'}
                </h2>
                <ul className="flex flex-wrap items-center gap-y-2 gap-x-5 text-sm text-white/85">
                  {project.deliverables.map((item, i) => (
                    <li key={i} className="flex items-center gap-5">
                      {i > 0 && <span aria-hidden="true" className="h-3.5 w-px bg-white/20" />}
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}

          {/* Gallery Section with Sculptural Soft Corners */}
          {project.gallery && project.gallery.length > 0 && (
            <div className="mb-24">
              <div className="columns-1 md:columns-2 gap-7 space-y-7">
                {project.gallery.map((mediaSrc, index) => {
                  const isVideo = isVideoMedia(mediaSrc);
                  const isFile = isVideo && isVideoFile(mediaSrc);
                  const imageIdx = isVideo ? -1 : imageItems.indexOf(mediaSrc);
                  const hasFailed = failedImages[mediaSrc];

                  return (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 14 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: '-60px' }}
                      transition={{ duration: 0.4, delay: Math.min(index * 0.04, 0.2) }}
                      className={`relative break-inside-avoid w-full rounded-2xl overflow-hidden ring-1 ring-white/[0.1] bg-[#09090C] flex items-center justify-center group hover:ring-white/30 shadow-[0_24px_70px_rgba(0,0,0,0.6)] transition-all duration-300 ${
                        isVideo && !isFile ? 'aspect-video' : ''
                      }`}
                    >
                      {isFile ? (
                        isLoopFile(mediaSrc) ? (
                          <video
                            src={mediaSrc}
                            poster={posterFor(mediaSrc)}
                            className="w-full h-auto block"
                            autoPlay
                            muted
                            loop
                            playsInline
                            title={`${project.project} video ${index + 1}`}
                          />
                        ) : (
                          <video
                            src={mediaSrc}
                            poster={posterFor(mediaSrc)}
                            className="w-full h-auto block"
                            controls
                            playsInline
                            preload="none"
                            title={`${project.project} video ${index + 1}`}
                          />
                        )
                      ) : isVideo ? (
                        <div className="w-full h-full aspect-video">
                          <iframe
                            src={mediaSrc}
                            className="w-full h-full border-0"
                            allow="autoplay; fullscreen; picture-in-picture"
                            allowFullScreen
                            loading="lazy"
                            title={`${project.project} video ${index + 1}`}
                          />
                        </div>
                      ) : hasFailed ? (
                        <div className="w-full aspect-[4/3] bg-[#0B0B0D] flex items-center justify-center text-xs font-mono text-white/40 p-6">
                          {project.project}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => imageIdx >= 0 && setLightboxIndex(imageIdx)}
                          className="relative w-full block cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
                          aria-label={
                            language === 'es'
                              ? `Ampliar imagen ${imageIdx + 1} de ${imageItems.length}`
                              : `Expand image ${imageIdx + 1} of ${imageItems.length}`
                          }
                        >
                          <img
                            src={mediaSrc}
                            alt={`${project.project} — ${project.category} (${index + 1})`}
                            className="w-full h-auto object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [mediaSrc]: true }))
                            }
                          />
                          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <div className="px-4 py-2 rounded-full bg-black/80 backdrop-blur-md text-xs font-mono text-[#F4F4F0] flex items-center gap-2">
                              <Maximize2 size={13} />
                              <span>{language === 'es' ? 'Ampliar' : 'Expand'}</span>
                            </div>
                          </div>
                        </button>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Fullscreen Lightbox Modal */}
          <AnimatePresence>
            {activeLightboxSrc && lightboxIndex !== null && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-label={language === 'es' ? 'Visor de galería' : 'Gallery viewer'}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[#050505]/95 backdrop-blur-xl"
                onClick={closeLightbox}
              >
                <div className="absolute top-5 left-5 right-5 flex items-center justify-between z-20 pointer-events-none">
                  <div className="px-3.5 py-1.5 rounded-full bg-white/10 backdrop-blur-md text-xs font-mono text-[#F4F4F0] tabular-nums pointer-events-auto">
                    {lightboxIndex + 1} / {imageItems.length}
                  </div>
                  <button
                    type="button"
                    className="w-11 h-11 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-[#F4F4F0] hover:bg-white hover:text-[#050505] transition-colors cursor-pointer pointer-events-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
                    onClick={closeLightbox}
                    aria-label={language === 'es' ? 'Cerrar visor (Escape)' : 'Close viewer (Escape)'}
                  >
                    <X size={20} />
                  </button>
                </div>

                {imageItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        showPrev();
                      }}
                      className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-[#F4F4F0] hover:bg-white hover:text-[#050505] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
                      aria-label={language === 'es' ? 'Imagen anterior' : 'Previous image'}
                    >
                      <ChevronLeft size={22} />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        showNext();
                      }}
                      className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-[#F4F4F0] hover:bg-white hover:text-[#050505] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
                      aria-label={language === 'es' ? 'Imagen siguiente' : 'Next image'}
                    >
                      <ChevronRight size={22} />
                    </button>
                  </>
                )}

                <motion.div
                  key={activeLightboxSrc}
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="max-w-5xl max-h-[85vh] flex items-center justify-center px-10 sm:px-16"
                  onClick={(e) => e.stopPropagation()}
                >
                  <img
                    src={activeLightboxSrc}
                    alt={`${project.project} (${lightboxIndex + 1}/${imageItems.length})`}
                    className="max-w-full max-h-[82vh] object-contain rounded-xl ring-1 ring-white/15"
                    referrerPolicy="no-referrer"
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Open Editorial Next Project Continuity Banner (Zero Box Wrapper) */}
          {nextProject && (
            <div className="mb-16 pt-10 border-t border-white/[0.12]">
              <div className="text-[11px] font-mono uppercase tracking-[0.2em] text-white/50 mb-5">
                {language === 'es' ? 'Siguiente proyecto' : 'Next Project'}
              </div>
              <Link
                to={`/project/${nextProject.id}`}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-xl"
              >
                <div className="flex items-center gap-6 min-w-0">
                  <div className="w-28 h-18 sm:w-36 sm:h-22 rounded-xl overflow-hidden ring-1 ring-white/15 bg-[#0B0B0D] shrink-0 flex items-center justify-center">
                    {nextProjectThumb ? (
                      <img
                        src={nextProjectThumb}
                        alt={nextProject.project}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <Play size={16} className="text-premium-gold fill-current" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-2xl sm:text-3xl font-display font-semibold text-[#F4F4F0] group-hover:text-white transition-colors truncate">
                      {nextProject.project}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-white/60 mt-1.5">
                      <span>{nextProject.client}</span>
                      <span aria-hidden="true" className="h-3 w-px bg-white/20" />
                      <span>{nextProject.category}</span>
                      <span aria-hidden="true" className="h-3 w-px bg-white/20" />
                      <span className="font-mono tabular-nums">{nextProject.year}</span>
                    </div>
                  </div>
                </div>

                <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-white/75 group-hover:text-[#F4F4F0] transition-colors shrink-0">
                  <span>{language === 'es' ? 'Ver proyecto' : 'View Project'}</span>
                  <ArrowUpRight
                    size={17}
                    className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                  />
                </span>
              </Link>
            </div>
          )}

          {/* Contextual Closing CTA */}
          <div className="pt-12 border-t border-white/[0.12] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h3 className="text-2xl md:text-3xl font-display font-semibold text-[#F4F4F0] mb-2">
                {content.projectDetailClosing.title}
              </h3>
              <p className="text-white/75 font-light text-base">
                {content.projectDetailClosing.subtitle}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <Link
                to="/#contact"
                state={{ preselectedServiceIndex: contextualServiceIndex }}
                className="group inline-flex items-center justify-center gap-2 h-12 px-7 bg-[#F4F4F0] text-[#050505] hover:bg-white transition-all rounded-full font-display font-semibold text-sm tracking-tight shadow-[0_12px_40px_rgba(244,244,240,0.14)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
              >
                <span>{content.projectDetailClosing.primaryCta}</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/archive"
                className="group inline-flex items-center gap-1.5 py-2 text-sm font-display font-medium text-white/80 hover:text-[#F4F4F0] border-b border-white/25 hover:border-[#F4F4F0] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
              >
                <span>{content.projectDetailClosing.secondaryCta}</span>
                <ArrowUpRight size={15} className="text-[#F4F4F0]" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
