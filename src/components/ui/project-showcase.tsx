import type React from 'react';
import { useState, useEffect, memo } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, useSpring, useMotionValue } from 'motion/react';
import { cardWebpSrcSet } from '../../lib/utils';
import { useLanguage } from '../../context/LanguageContext';

interface Project {
  id: string;
  project: string;
  client: string;
  year: string;
  category: string;
  image: string;
  gallery?: string[];
}

interface ProjectShowcaseProps {
  projects: Project[];
}

const isVideoUrl = (url: string) =>
  typeof url === 'string' &&
  (url.match(/\.(mp4|webm|ogg|mov)$/i) ||
    (url.includes('drive.google.com/file/d/') && url.includes('/preview')));

function getPreviewMedia(project: Project) {
  const primaryIsVideo = isVideoUrl(project.image);
  const staticThumb =
    primaryIsVideo && Array.isArray(project.gallery)
      ? project.gallery.find((item) => !isVideoUrl(item))
      : undefined;
  const url = staticThumb || project.image;
  return { url, isVideo: isVideoUrl(url), hasVideo: primaryIsVideo };
}

export const ProjectShowcase = memo(({ projects }: ProjectShowcaseProps) => {
  const { content } = useLanguage();
  const [hoveredProject, setHoveredProject] = useState<Project | null>(null);
  const [failedThumbIds, setFailedThumbIds] = useState<Record<string, boolean>>({});

  // Viewport coordinates (fixed positioning) so scroll never drifts preview offset
  const mouseX = useMotionValue(-500);
  const mouseY = useMotionValue(-500);

  const springConfig = { damping: 28, stiffness: 220 };
  const x = useSpring(mouseX, springConfig);
  const y = useSpring(mouseY, springConfig);

  useEffect(() => {
    setHoveredProject(null);
  }, [projects]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const previewWidth = 320;
    const previewHeight = 200;
    const offsetX = 28;
    const offsetY = -previewHeight / 2;

    const clampedX = Math.min(e.clientX + offsetX, window.innerWidth - previewWidth - 20);
    const clampedY = Math.max(88, Math.min(e.clientY + offsetY, window.innerHeight - previewHeight - 20));

    mouseX.set(clampedX);
    mouseY.set(clampedY);
  };

  const activePreview = hoveredProject ? getPreviewMedia(hoveredProject) : null;

  return (
    <div onMouseMove={handleMouseMove} onMouseLeave={() => setHoveredProject(null)} className="relative w-full">
      {/* Floating Preview (Desktop only, mounts ONLY the currently hovered project) */}
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-40 overflow-hidden rounded-sm shadow-2xl hidden lg:block will-change-transform"
        style={{ x, y }}
        animate={{
          opacity: hoveredProject ? 1 : 0,
          scale: hoveredProject ? 1 : 0.94,
        }}
        transition={{ duration: 0.16 }}
      >
        <div className="relative w-[320px] h-[200px] bg-[#0B0B0D] rounded-sm overflow-hidden border border-white/20">
          {hoveredProject && activePreview && (
            <div className="w-full h-full relative">
              {activePreview.isVideo ? (
                activePreview.url.includes('drive.google.com') ? (
                  <iframe
                    key={hoveredProject.id}
                    src={activePreview.url.replace('/view', '/preview')}
                    className="w-full h-full scale-[1.35] pointer-events-none border-0"
                    title={`${hoveredProject.project} preview`}
                  />
                ) : (
                  <video
                    key={hoveredProject.id}
                    src={`${activePreview.url}#t=0.001`}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                    autoPlay
                    loop
                  />
                )
              ) : (
                <picture className="contents">
                  <source type="image/webp" srcSet={cardWebpSrcSet(activePreview.url)} sizes="320px" />
                  <img
                    key={hoveredProject.id}
                    src={activePreview.url}
                    alt={hoveredProject.project}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </picture>
              )}
              {activePreview.hasVideo && (
                <div className="absolute top-3 right-3 flex items-center gap-1 text-xs font-mono uppercase tracking-wider text-[#F4F4F0] bg-[#050505]/85 px-2 py-0.5 rounded-xs border border-white/15">
                  <Play size={10} className="fill-current text-premium-gold" />
                  <span>{content.ui.videoBadge}</span>
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>

      <div className="border-t border-white/10">
        {projects.map((project) => {
          const isHovered = hoveredProject?.id === project.id;
          const mobileMedia = getPreviewMedia(project);
          const thumbFailed = failedThumbIds[project.id];

          return (
            <Link
              key={project.id}
              to={`/project/${project.id}`}
              data-cursor="project"
              className="group block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
              onMouseEnter={() => setHoveredProject(project)}
              onFocus={() => setHoveredProject(project)}
              onBlur={() => setHoveredProject(null)}
            >
              <div className="relative py-6 sm:py-7 border-b border-white/10 hover:bg-white/[0.025] px-2 -mx-2 transition-colors duration-150">
                <div className="relative flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-4">
                      <span className="text-xs font-mono text-white/60 tabular-nums shrink-0">
                        {project.year}
                      </span>
                      <div className="inline-flex items-center gap-2 min-w-0">
                        <h2 className="text-[#F4F4F0] font-display font-semibold text-lg sm:text-2xl tracking-[-0.02em] truncate">
                          {project.project}
                        </h2>

                        <ArrowUpRight
                          className={`w-4 h-4 text-premium-gold shrink-0 transition-all duration-150 ${
                            isHovered
                              ? 'opacity-100 translate-x-0 translate-y-0'
                              : 'opacity-0 -translate-x-1 translate-y-1'
                          }`}
                        />
                      </div>
                    </div>

                    <div className="text-white/70 text-xs sm:text-sm mt-2 font-light flex flex-wrap items-center gap-x-5 gap-y-1">
                      <span>{project.client}</span>
                      <span className="text-white/85">{project.category}</span>
                    </div>
                  </div>

                  {/* Mobile Thumbnail */}
                  <div className="lg:hidden w-24 h-16 rounded-sm overflow-hidden border border-white/15 shrink-0 relative bg-[#0B0B0D] flex items-center justify-center">
                    {thumbFailed ? (
                      <span className="text-xs font-mono text-white/60 uppercase">{project.year}</span>
                    ) : mobileMedia.isVideo ? (
                      mobileMedia.url.includes('drive.google.com') ? (
                        <div className="w-full h-full bg-[#0B0B0D] flex items-center justify-center text-premium-gold">
                          <Play size={16} className="fill-current" />
                        </div>
                      ) : (
                        <video
                          src={`${mobileMedia.url}#t=0.001`}
                          className="w-full h-full object-cover"
                          muted
                          playsInline
                          preload="metadata"
                        />
                      )
                    ) : (
                      <picture className="contents">
                        <source type="image/webp" srcSet={cardWebpSrcSet(mobileMedia.url)} sizes="100vw" />
                        <img
                          src={mobileMedia.url}
                          alt={project.project}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedThumbIds((prev) => ({ ...prev, [project.id]: true }))
                          }
                        />
                      </picture>
                    )}
                  </div>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
});

ProjectShowcase.displayName = 'ProjectShowcase';
