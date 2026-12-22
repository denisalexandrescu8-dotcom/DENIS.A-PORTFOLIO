import { motion } from 'motion/react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { Link } from '../LocalLink';
import { useLanguage } from '../../context/LanguageContext';
import { SERVICE_PAGES } from '../../lib/routes';

// Versiones cortas para la home: lo justo para decidir, y el detalle en su página.
const ease = [0.16, 1, 0.3, 1] as const;
const firstSentence = (s: string) => (s.match(/^[^.]+\./)?.[0] ?? s).trim();

export function ServicesTeaser({ onSelectService }: { onSelectService: (i: number) => void }) {
  const { content } = useLanguage();
  const t = content.frontier.teasers.services;
  return (
    <section id="services" className="section-padding border-t border-[var(--line)]">
      <div className="editorial-container">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between mb-10">
          <h2 className="text-3xl sm:text-5xl font-display font-semibold text-[var(--ink)]">{content.services.sectionTitle}</h2>
          <Link to="/services" className="self-start sm:self-auto inline-flex items-center gap-2 text-sm font-display font-medium text-[var(--ink)] border-b border-[var(--line)] hover:border-[var(--ink)] py-1 transition-colors">
            {t.more} <ArrowUpRight size={15} />
          </Link>
        </div>
        <ul className="border-t border-[var(--line)]">
          {content.services.list.map((s, i) => (
            <motion.li key={s.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.4, delay: i * 0.05, ease }} className="border-b border-[var(--line)]">
              <button type="button" onClick={() => onSelectService(Math.min(i, 3))}
                className="group grid w-full grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 py-5 sm:py-6 text-left cursor-pointer">
                <span className="text-sm font-mono tabular-nums text-[var(--muted)]">0{i + 1}</span>
                <span>
                  <span className="block text-xl sm:text-2xl font-display font-semibold text-[var(--ink)]">{s.title.replace(/^\d+\.\s*/, '')}</span>
                  <span className="mt-1 block text-[15px] font-light text-[var(--muted)] max-w-[60ch]">{firstSentence(s.description)}</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-2 text-sm font-display text-[var(--muted)] group-hover:text-[var(--ink)] transition-colors">
                  {t.ask} <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function AboutTeaser() {
  const { content } = useLanguage();
  const t = content.frontier.teasers.about;
  return (
    <section id="about" className="section-padding border-t border-[var(--line)]">
      <div className="editorial-container grid grid-cols-[88px_1fr] sm:grid-cols-[140px_1fr] gap-6 sm:gap-10 items-start">
        <picture className="block">
          <source type="image/webp" srcSet="/about/denis.webp" />
          <img src="/about/denis.jpg" alt={content.about.photoAlt || 'Denis Alexandrescu'} width={800} height={1000} loading="lazy"
            className="w-full h-auto aspect-[4/5] object-cover rounded-2xl [corner-shape:squircle] ring-1 ring-[var(--line)] grayscale-[15%]" />
        </picture>
        <motion.div initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.45, ease }}>
          <h2 className="text-2xl sm:text-4xl font-display font-normal tracking-[-0.03em] leading-[1.1] text-[var(--ink)] max-w-[20ch]">{content.about.headline}</h2>
          <p className="mt-4 text-base sm:text-lg font-light leading-relaxed text-[var(--muted)] max-w-[60ch]">{content.about.paragraphs[0]}</p>
          <Link to="/about" className="mt-6 inline-flex items-center gap-2 text-sm font-display font-medium text-[var(--ink)] border-b border-[var(--line)] hover:border-[var(--ink)] py-1 transition-colors">
            {t.more} <ArrowUpRight size={15} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

// Servicios y Sobre mí lado a lado: las dos son resúmenes con enlace, juntas ahorran casi una pantalla de scroll.
// En móvil se apilan. Mantienen sus anclas #services y #about.
export function ServicesAndAbout({ onSelectService }: { onSelectService: (i: number) => void }) {
  const { content } = useLanguage();
  const ts = content.frontier.teasers.services;
  const ta = content.frontier.teasers.about;
  return (
    <section className="section-padding border-t border-[var(--line)]">
      <div className="editorial-container grid grid-cols-1 lg:grid-cols-12 gap-14 lg:gap-16 items-start">
        <div id="services" className="lg:col-span-7 scroll-mt-28">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="text-3xl sm:text-5xl font-display font-semibold text-[var(--ink)]">{content.services.sectionTitle}</h2>
            <Link to="/services" className="shrink-0 inline-flex items-center gap-2 text-sm font-display font-medium text-[var(--ink)] border-b border-[var(--line)] hover:border-[var(--ink)] py-1 transition-colors">
              {ts.more} <ArrowUpRight size={15} />
            </Link>
          </div>
          <ul className="border-t border-[var(--line)]">
            {content.services.list.map((s, i) => (
              <motion.li key={s.id} initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }}
                transition={{ duration: 0.4, delay: i * 0.05, ease }} className="border-b border-[var(--line)]">
                <div className="group grid w-full grid-cols-[2.25rem_1fr_auto] items-baseline gap-x-3 py-4 sm:py-5">
                  <span className="text-sm font-mono tabular-nums text-[var(--muted)]">0{i + 1}</span>
                  <Link to={SERVICE_PAGES[s.id] ?? '/services'}>
                    <span className="block text-lg sm:text-xl font-display font-semibold text-[var(--ink)] group-hover:underline underline-offset-4 decoration-1">{s.title.replace(/^\d+\.\s*/, '')}</span>
                    <span className="mt-1 block text-[14px] sm:text-[15px] font-light text-[var(--muted)]">{firstSentence(s.description)}</span>
                  </Link>
                  <button type="button" onClick={() => onSelectService(Math.min(i, 3))} aria-label={`${ts.ask}: ${s.title.replace(/^\d+\.\s*/, '')}`}
                    className="inline-flex items-center gap-1.5 text-sm font-display text-[var(--muted)] hover:text-[var(--ink)] transition-colors cursor-pointer">
                    <span className="hidden sm:inline">{ts.ask}</span> <ArrowRight size={15} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.li>
            ))}
          </ul>
        </div>

        <motion.aside id="about" initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: 0.45, ease }}
          className="lg:col-span-5 lg:sticky lg:top-28 scroll-mt-28 sq rounded-[20px] bg-white p-6 sm:p-8 ring-1 ring-[var(--line)]">
          <div className="flex items-center gap-4">
            <picture className="block w-[72px] sm:w-[88px] shrink-0">
              <source type="image/webp" srcSet="/about/denis.webp" />
              <img src="/about/denis.jpg" alt={content.about.photoAlt || 'Denis Alexandrescu'} width={800} height={1000} loading="lazy"
                className="w-full h-auto aspect-[4/5] object-cover rounded-xl [corner-shape:squircle] ring-1 ring-[var(--line)] grayscale-[15%]" />
            </picture>
            <span className="text-xs font-mono tracking-[0.18em] uppercase text-[var(--muted)]">{content.about.badge}</span>
          </div>
          <h2 className="mt-6 text-2xl sm:text-[32px] font-display font-normal tracking-[-0.03em] leading-[1.1] text-[var(--ink)]">{content.about.headline}</h2>
          <p className="mt-3 text-[15px] sm:text-base font-light leading-relaxed text-[var(--muted)]">{content.about.paragraphs[0]}</p>
          <Link to="/about" className="mt-6 inline-flex items-center gap-2 text-sm font-display font-medium text-[var(--ink)] border-b border-[var(--line)] hover:border-[var(--ink)] py-1 transition-colors">
            {ta.more} <ArrowUpRight size={15} />
          </Link>
        </motion.aside>
      </div>
    </section>
  );
}
