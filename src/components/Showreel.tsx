import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { Volume2, VolumeX } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

// Showreel stage right after the hero. Plays muted only while it is on screen;
// the sound button restarts it from the beginning with sound.
export default function Showreel() {
  const { content } = useLanguage();
  const t = content.showreel;
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start 92%', 'center 50%'] });
  const scale = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [1, 1] : [0.9, 1]);
  const yOffset = useTransform(scrollYProgress, [0, 1], prefersReducedMotion ? [0, 0] : [20, 0]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && (!prefersReducedMotion || !video.muted)) {
          video.play().catch(() => {});
        } else if (!entry.isIntersecting) {
          video.pause();
        }
      },
      { threshold: 0.4 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [prefersReducedMotion]);

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    if (muted) {
      video.muted = false;
      video.currentTime = 0;
      video.play().catch(() => {});
      setMuted(false);
    } else {
      video.muted = true;
      setMuted(true);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="showreel"
      aria-label={t.ariaLabel}
      className="relative z-10 pb-16 sm:pb-24 px-4 sm:px-6 lg:px-10"
    >
      <motion.div style={{ scale, y: yOffset }} className="max-w-[1360px] mx-auto will-change-transform">
        <div className="relative rounded-2xl [corner-shape:squircle] overflow-hidden shadow-[0_40px_120px_rgba(0,0,0,0.85)] ring-1 ring-white/[0.12] bg-[#070709] aspect-video">
          <video
            ref={videoRef}
            className="absolute inset-0 w-full h-full object-cover"
            poster="/showreel/showreel-v6-poster.jpg"
            muted
            loop
            playsInline
            preload="metadata"
          >
            <source src="/showreel/showreel-v6-av1.mp4" type='video/mp4; codecs="av01.0.08M.10"' />
            <source src="/showreel/showreel-v6.mp4" type="video/mp4" />
          </video>
          <div className="absolute left-3 bottom-3 sm:left-6 sm:bottom-6 flex items-center gap-3">
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={!muted}
              className="inline-flex items-center gap-1.5 sm:gap-2 h-9 sm:h-11 px-3.5 sm:px-5 rounded-full [corner-shape:squircle] bg-[#F4F4F0] text-[#050505] hover:bg-white transition-colors font-display font-semibold text-xs sm:text-sm tracking-tight cursor-pointer shadow-[0_10px_30px_rgba(0,0,0,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
            >
              {muted ? <Volume2 size={16} /> : <VolumeX size={16} />}
              <span>{muted ? t.playWithSound : t.mute}</span>
            </button>
            <span className="hidden sm:inline text-xs font-mono tracking-wider uppercase text-white/80 [text-shadow:0_1px_8px_rgba(0,0,0,0.8)]">
              {t.label}
            </span>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
