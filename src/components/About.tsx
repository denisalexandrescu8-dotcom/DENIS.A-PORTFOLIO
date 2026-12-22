import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

const ease = [0.16, 1, 0.3, 1] as const;

export default function About({ asPage = false }: { asPage?: boolean }) {
  const Title = asPage ? 'h1' : 'h2';
  const { content } = useLanguage();

  return (
    <section id="about" className={asPage ? 'pt-32 sm:pt-36 pb-16 sm:pb-24' : 'section-padding'}>
      <div className="editorial-container">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: 0.45, ease }}
        >
          <span className="text-xs font-mono tracking-[0.18em] uppercase text-premium-gold mb-4 block">
            {content.about.badge}
          </span>
          <Title className="text-3xl sm:text-4xl lg:text-[2.75rem] font-display font-normal tracking-[-0.03em] leading-[1.08] text-[var(--ink)] text-balance max-w-[18ch]">
            {content.about.headline}
          </Title>
        </motion.div>

        {/* Photo and text share the same top line. */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, ease }}
            className="lg:col-span-5"
          >
            <div className="relative max-w-[220px] sm:max-w-[340px]">
              <picture className="block">
                <source type="image/webp" srcSet="/about/denis.webp" />
                <img
                  src="/about/denis.jpg"
                  alt={content.about.photoAlt || 'Denis Alexandrescu'}
                  width={800}
                  height={1000}
                  loading={asPage ? undefined : 'lazy'}
                  className="w-full h-auto aspect-[4/5] object-cover rounded-3xl [corner-shape:squircle] ring-1 ring-[var(--line)] grayscale-[15%]"
                />
              </picture>
              {/* Same blue box the site uses to point at a decision, here pointing at me. */}
              <motion.div
                className="reveal pointer-events-none"
                style={{ left: '19%', top: '8%', width: '59%', height: '66%' }}
                initial={{ opacity: 0, scale: 0.92 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, margin: '-80px' }}
                transition={{ duration: 0.45, delay: 0.35, ease }}
              >
                <span className="chip">Denis</span>
              </motion.div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: 0.08, ease }}
            className="lg:col-span-7"
          >
            <div className="space-y-6 text-[var(--muted)] text-base sm:text-[17px] font-light leading-[1.75] max-w-[62ch]">
              {content.about.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === 0
                      ? 'text-[var(--ink)] text-lg sm:text-xl font-normal leading-relaxed -mt-1.5'
                      : ''
                  }
                >
                  {paragraph}
                </p>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
