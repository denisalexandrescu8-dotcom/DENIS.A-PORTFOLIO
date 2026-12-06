import { motion } from 'motion/react';
import { useLanguage } from '../context/LanguageContext';

export default function About() {
  const { content } = useLanguage();

  return (
    <section id="about" className="section-padding">
      <div className="editorial-container">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5 lg:sticky lg:top-28"
          >
            <span className="text-xs font-mono tracking-[0.18em] uppercase text-premium-gold mb-4 block">
              {content.about.badge}
            </span>
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-display font-semibold leading-[1.08] text-[#F4F4F0] text-balance">
              {content.about.headline}
            </h2>
            <picture className="block mt-8 max-w-[220px] sm:max-w-[340px]">
              <source type="image/webp" srcSet="/about/denis.webp" />
              <img
                src="/about/denis.jpg"
                alt={content.about.photoAlt || 'Denis Alexandrescu'}
                width={800}
                height={1000}
                loading="lazy"
                className="w-full h-auto aspect-[4/5] object-cover rounded-3xl [corner-shape:squircle] ring-1 ring-white/10 grayscale-[15%]"
              />
            </picture>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7"
          >
            <div className="space-y-6 text-white/75 text-base sm:text-[17px] font-light leading-[1.75] max-w-[62ch]">
              {content.about.paragraphs.map((paragraph, index) => (
                <p
                  key={index}
                  className={
                    index === 0
                      ? 'text-[#F4F4F0] text-lg sm:text-xl font-normal leading-relaxed'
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
