import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from '../LocalLink';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { Link as RouterLink } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { internalOf } from '../../lib/routes';
import { SERVICE_CONTENT } from '../../content-services';

type Project = { id: string; project: string; category: string; image: string };

const webp = (url: string, w = 800) => {
  const m = url.match(/^\/projects\/cards\/([\w-]+)\.jpg$/);
  return m ? `/projects/cards/${m[1]}-${w}.webp` : url;
};
const shortCat = (c: string) => c.split(/&|,| y | and /)[0].trim();

// Lead projects shown on the footer floor, in portfolio order.
const LEAD = ['tabletop-creator', 'vanguard-campaign', 'creator-pro-assets', 'teros-motion', 'conef-2025', 'techflow-web', 'luxe-wear-launch', 'templum-social'];

/* ------------------------------------------------------------------ */
/* Header, shared by every page                                       */
/* ------------------------------------------------------------------ */
export function Header() {
  const { content, language, alternatePath } = useLanguage();
  const t = content.frontier;
  const { pathname } = useLocation();
  const page = internalOf(pathname);
  const home = page === '/';
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > (home ? window.innerHeight * 0.6 : 8));
    on();
    window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, [home]);
  useEffect(() => setOpen(false), [pathname]);

  const solid = scrolled || !home || open;
  const links = [
    { to: '/#work', label: t.nav.work },
    { to: '/archive', label: t.nav.archive },
    { to: '/services', label: t.nav.services },
    { to: '/about', label: t.nav.about },
  ];

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${solid ? 'bg-[rgba(244,244,242,.9)] backdrop-blur-md shadow-[0_1px_0_var(--line)]' : ''}`}>
      <div className="h-7 bg-[#0a0a0a] text-white flex items-center justify-center gap-4 text-[11px]">
        <span>{t.announce}</span>
        <Link to="/#contact" className="underline underline-offset-2 inline-flex items-center gap-1">
          {t.announceCta} <ArrowUpRight size={11} />
        </Link>
      </div>
      <div data-quiet className="relative flex items-center justify-between h-16 px-4 lg:px-6">
        <Link to="/" className="flex items-center gap-3">
          <span className="sq -mt-9 flex h-[58px] w-9 items-end justify-center rounded-b-md bg-[var(--blue)] pb-2">
            <svg viewBox="250 240 520 520" className="h-[19px] w-[19px]" aria-hidden="true">
              <path fill="#fff" d="M250 240H510A260 260 0 0 1 510 760H250Z" />
              <path fill="var(--blue)" d="M405 375V625L622 500Z" />
            </svg>
          </span>
          <span className="text-[19px] font-semibold tracking-[-0.03em]">DENIS.A</span>
          <span className="hidden sm:block border-l border-[var(--line)] pl-3 text-[11px] leading-[1.15] text-[var(--muted)] whitespace-pre-line max-w-[120px]">
            {t.brandSub}
          </span>
        </Link>

        <nav className="absolute left-1/2 -translate-x-1/2 hidden md:flex items-center bg-[#0a0a0a] text-white rounded-full h-10 px-1 text-[13px]">
          {links.map((l, i) => (
            <span key={l.to} className="flex items-center">
              {i > 0 && <span className="w-px h-4 bg-white/20" />}
              <Link to={l.to} className={`px-4 h-8 flex items-center rounded-full hover:bg-white/10 ${page === l.to ? 'bg-white/10' : ''}`}>{l.label}</Link>
            </span>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <RouterLink to={alternatePath} hrefLang={language === 'en' ? 'es' : 'en'} lang={language === 'en' ? 'es' : 'en'}
            aria-label={language === 'en' ? 'Ver en español' : 'View in English'} className="btn btn-light !h-9 !px-3 mono !text-[11px]">
            {language === 'en' ? 'ES' : 'EN'}
          </RouterLink>
          <span className="hidden sm:contents"><Link to="/#contact" className="btn btn-dark !h-9 !px-4 !text-[13px]">{t.nav.contact}</Link></span>
          <span className="contents md:hidden">
            <button type="button" aria-label={t.nav.menu} aria-expanded={open} onClick={() => setOpen((o) => !o)} className="btn btn-dark !h-9 !w-9 !px-0 justify-center">
              {open ? <X size={16} /> : <Menu size={16} />}
            </button>
          </span>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="md:hidden border-t border-[var(--line)] bg-[var(--bg)] px-4 pb-6 pt-2"
          >
            {[...links, { to: '/#contact', label: t.nav.contact }].map((l) => (
              <Link key={l.to} to={l.to} className="flex items-center justify-between border-b border-[var(--line)] py-4 text-[22px] tracking-[-0.02em]">
                {l.label} <ArrowUpRight size={18} className="text-[var(--blue)]" />
              </Link>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* Footer, shared by every page                                       */
/* ------------------------------------------------------------------ */
export function Footer() {
  const { content, language } = useLanguage();
  const t = content.frontier.footer;
  const g = content.global;
  // Todos los proyectos, los destacados primero
  const projects = [...(content.archive.projects as unknown as Project[])]
    .sort((a, b) => (LEAD.indexOf(a.id) + 1 || 99) - (LEAD.indexOf(b.id) + 1 || 99));
  // Filas alternas de 3 y 2 tarjetas sobre las celdas del grid (160 px). Un ciclo completo
  // mide LOOP px y se repite dos veces para que el suelo nunca se quede vacío.
  const ROWS = [[680, 1080, 1480], [880, 1280]];
  const slots: { x: number; y: number }[] = [];
  for (let r = 0; slots.length < projects.length; r++) for (const x of ROWS[r % 2]) if (slots.length < projects.length) slots.push({ x, y: r * 480 });
  const LOOP = Math.ceil(slots.length / 2.5) * 480;
  // Targets follow the column order in the copy: work, studio, contact.
  const targets = [
    ['/#work', '/archive', '/#reel'],
    ['/about', '/services', '/services#process'],
    [`mailto:${g.email}`, `https://wa.me/${g.whatsapp.replace(/\D/g, '')}`, g.linkedin],
  ];
  return (
    <footer data-quiet className="relative overflow-hidden bg-[#0a0a0a] text-white">
      <div className="wrap relative z-10 pt-14">
        <div className="flex items-center gap-2 text-[13px] text-white/80">
          <span className="sq h-4 w-4 rounded-[4px] bg-[var(--blue)]" /> {t.partner}
        </div>
        <div className="mt-10 grid grid-cols-2 gap-8 sm:grid-cols-4 max-w-[980px]">
          {t.cols.map((c: { h: string; l: string[] }, ci: number) => (
            <div key={c.h}>
              <div className="text-[12px] text-white/60">{c.h}</div>
              <ul className="mt-3 space-y-1.5 text-[14px]">
                {c.l.map((l, li) => {
                  const to = targets[ci]?.[li] ?? '/#work';
                  if (!to) return null;
                  return (
                    <li key={l}>
                      {to.startsWith('/') ? (
                        <Link to={to} className="hover:text-[var(--blue)]">{l}</Link>
                      ) : (
                        <a href={to} target={to.startsWith('http') ? '_blank' : undefined} rel="noreferrer" className="hover:text-[var(--blue)]">{l}</a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
          <div>
            <div className="text-[12px] text-white/60">{content.services.sectionTitle}</div>
            <ul className="mt-3 space-y-1.5 text-[14px]">
              {(['motion', 'identity', 'editing'] as const).map((k) => (
                <li key={k}><Link to={`/services/${k}`} className="hover:text-[var(--blue)]">{SERVICE_CONTENT[k].copy[language].name}</Link></li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="relative h-[520px] -mt-6 overflow-hidden" style={{ perspective: '900px', perspectiveOrigin: '50% 0%' }}>
        {/* En móvil el suelo se encoge para que quepan varias tarjetas a lo ancho */}
        <div className="absolute inset-0 origin-[50%_96px] scale-[0.5] sm:scale-[0.75] lg:scale-100 [transform-style:preserve-3d]">
        <div className="absolute left-1/2 top-24 h-[1400px] w-[2400px] -translate-x-1/2 origin-top overflow-hidden" style={{ transform: 'rotateX(62deg)' }}>
          {/* Grid y tarjetas en la misma capa: avanzan juntos hacia ti, al mismo paso.
              Se para al pasar el ratón para poder hacer clic con calma. */}
          <div className="fr-floor-belt absolute inset-x-0" style={{
            top: -LOOP, height: 1400 + LOOP,
            backgroundImage: 'linear-gradient(to right, rgba(255,255,255,.09) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,.09) 1px, transparent 1px)',
            backgroundSize: '160px 160px',
            animation: `fr-belt ${(LOOP / 160) * 6}s linear infinite`,
            ['--loop' as string]: `${LOOP}px`,
          }}>
            {[0, 1].map((copy) => projects.map((p, i) => (
              <Link key={`${copy}-${p.id}`} to={`/project/${p.id}`} tabIndex={copy ? -1 : undefined} aria-hidden={copy ? true : undefined}
                className="absolute w-[240px]" style={{ left: slots[i].x, top: slots[i].y + 160 + copy * LOOP }}>
                <span className="chip">{shortCat(p.category)}</span>
                <div className="bg-white p-1.5 shadow-[inset_0_0_0_1px_var(--blue)]">
                  <img src={webp(p.image)} alt={copy ? '' : p.project} loading="lazy" className="block aspect-[16/10] w-full object-cover" />
                </div>
              </Link>
            )))}
          </div>
        </div>
        </div>
        <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_bottom,#0a0a0a_0%,rgba(10,10,10,0)_30%,rgba(10,10,10,0)_45%,rgba(10,10,10,0.88)_72%,#0a0a0a_86%)]" />
        <div className="wrap pointer-events-none absolute inset-x-0 bottom-14">
          <div className="text-[15vw] lg:text-[150px] font-[300] leading-[0.9] tracking-[-0.045em]">{t.name}</div>
        </div>
      </div>

      <div className="wrap relative z-10 flex items-center justify-between pb-6 text-[11px] text-white/50">
        <span>© 2026 Denis Alexandrescu</span>
        <span className="flex gap-5">
          <Link to="/privacy" className="hover:text-white">{t.legal[0]}</Link>
          <Link to="/terms" className="hover:text-white">{t.legal[1]}</Link>
        </span>
      </div>
    </footer>
  );
}
