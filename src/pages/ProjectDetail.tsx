import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, X, Maximize2, ChevronLeft, ChevronRight, Play, Volume2, VolumeX } from 'lucide-react';
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Link } from '../components/LocalLink';
import { useLanguage } from '../context/LanguageContext';
import SEO from '../components/SEO';
import NotFound from './NotFound';
import { breadcrumbs, personRef } from '../lib/head';
import { PROJECT_SERVICE, SITE, localize } from '../lib/routes';
import { cardWebpSrcSet } from '../lib/utils';

const isVideoMedia = (url: string) =>
  typeof url === 'string' &&
  (url.match(/\.(mp4|webm|ogg|mov)$/i) || url.includes('/preview'));

const isVideoFile = (url: string) =>
  typeof url === 'string' && /\.(mp4|webm|ogg|mov)$/i.test(url);

// Self-hosted videos ship with a poster frame next to them (same name, .jpg).
const posterFor = (url: string) => url.replace(/\.(mp4|webm|ogg|mov)$/i, '.jpg');
// Files named "*-loop.mp4" are short silent loops: they play on their own.
// Loops that also ship an AV1 copy next to them (same name + -av1). Browsers that can't play AV1 fall back to H.264.
const AV1_READY = new Set([
  '/projects/tabletop-creator/academy-folders-loop.mp4',
  '/projects/tabletop-creator/academy-intro-loop.mp4',
  '/projects/tabletop-creator/academy-oneplace-loop.mp4',
  '/projects/tabletop-creator/howtos-intro-loop.mp4',
  '/projects/tabletop-creator/interview-idea-loop.mp4',
  '/projects/tabletop-creator/tutorial-intro-loop.mp4',
  '/projects/tabletop-creator/web-cards-loop.mp4',
  '/projects/tabletop-creator/web-edit-loop.mp4',
  '/projects/tabletop-creator/web-export-loop.mp4',
  '/projects/tabletop-creator/web-import-loop.mp4',
  '/projects/teros-motion/hilvana-agent-cards-loop.mp4',
  '/projects/teros-motion/hilvana-before-after-loop.mp4',
  '/projects/teros-motion/hilvana-dependency-graph-loop.mp4',
  '/projects/teros-motion/hilvana-voice-tasks-loop.mp4',
]);
const av1For = (url: string) => url.replace(/\.mp4$/, '-av1.mp4');
const VideoSources = ({ src }: { src: string }) => (
  <>
    {AV1_READY.has(src) && <source src={av1For(src)} type='video/mp4; codecs="av01.0.08M.08"' />}
    <source src={src} type="video/mp4" />
  </>
);
const HERO_POSTER: Record<string, string> = { '/projects/tabletop-creator/trailer.mp4': '/projects/tabletop-creator/trailer.webp' };
const isLoopFile = (url: string) => /-loop\.(mp4|webm)$/i.test(url);
const absoluteUrl = (url: string) =>
  url.startsWith('/') ? `https://denisalexandrescu.com${url}` : url;

// Superellipse corners where the browser supports them, regular radius elsewhere.
const SQUIRCLE = '[corner-shape:squircle]';

type SectionItem = { src: string; caption?: string };
type Section = {
  title: string;
  text?: string;
  layout: 'wide' | 'grid' | 'phones';
  columns?: number;
  items: SectionItem[];
};

// Only one phone plays with sound at a time.
const UNMUTE_EVENT = 'project-phone-unmute';

function PhoneVideo({ src, label, lang }: { src: string; label: string; lang: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          video.play().catch(() => {});
        } else {
          video.pause();
          video.muted = true;
          setMuted(true);
        }
      },
      { threshold: 0.5 }
    );
    observer.observe(video);
    const onOtherUnmute = (e: Event) => {
      if ((e as CustomEvent).detail !== src) {
        video.muted = true;
        setMuted(true);
      }
    };
    window.addEventListener(UNMUTE_EVENT, onOtherUnmute);
    return () => {
      observer.disconnect();
      window.removeEventListener(UNMUTE_EVENT, onOtherUnmute);
    };
  }, [src]);

  const toggleSound = () => {
    const video = ref.current;
    if (!video) return;
    const next = !video.muted;
    video.muted = next;
    setMuted(next);
    if (!next) {
      window.dispatchEvent(new CustomEvent(UNMUTE_EVENT, { detail: src }));
      video.play().catch(() => {});
    }
  };

  return (
    <button
      type="button"
      onClick={toggleSound}
      className="relative block w-full aspect-[1076/2231] cursor-pointer drop-shadow-[0_30px_50px_rgba(0,0,0,0.06)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-[3rem] group"
      aria-label={
        lang === 'es'
          ? `${label}: ${muted ? 'activar sonido' : 'silenciar'}`
          : `${label}: ${muted ? 'turn sound on' : 'mute'}`
      }
    >
      {/* Real iPhone 16 Pro mockup: screen at 33,33 (1009 x 2164, radius 138) of 1076 x 2231 */}
      <img src="/mockups/iphone-16-pro.webp" alt="" aria-hidden="true" className="absolute inset-0 w-full h-full select-none pointer-events-none" />
      <div
        className="absolute overflow-hidden bg-black"
        style={{ left: '3.067%', top: '1.479%', width: '93.773%', height: '96.997%', borderRadius: '13.677% / 6.377%' }}
      >
        <video
          ref={ref}
          poster={posterFor(src)}
          className="absolute inset-0 w-full h-full object-contain"
          muted
          loop
          playsInline
          preload="none"
          title={label}
        >
          <VideoSources src={src} />
        </video>
        <div className="absolute rounded-full bg-black" style={{ left: '37.661%', top: '1.802%', width: '31.12%', height: '4.251%' }} />
        {/* Silent loops have no sound to turn on. */}
        {!isLoopFile(src) && (
          <div className="absolute bottom-[4%] right-[6%] w-9 h-9 rounded-full bg-black/65 backdrop-blur-md flex items-center justify-center text-white opacity-80 group-hover:opacity-100 transition-opacity">
            {muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
          </div>
        )}
      </div>
      <img src="/mockups/iphone-camara.webp" alt="" aria-hidden="true" className="absolute inset-0 w-full h-full select-none pointer-events-none" />
    </button>
  );
}

// Un bucle solo se descarga y se reproduce cuando está a punto de verse.
function LoopVideo({ src, label }: { src: string; label: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? video.play().catch(() => {}) : video.pause()), { rootMargin: '200px 0px' });
    io.observe(video);
    return () => io.disconnect();
  }, [src]);
  return (
    <video ref={ref} poster={posterFor(src)} className="w-full h-auto block" muted loop playsInline preload="none" title={label}><VideoSources src={src} /></video>
  );
}

function MediaFrame({
  src,
  label,
  lang,
  onOpen,
  imageIndex,
  imageTotal,
  className = '',
  priority = false,
}: {
  src: string;
  label: string;
  lang: string;
  onOpen: () => void;
  imageIndex: number;
  imageTotal: number;
  className?: string;
  /** La imagen de cabecera se pide ya, sin esperar al scroll */
  priority?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const frame = `relative w-full overflow-hidden rounded-2xl ${SQUIRCLE} ring-1 ring-[var(--line)] bg-[#e9e9e6] shadow-[0_24px_70px_rgba(0,0,0,0.09)] ${className}`;

  if (isVideoFile(src)) {
    return (
      <div className={frame}>
        {isLoopFile(src) ? (
          <LoopVideo src={src} label={label} />
        ) : (
          <>
            {/* La portada de cabecera se pide ya y en webp; el resto, su .jpg de siempre */}
            {priority && <link rel="preload" as="image" href={HERO_POSTER[src] ?? posterFor(src)} fetchPriority="high" />}
            <video src={src} poster={(priority && HERO_POSTER[src]) || posterFor(src)} className="w-full h-auto block" controls playsInline preload="none" title={label} />
          </>
        )}
      </div>
    );
  }

  if (failed) {
    return (
      <div className={`${frame} aspect-[4/3] flex items-center justify-center text-xs font-mono text-[var(--muted)] p-6`}>
        {label}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`${frame} block cursor-pointer group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold`}
      aria-label={
        lang === 'es'
          ? `Ampliar imagen ${imageIndex + 1} de ${imageTotal}: ${label}`
          : `Expand image ${imageIndex + 1} of ${imageTotal}: ${label}`
      }
    >
      <picture className="contents">
        <source type="image/webp" srcSet={cardWebpSrcSet(src)} sizes="(min-width: 1280px) 1200px, 100vw" />
        <img
          src={src}
          alt={label}
          className="w-full h-auto block transition-transform duration-500 group-hover:scale-[1.015]"
          loading={priority ? undefined : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          onError={() => setFailed(true)}
        />
      </picture>
      <div className="absolute inset-0 bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
        <div className="px-4 py-2 rounded-full bg-black/80 backdrop-blur-md text-xs font-mono text-white flex items-center gap-2">
          <Maximize2 size={13} />
          <span>{lang === 'es' ? 'Ampliar' : 'Expand'}</span>
        </div>
      </div>
    </button>
  );
}

function Caption({ text }: { text?: string }) {
  if (!text) return null;
  return <p className="mt-3 text-xs sm:text-xs font-mono uppercase tracking-wider text-[var(--muted)]">{text}</p>;
}

export default function ProjectDetail() {
  const { slug } = useParams();
  const { content, language } = useLanguage();
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const projects = content.archive.projects;
  const projectIndex = projects.findIndex((p) => p.slug === slug);
  const project = projectIndex >= 0 ? projects[projectIndex] : undefined;
  const nextProject =
    projectIndex >= 0 && projects.length > 1
      ? projects[(projectIndex + 1) % projects.length]
      : null;

  const projectAny = project as any;
  const hero: string | undefined = projectAny?.hero;
  const sections: Section[] = Array.isArray(projectAny?.sections) ? projectAny.sections : [];

  // Every still image on the page, in reading order, for the lightbox.
  const imageItems = useMemo(() => {
    if (!project) return [];
    const list: string[] = [];
    const add = (src?: string) => {
      if (src && !isVideoMedia(src) && !list.includes(src)) list.push(src);
    };
    add(hero);
    if (sections.length > 0) sections.forEach((s) => s.items.forEach((i) => add(i.src)));
    else project.gallery?.forEach((src) => add(src));
    return list;
  }, [project, hero, sections]);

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
  }, [slug]);

  if (!project) {
    return <NotFound />;
  }

  const startingPoint = projectAny.startingPoint;
  const execution = projectAny.execution;
  // The central decision everything else comes from (optional per project).
  const idea: string | undefined = projectAny.idea;
  const hasNarrative = Boolean(startingPoint || idea || execution);

  const contextualServiceIndex = project.category.toLowerCase().includes('branding') ? 0 : 1;

  const nextProjectThumb = nextProject
    ? (!isVideoMedia(nextProject.image)
        ? nextProject.image
        : nextProject.gallery?.find((src) => !isVideoMedia(src)) || null)
    : null;

  const shareImage = project.share ? project.share : !isVideoMedia(project.image) ? project.image : hero && !isVideoMedia(hero) ? hero : project.image;

  const servicePage = PROJECT_SERVICE[project.id];
  const to = `/project/${project.id}`;
  const jsonLd = [
    {
      '@type': 'CreativeWork',
      name: project.project,
      url: SITE + localize(to, language),
      image: absoluteUrl(shareImage),
      creator: personRef,
      dateCreated: project.year,
      genre: project.category,
      inLanguage: language,
      description: project.description,
    },
    breadcrumbs(language, [{ name: 'Denis Alexandrescu', to: '/' }, { name: content.ui.work, to: '/archive' }, { name: project.project, to }]),
  ];

  const openImage = (src: string) => {
    const idx = imageItems.indexOf(src);
    if (idx >= 0) setLightboxIndex(idx);
  };

  const activeLightboxSrc = lightboxIndex !== null ? imageItems[lightboxIndex] : null;
  // Sin pie de foto, el alt dice de qué sección es la imagen.
  const label = (caption: string | undefined, n: number, fallback = project.category.toLowerCase()) =>
    caption ? `${project.project}: ${caption}` : `${project.project}: ${fallback}${n > 1 ? ` (${n})` : ''}`;

  const gridCols = (cols = 2) =>
    cols >= 3 ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1 md:grid-cols-2';

  return (
    <>
      <SEO
        title={project.seoTitle}
        description={project.seoDescription}
        image={absoluteUrl(shareImage)}
        to={to}
        type="article"
        jsonLd={jsonLd}
      />

      <section className="pt-32 sm:pt-36 pb-24 min-h-screen">
        <div className="editorial-container">
          {/* Navigation Back */}
          <div className="mb-10">
            <Link
              to="/archive"
              className="inline-flex items-center gap-2.5 text-[var(--muted)] hover:text-[var(--ink)] transition-colors group text-xs font-mono uppercase tracking-wider"
            >
              <ArrowLeft size={14} className="group-hover:-translate-x-0.5 transition-transform" />
              <span>{content.ui.backToArchive}</span>
            </Link>
          </div>

          {/* Title */}
          <div className="max-w-4xl mb-10 sm:mb-12">
            <div className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--muted)] mb-4">
              {project.client !== project.project ? project.client : project.category}, {project.year}
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-display font-semibold mb-5 leading-[1.02] text-[var(--ink)]">
              {project.project}
            </h1>
            <p className="text-lg sm:text-xl text-[var(--muted)] font-light leading-relaxed max-w-3xl">
              {project.description}
            </p>
          </div>

          {/* Hero */}
          {hero && (
            <motion.div
              initial={{ y: 18 }}
              animate={{ y: 0 }}
              transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              className="mb-14 sm:mb-16"
            >
              <MediaFrame
                src={hero}
                label={label(undefined, 0)}
                lang={language}
                onOpen={() => openImage(hero)}
                imageIndex={imageItems.indexOf(hero)}
                imageTotal={imageItems.length}
                className="rounded-3xl"
                priority
              />
            </motion.div>
          )}

          {/* Metadata strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 py-7 border-y border-[var(--line)] mb-16">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] mb-1.5">
                {language === 'es' ? 'Año' : 'Year'}
              </div>
              <div className="text-sm sm:text-base font-mono text-[var(--ink)] tabular-nums">{project.year}</div>
            </div>
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] mb-1.5">
                {language === 'es' ? 'Categoría' : 'Category'}
              </div>
              <div className="text-sm sm:text-base text-[var(--ink)]">
                {servicePage ? <Link to={servicePage} className="underline decoration-[var(--line)] underline-offset-4 hover:decoration-[var(--ink)]">{project.category}</Link> : project.category}
              </div>
            </div>
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] mb-1.5">{content.ui.client}</div>
              <div className="text-sm sm:text-base text-[var(--ink)]">{project.client}</div>
            </div>
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[var(--muted)] mb-1.5">{content.ui.role}</div>
              <div className="text-sm sm:text-base text-[var(--ink)]">{project.role}</div>
            </div>
          </div>

          {/* Narrative + deliverables */}
          {hasNarrative ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 mb-24">
              <div className="lg:col-span-8 space-y-10">
                {startingPoint && (
                  <div className="space-y-3">
                    <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-premium-gold font-medium">
                      {language === 'es' ? 'Punto de partida' : 'Where it started'}
                    </h2>
                    <p className="text-[var(--muted)] leading-relaxed text-base md:text-lg font-light max-w-[65ch]">{startingPoint}</p>
                  </div>
                )}

                {idea && (
                  <div className="space-y-3">
                    <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-premium-gold font-medium">
                      {language === 'es' ? 'La idea' : 'The idea'}
                    </h2>
                    <p className="text-[var(--ink)] leading-relaxed text-lg md:text-xl max-w-[60ch]">{idea}</p>
                  </div>
                )}

                {execution && (
                  <div className="space-y-3">
                    <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-premium-gold font-medium">
                      {language === 'es' ? 'Cómo se hizo' : 'How it was made'}
                    </h2>
                    <div className="space-y-5 text-[var(--muted)] leading-relaxed text-base md:text-lg font-light max-w-[65ch]">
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
                  <div className="pt-6 border-t border-[var(--ink)] lg:sticky lg:top-28 space-y-5">
                    <h3 className="text-xs font-mono uppercase tracking-[0.2em] text-premium-gold font-medium">
                      {language === 'es' ? 'Entregables' : 'Deliverables'}
                    </h3>
                    <ul className="space-y-3">
                      {project.deliverables.map((item, i) => (
                        <li key={i} className="flex items-start gap-3 text-sm sm:text-[15px] text-[var(--muted)] font-light">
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
              <div className="mb-16 pb-8 border-b border-[var(--line)] flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
                <h2 className="text-xs font-mono uppercase tracking-[0.2em] text-premium-gold font-medium shrink-0">
                  {language === 'es' ? 'Entregables' : 'Deliverables'}
                </h2>
                <ul className="flex flex-wrap items-center gap-y-2 gap-x-7 text-sm text-[var(--muted)]">
                  {project.deliverables.map((item, i) => (
                    <li key={i} className="flex items-center gap-5">
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )
          )}

          {/* Sections */}
          {sections.length > 0 ? (
            <div className="space-y-24 sm:space-y-28 mb-28">
              {sections.map((section, sIdx) => (
                <motion.section
                  key={sIdx}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: '-80px' }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                >
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-16 mb-8 sm:mb-10 pt-7 border-t border-[var(--line)]">
                    <div className="lg:col-span-5 flex items-baseline gap-4">
                      <span className="text-xs font-mono text-[var(--muted)] tabular-nums">
                        {String(sIdx + 1).padStart(2, '0')}
                      </span>
                      <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[var(--ink)]">{section.title}</h2>
                    </div>
                    {section.text && (
                      <p className="lg:col-span-7 text-[var(--muted)] font-light text-base sm:text-lg leading-relaxed max-w-[60ch]">
                        {section.text}
                      </p>
                    )}
                  </div>

                  {section.layout === 'phones' ? (
                    <div className="-mx-5 sm:mx-0 px-5 sm:px-0 overflow-x-auto sm:overflow-visible snap-x snap-mandatory [scrollbar-width:none]">
                      <div className="flex sm:justify-center gap-5 sm:gap-8 lg:gap-10 w-max sm:w-auto">
                        {section.items.map((item, i) => (
                          <figure key={item.src} className="snap-center shrink-0 w-[62vw] max-w-[260px] sm:w-[220px] lg:w-[250px]">
                            {isVideoFile(item.src) ? (
                              <PhoneVideo src={item.src} label={label(item.caption, i + 1, section.title)} lang={language} />
                            ) : (
                              <MediaFrame
                                src={item.src}
                                label={label(item.caption, i + 1, section.title)}
                                lang={language}
                                onOpen={() => openImage(item.src)}
                                imageIndex={imageItems.indexOf(item.src)}
                                imageTotal={imageItems.length}
                              />
                            )}
                            <figcaption>
                              <Caption text={item.caption} />
                            </figcaption>
                          </figure>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className={section.layout === 'wide' ? 'space-y-10' : `grid ${gridCols(section.columns)} gap-6 sm:gap-7 items-start`}>
                      {section.items.map((item, i) => (
                        <figure key={item.src}>
                          <MediaFrame
                            src={item.src}
                            label={label(item.caption, i + 1, section.title)}
                            lang={language}
                            onOpen={() => openImage(item.src)}
                            imageIndex={imageItems.indexOf(item.src)}
                            imageTotal={imageItems.length}
                          />
                          <figcaption>
                            <Caption text={item.caption} />
                          </figcaption>
                        </figure>
                      ))}
                    </div>
                  )}
                </motion.section>
              ))}
            </div>
          ) : (
            project.gallery &&
            project.gallery.length > 0 && (
              <div className="mb-24 columns-1 md:columns-2 gap-7 space-y-7">
                {project.gallery.map((mediaSrc, index) =>
                  isVideoMedia(mediaSrc) && !isVideoFile(mediaSrc) ? (
                    <div key={index} className={`break-inside-avoid aspect-video rounded-2xl ${SQUIRCLE} overflow-hidden ring-1 ring-[var(--line)]`}>
                      <iframe
                        src={mediaSrc}
                        className="w-full h-full border-0"
                        allow="fullscreen; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                        title={`${project.project} video ${index + 1}`}
                      />
                    </div>
                  ) : (
                    <div key={index} className="break-inside-avoid">
                      <MediaFrame
                        src={mediaSrc}
                        label={label(undefined, index + 1)}
                        lang={language}
                        onOpen={() => openImage(mediaSrc)}
                        imageIndex={imageItems.indexOf(mediaSrc)}
                        imageTotal={imageItems.length}
                      />
                    </div>
                  )
                )}
              </div>
            )
          )}

          {/* Lightbox */}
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
                className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8 bg-[rgba(244,244,242,.96)] backdrop-blur-xl"
                onClick={closeLightbox}
              >
                <div className="absolute top-5 left-5 right-5 flex items-center justify-between z-20 pointer-events-none">
                  <div className="px-3.5 py-1.5 rounded-full bg-white backdrop-blur-md text-xs font-mono text-[var(--ink)] tabular-nums pointer-events-auto">
                    {lightboxIndex + 1} / {imageItems.length}
                  </div>
                  <button
                    type="button"
                    className="w-11 h-11 rounded-full bg-white backdrop-blur-md flex items-center justify-center text-[var(--ink)] hover:bg-[var(--blue)] hover:text-white transition-colors cursor-pointer pointer-events-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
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
                      className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white backdrop-blur-md flex items-center justify-center text-[var(--ink)] hover:bg-[var(--blue)] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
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
                      className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-white backdrop-blur-md flex items-center justify-center text-[var(--ink)] hover:bg-[var(--blue)] hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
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
                  className="max-w-6xl max-h-[85vh] flex items-center justify-center px-10 sm:px-16"
                  onClick={(e) => e.stopPropagation()}
                >
                  <img
                    src={activeLightboxSrc}
                    alt={`${project.project} (${lightboxIndex + 1}/${imageItems.length})`}
                    className={`max-w-full max-h-[82vh] object-contain rounded-xl ${SQUIRCLE} ring-1 ring-[var(--line)]`}
                  />
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Next project */}
          {nextProject && (
            <div className="mb-16 pt-10 border-t border-[var(--line)]">
              <div className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--muted)] mb-5">
                {language === 'es' ? 'Siguiente proyecto' : 'Next project'}
              </div>
              <Link
                to={`/project/${nextProject.id}`}
                className="group flex flex-col sm:flex-row sm:items-center justify-between gap-6 py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-xl"
              >
                <div className="flex items-center gap-6 min-w-0">
                  <div className={`w-28 h-18 sm:w-36 sm:h-22 rounded-xl ${SQUIRCLE} overflow-hidden ring-1 ring-[var(--line)] bg-[#e9e9e6] shrink-0 flex items-center justify-center`}>
                    {nextProjectThumb ? (
                      <img
                        src={nextProjectThumb}
                        alt={nextProject.project}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <Play size={16} className="text-premium-gold fill-current" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-2xl sm:text-3xl font-display font-semibold text-[var(--ink)] group-hover:text-[var(--ink)] transition-colors truncate">
                      {nextProject.project}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs sm:text-sm text-[var(--muted)] mt-1.5">
                      <span>{nextProject.client}</span>
                      <span>{nextProject.category}</span>
                      <span className="font-mono tabular-nums">{nextProject.year}</span>
                    </div>
                  </div>
                </div>

                <span className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--muted)] group-hover:text-[var(--ink)] transition-colors shrink-0">
                  <span>{language === 'es' ? 'Ver proyecto' : 'View project'}</span>
                  <ArrowUpRight size={17} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </span>
              </Link>
            </div>
          )}

          {/* Closing CTA */}
          <div className="pt-12 border-t border-[var(--line)] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div className="max-w-xl">
              <h3 className="text-2xl md:text-3xl font-display font-semibold text-[var(--ink)] mb-2">
                {content.projectDetailClosing.title}
              </h3>
              <p className="text-[var(--muted)] font-light text-base">{content.projectDetailClosing.subtitle}</p>
            </div>
            <div className="flex flex-wrap items-center gap-5">
              <Link
                to="/#contact"
                state={{ preselectedServiceIndex: contextualServiceIndex }}
                className="group inline-flex items-center justify-center gap-2 h-12 px-7 bg-premium-gold text-white hover:bg-[#76A8FF] transition-all rounded-full font-display font-semibold text-sm tracking-tight shadow-[0_12px_40px_rgba(76,141,255,0.25)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
              >
                <span>{content.projectDetailClosing.primaryCta}</span>
                <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/archive"
                className="group inline-flex items-center gap-1.5 py-2 text-sm font-display font-medium text-[var(--muted)] hover:text-[var(--ink)] border-b border-[var(--line)] hover:border-[var(--ink)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
              >
                <span>{content.projectDetailClosing.secondaryCta}</span>
                <ArrowUpRight size={15} className="text-[var(--ink)]" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
