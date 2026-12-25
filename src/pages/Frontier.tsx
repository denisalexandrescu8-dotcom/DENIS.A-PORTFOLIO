import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Link } from '../components/LocalLink';
import { motion, useScroll, useTransform, useMotionValueEvent, AnimatePresence } from 'motion/react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Play, Volume2, VolumeX } from 'lucide-react';
import '@fontsource-variable/geist';
import './frontier.css';
import { useLanguage } from '../context/LanguageContext';
import { PROJECT_PREVIEWS } from '../lib/previews';
import { CONCEPT_INDEX } from '../conceptuales-indice';
import { cardWebpSrcSet } from '../lib/utils';
import SEO from '../components/SEO';
import InkField, { world } from '../components/frontier/InkField';
import EditTimeline from '../components/frontier/EditTimeline';
import { ServicesAndAbout } from '../components/frontier/HomeTeasers';
import FinalCTA from '../components/FinalCTA';

type Project = { id: string; project: string; client: string; category: string; year: string; image: string };
// En la cuadrícula conviven los trabajos para clientes y los conceptuales, que siempre van etiquetados.
type CanvasItem = Project & { concept?: true; preview?: string };

const webp = (url: string, w = 800) => {
  const m = url.match(/^\/projects\/cards\/([\w-]+)\.jpg$/);
  return m ? `/projects/cards/${m[1]}-${w}.webp` : url;
};

// Short tag for the blue chip: first discipline of the category.
const shortCat = (c: string) => c.split(/&|,| y | and /)[0].trim();

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ */
/* Header                                                             */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* Two real boards from the portfolio, broken down into decisions     */
/* ------------------------------------------------------------------ */

// Anna Language Coaching identity board, in % of the picture (x, y, w, h).
const BOARD = '/frontier/anna-color-type.webp';
const BOARD_SPOTS = [
  { x: 3.5, y: 5.5, w: 41, h: 60 },   // palette
  { x: 51.5, y: 12.5, w: 26, h: 23 }, // typeface
  { x: 81.5, y: 13.5, w: 11.5, h: 10 }, // symbol
  { x: 50.5, y: 61.5, w: 18.5, h: 15.5 }, // tagline: both lines whole
];
// The still life only stays as atmosphere behind the closing section.
const STILL = '/frontier/still-life.webp';
// BBT Otra venue pieces.
const DESK = '/frontier/bbt-3d.webp';
// Soft edges on all four sides so the photo melts into the dark section.
const FEATHER_MASK = 'linear-gradient(to right, transparent, #000 18%, #000 82%, transparent), linear-gradient(to bottom, transparent, #000 16%, #000 80%, transparent)';
const FEATHER: React.CSSProperties = { maskImage: FEATHER_MASK, WebkitMaskImage: FEATHER_MASK, maskComposite: 'intersect', WebkitMaskComposite: 'source-in' };
const DESK_SPOTS = [
  { x: 22, y: 18, w: 23, h: 49 },     // cup
  { x: 51.5, y: 20, w: 24.5, h: 44 }, // tapas sign
  { x: 1, y: 50, w: 20.5, h: 40 },    // napkin (the coasters sit under the side panel)
  { x: 51, y: 74.5, w: 20.5, h: 13 }, // sugar sachet
]
// Flagship work leads; the older projects stay out of the hero.
const LEAD = ['tabletop-creator', 'vanguard-campaign', 'creator-pro-assets', 'teros-motion', 'conef-2025', 'techflow-web', 'luxe-wear-launch', 'templum-social', 'zonely', 'finanzas'];
const order = (projects: Project[]) => [...projects].sort((a, b) => (LEAD.indexOf(a.id) + 1 || 99) - (LEAD.indexOf(b.id) + 1 || 99));
const lead = (projects: Project[]) => order(projects).filter((p) => LEAD.includes(p.id));
type Spot = { x: number; y: number; w: number; h: number };

// Background maths so an element shows exactly that part of the picture.
const cropStyle = (src: string, b: Spot): React.CSSProperties => ({
  backgroundImage: `url(${src})`,
  backgroundRepeat: 'no-repeat',
  backgroundSize: `${(100 / b.w) * 100}% ${(100 / b.h) * 100}%`,
  backgroundPosition: `${b.w >= 100 ? 0 : (b.x / (100 - b.w)) * 100}% ${b.h >= 100 ? 0 : (b.y / (100 - b.h)) * 100}%`,
});

/* Scene that always covers its box while keeping the 1.6 ratio, so % boxes stay on target. */
function CoverScene({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 ${className}`} style={{ width: 'max(100%, 160svh)', aspectRatio: '1.6', minWidth: '100%' }}>
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero: an endless, draggable map of the work                        */
/* ------------------------------------------------------------------ */

const COLS = 7;
const ROWS = 5;
const CANVAS_W = COLS * 440;
const CANVAS_H = ROWS * 430;

type Cell = { p: CanvasItem; x: number; y: number; w: number; video?: string };

// El mapa enseña 20 proyectos: los 6 primeros de LEAD siempre, y 14 que rotan en cada visita.
const FIXED = 6;
const ROTATING = 14;
const SEEN_KEY = 'hero-vistos';
// Vive en memoria: al volver de un proyecto sale el mismo mapa; al recargar o volver otro día, otro.
let visitPick: string[] | null = null;

// Primero lo que esta persona no ha visto (al azar); después, lo que vio hace más tiempo.
function pickRotating(ids: string[]): string[] {
  if (typeof window === 'undefined') return ids.slice(0, ROTATING);
  if (visitPick) return visitPick;
  let seen: string[] = [];
  try {
    const saved = JSON.parse(localStorage.getItem(SEEN_KEY) ?? '[]');
    if (Array.isArray(saved)) seen = saved.filter((id) => ids.includes(id));
  } catch { /* sin almacenamiento: sale al azar */ }
  const fresh = ids.filter((id) => !seen.includes(id));
  for (let i = fresh.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [fresh[i], fresh[j]] = [fresh[j], fresh[i]];
  }
  visitPick = [...fresh, ...seen].slice(0, ROTATING);
  try {
    localStorage.setItem(SEEN_KEY, JSON.stringify([...seen.filter((id) => !visitPick!.includes(id)), ...visitPick]));
  } catch { /* modo privado */ }
  return visitPick;
}

// Los fijos van primero en la lista; los rotativos, detrás.
function heroItems(clients: Project[], es: boolean): CanvasItem[] {
  const own: CanvasItem[] = clients.map((p) => ({ ...p, preview: PROJECT_PREVIEWS[p.id] }));
  const concepts: CanvasItem[] = CONCEPT_INDEX.map((c) => ({
    id: c.id, project: c.name, category: es ? c.category.es : c.category.en,
    client: es ? 'Proyecto conceptual' : 'Concept project', year: '', concept: true,
    image: `/conceptuales/${c.id}/portada-800.webp`,
    preview: c.preview && `/conceptuales/${c.id}/avance.mp4`,
  }));
  const pool = [...own.slice(FIXED), ...concepts];
  const byId = new Map(pool.map((p) => [p.id, p]));
  return [...own.slice(0, FIXED), ...pickRotating(pool.map((p) => p.id)).map((id) => byId.get(id)!)];
}

type Slot = { x: number; y: number; w: number };
// Jittered grid: scattered but never overlapping. The plane repeats in every direction.
const SLOTS: Slot[] = (() => {
  const cellW = CANVAS_W / COLS, cellH = CANVAS_H / ROWS;
  let seed = 7;
  const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
  const slots: Slot[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (rnd() < 0.12) continue;
      const w = 210 + Math.round(rnd() * 150);
      slots.push({ w, x: c * cellW + rnd() * (cellW - w - 40) + 20, y: r * cellH + rnd() * (cellH - w * 0.75 - 60) + 40 });
    }
  }
  return slots;
})();

// Margen por el que las tarjetas salen de pantalla antes de dar la vuelta.
const WRAP = 400;
// Veces que se repite el plano a lo ancho y a lo alto: 1 × 1 salvo en pantallas enormes.
const planeRepeat = (el: HTMLElement) => {
  const z = el.clientWidth < 640 ? 0.6 : 1;
  return {
    nx: Math.max(1, Math.ceil((el.clientWidth / z + WRAP) / CANVAS_W)),
    ny: Math.max(1, Math.ceil((el.clientHeight / z + WRAP) / CANVAS_H)),
  };
};
// Zona que se ve al entrar, por encima del titular.
const ENTRY = { x: 1600, y: 700 };

function useCanvasLayout(projects: CanvasItem[], nx: number, ny: number) {
  return useMemo(() => {
    const planeW = CANVAS_W * nx, planeH = CANVAS_H * ny;
    // Distancia en pantallas (más anchas que altas), contando que el plano da la vuelta.
    const distance = (a: { x: number; y: number }, b: { x: number; y: number }) => {
      const dx = Math.abs(a.x - b.x), dy = Math.abs(a.y - b.y);
      return Math.hypot(Math.min(dx, planeW - dx) / 16, Math.min(dy, planeH - dy) / 9);
    };
    const slots: Slot[] = [];
    for (let r = 0; r < ny; r++) for (let c = 0; c < nx; c++) {
      for (const slot of SLOTS) slots.push({ ...slot, x: slot.x + c * CANVAS_W, y: slot.y + r * CANVAS_H });
    }
    slots.sort((a, b) => distance(a, ENTRY) - distance(b, ENTRY));
    const cards: Cell[] = projects.slice(0, slots.length).map((p, i) => ({ ...slots[i], p, video: p.preview }));
    // Los huecos que sobran repiten proyecto, lo más lejos posible de sus otras copias y sin vídeo.
    let pending: CanvasItem[] = [];
    for (const slot of slots.slice(cards.length)) {
      if (!pending.length) pending = [...projects];
      const gap = (p: CanvasItem) => Math.min(...cards.filter((c) => c.p.id === p.id).map((c) => distance(c, slot)));
      const far = pending.reduce((best, p) => (gap(p) > gap(best) ? p : best));
      pending.splice(pending.indexOf(far), 1);
      cards.push({ ...slot, p: far });
    }
    return cards;
  }, [projects, nx, ny]);
}

// Pieces inside each cover (in % of the image), framed on hover.
const CARD_SPOTS: Record<string, Spot[]> = {
  'tabletop-creator': [{ x: 8, y: 22, w: 15, h: 60 }, { x: 30, y: 20, w: 44, h: 44 }, { x: 74, y: 30, w: 18, h: 56 }],
  'vanguard-campaign': [{ x: 43.5, y: 29, w: 13, h: 13 }, { x: 43.5, y: 42, w: 13, h: 18 }],
  'creator-pro-assets': [{ x: 0, y: 8, w: 19, h: 54 }, { x: 21, y: 15, w: 31, h: 36 }, { x: 55, y: 5, w: 31, h: 89 }],
  'teros-motion': [{ x: 8, y: 9, w: 32, h: 47 }, { x: 42, y: 8, w: 21, h: 33 }, { x: 20, y: 61, w: 72, h: 24 }],
  'conef-2025': [{ x: 30, y: 18, w: 34, h: 62 }, { x: 80, y: 78, w: 18, h: 20 }],
  'techflow-web': [{ x: 6, y: 30, w: 45, h: 32 }, { x: 59, y: 22, w: 40, h: 72 }],
  'luxe-wear-launch': [{ x: 0, y: 0, w: 30, h: 30 }, { x: 60, y: 5, w: 40, h: 30 }, { x: 63, y: 42, w: 37, h: 31 }],
  'templum-social': [{ x: 19, y: 20, w: 22, h: 60 }, { x: 41, y: 12, w: 20, h: 68 }, { x: 61, y: 20, w: 19, h: 60 }],
};

// Timecode instead of map coordinates: every card sits somewhere in the reel.
const timecode = (i: number) => {
  const f = (i * 137) % 25, s = (i * 53) % 60, m = Math.floor((i * 7) / 3) % 60;
  return `TC 00:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
};

const FloatingCard = memo(function FloatingCard({ c, i, onHover }: { c: Cell; i: number; onHover: (i: number | null) => void }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()), { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <div className="fcard" data-card-i={i} style={{ width: c.w }}
      onPointerEnter={(e) => e.pointerType === 'mouse' && onHover(i)} onPointerLeave={() => onHover(null)}>
      <div className="flex gap-[3px]">
        <span className="chip">{shortCat(c.p.category)}</span>
        <span className={`chip ${c.p.concept ? 'chip-ghost' : ''}`}>{c.p.client}</span>
      </div>
      <Link to={`/${c.p.concept ? 'concept' : 'project'}/${c.p.id}`} draggable={false} className="block fcard-box" onClick={(e) => (window as any).__frDragged && e.preventDefault()}>
        <div className="fcard-media">
          {c.video ? (
            <video ref={videoRef} src={c.video} poster={webp(c.p.image)} muted loop playsInline preload="none" />
          ) : (
            <img src={webp(c.p.image)} alt={c.p.project} loading="lazy" draggable={false} />
          )}
          {/* Only on still covers: over a playing clip the boxes would point at nothing. */}
          {!c.video && CARD_SPOTS[c.p.id]?.map((b, k) => (
            <span key={k} className="fspot" style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, transitionDelay: `${k * 70}ms` }} />
          ))}
        </div>
        <div className="flex items-center justify-between pt-2 text-[12px]">
          <span className="truncate">{c.p.project}</span>
          <ArrowUpRight size={13} className="shrink-0 text-[var(--muted)]" />
        </div>
      </Link>
    </div>
  );
});

function Hero({ projects, ready }: { projects: Project[]; ready: boolean }) {
  const { content, language } = useLanguage();
  const t = content.frontier;
  const [{ nx, ny }, setRepeat] = useState({ nx: 1, ny: 1 });
  const cards = useCanvasLayout(useMemo(() => heroItems(lead(projects), language === 'es'), [projects, language]), nx, ny);
  const stage = useRef<HTMLDivElement>(null);
  const plane = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const hovered = useRef<number | null>(null);
  const [tipCard, setTipCard] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);
  const st = useRef({ ox: -CANVAS_W * 0.32, oy: -CANVAS_H * 0.18, vx: 0, vy: 0, fx: 0, fy: 0, speed: 16, down: false, lx: 0, ly: 0, lt: 0, moved: 0, mx: -1, my: -1 });

  // El plano crece si la ventana es más grande que él, para que nunca queden huecos.
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const measure = () => {
      const next = planeRepeat(el);
      setRepeat((now) => (now.nx === next.nx && now.ny === next.ny ? now : next));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => { world.hero = stage.current; return () => { world.hero = null; }; }, []);

  useEffect(() => {
    const s = st.current;
    const el = stage.current;
    if (!el) return;
    const still = reduceMotion();
    const phone = el.clientWidth < 640;
    const z = phone ? 0.6 : 1;
    const planeW = CANVAS_W * nx, planeH = CANVAS_H * ny;
    let raf = 0, last = performance.now();
    const mod = (v: number, m: number) => ((v % m) + m) % m;
    const nodes = () => [...(plane.current?.querySelectorAll<HTMLElement>('[data-card-i]') ?? [])];
    let els = nodes();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // Ambient drift slows right down while a card is hovered, like the original map.
      const target = hovered.current !== null ? 2 : 16;
      s.speed += (target - s.speed) * Math.min(1, dt * 4);
      if (!s.down) {
        const k = Math.exp(-dt * 4);
        s.ox += (still ? 0 : -s.speed * dt) + s.fx * dt;
        s.oy += (still ? 0 : -s.speed * 0.45 * dt) + s.fy * dt;
        s.fx *= k; s.fy *= k;
      }
      world.panX = s.ox * z; world.panY = s.oy * z;
      if (els.length !== cards.length) els = nodes();
      const W = el.clientWidth / z, H = el.clientHeight / z;
      for (const n of els) {
        const c = cards[Number(n.dataset.cardI)];
        // Wrap every card around the plane so the canvas never ends.
        const x = mod(c.x + s.ox + WRAP, planeW) - WRAP;
        const y = mod(c.y + s.oy + WRAP, planeH) - WRAP;
        const visible = x > -c.w - 40 && x < W + 40 && y > -c.w && y < H + 40;
        n.style.transform = `translate3d(${x * z}px, ${y * z}px, 0) scale(${z})`;
        n.style.visibility = visible ? 'visible' : 'hidden';
      }
      if (tip.current && s.mx >= 0) {
        tip.current.style.transform = `translate3d(${s.mx + 18}px, ${s.my + 18}px, 0)`;
      }
      raf = requestAnimationFrame(tick);
    };
    // Colocadas desde el primer momento, para que nunca se vean apiladas en la esquina.
    tick(last);
    // Fuera de pantalla el mapa se para; al volver sigue donde estaba.
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (!e.isIntersecting) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    });
    io.observe(el);

    const down = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return; // touch scrolls the page
      s.down = true; s.moved = 0; s.fx = s.fy = 0; s.lx = e.clientX; s.ly = e.clientY; s.lt = performance.now();
      (window as any).__frDragged = false;
    };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      s.mx = e.clientX - r.left; s.my = e.clientY - r.top;
      if (!s.down) return;
      const now = performance.now(), dx = e.clientX - s.lx, dy = e.clientY - s.ly, dtm = Math.max(1, now - s.lt);
      s.ox += dx / z; s.oy += dy / z;
      s.vx = s.vx * 0.6 + (dx / dtm) * 0.4 * 1000; s.vy = s.vy * 0.6 + (dy / dtm) * 0.4 * 1000;
      s.lx = e.clientX; s.ly = e.clientY; s.lt = now;
      s.moved += Math.abs(dx) + Math.abs(dy);
      if (s.moved > 6) { (window as any).__frDragged = true; setDragging(true); }
    };
    const up = () => {
      if (!s.down) return;
      s.down = false;
      // Throw: keep the release velocity and let it ease out.
      s.fx = Math.max(-2400, Math.min(2400, s.vx)) / z; s.fy = Math.max(-2400, Math.min(2400, s.vy)) / z;
      s.vx = s.vy = 0;
      setDragging(false);
      setTimeout(() => ((window as any).__frDragged = false), 0);
    };
    const leave = () => { s.mx = -1; };
    el.addEventListener('pointerdown', down);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    el.addEventListener('pointerleave', leave);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener('pointerdown', down);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      el.removeEventListener('pointerleave', leave);
    };
  }, [cards, ready, nx, ny]);

  const onHover = useCallback((i: number | null) => { hovered.current = i; setTipCard(i); }, []);
  const hc = tipCard !== null ? cards[tipCard] : null;

  return (
    <section ref={stage} className={`relative h-[100svh] min-h-[640px] overflow-hidden grid-bg select-none ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}>
      <div ref={plane} className="absolute inset-0">
        {ready && cards.map((c, i) => (
          <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.6, delay: 0.04 * (i % 12) }}>
            <FloatingCard c={c} i={i} onHover={onHover} />
          </motion.div>
        ))}
      </div>

      {/* Cursor label: project info on hover, live position while dragging */}
      <div ref={tip} className="pointer-events-none absolute left-0 top-0 z-[5] hidden md:block">
        {hc && !dragging && (
          <div className="bg-[var(--bg)] px-3 py-2 shadow-[inset_0_0_0_1px_var(--ink)] max-w-[260px]">
            <b className="block font-serif italic font-medium text-[17px] leading-tight">{hc.p.project}</b>
            <span className="mt-1 flex gap-3 text-[12px]"><span>{hc.p.category}</span><span className="text-[var(--muted)]">{hc.p.concept ? hc.p.client : hc.p.year}</span></span>
            <span className="mono mt-1.5 block text-[9.5px] text-[var(--soft)]">{timecode(tipCard ?? 0)}  {t.tip.open}</span>
          </div>
        )}
      </div>

      {/* Readability wash behind the headline */}
      <div className="pointer-events-none absolute inset-0 z-[3]" style={{ background: 'linear-gradient(to top, #f4f4f2 6%, rgba(244,244,242,.86) 28%, rgba(244,244,242,0) 58%)' }} />

      <div className="absolute inset-x-0 bottom-0 z-[4] pointer-events-none">
        <div className="px-5 lg:px-10 pb-6">
          <div data-quiet className="inline-block">
            <motion.h1 initial={{ y: 20 }} animate={ready ? { y: 0 } : {}} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="text-[42px] sm:text-[56px] lg:text-[68px] leading-[1.04] font-[300] tracking-[-0.035em] max-w-[13ch]">
              {t.heroTitleA} <span className="text-[var(--blue)]">{t.heroTitleB}</span>
            </motion.h1>
            <p
              className="mt-5 max-w-[42ch] text-[16px] lg:text-[17px] leading-[1.45] text-[var(--muted)]">
              {t.heroSub}
            </p>
            <motion.div initial={{ opacity: 0 }} animate={ready ? { opacity: 1 } : {}} transition={{ delay: 0.25 }} className="mt-6 pointer-events-auto">
              <a href="#work" className="btn btn-dark">{t.heroCta}</a>
            </motion.div>
          </div>
          <div data-quiet className="mt-8 flex items-center justify-between mono text-[10px] text-[var(--muted)]">
            <span>© 2026 DENIS ALEXANDRESCU</span>
            <span>{t.based}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Showreel panel with tabs                                           */
/* ------------------------------------------------------------------ */

const REELS = [
  { src: '/showreel/showreel-v6.mp4', av1: '/showreel/showreel-v6-av1.mp4', poster: '/showreel/showreel-v6-poster.webp', fit: 'cover' },
  { src: '/projects/tabletop-creator/trailer.mp4', poster: '/projects/tabletop-creator/trailer.jpg', fit: 'cover' },
  { src: '/projects/teros-motion/delegation-flow-loop.mp4', poster: '/projects/teros-motion/delegation-flow-loop.jpg', fit: 'contain' },
] as const;

function Reel() {
  const { content } = useLanguage();
  const t = content.frontier.reel;
  const tab = 0; // solo el showreel: sin pestañas para elegir otros vídeos
  const [muted, setMuted] = useState(true);
  const [playing, setPlaying] = useState(false);
  const v = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const el = v.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.play().then(() => setPlaying(true)).catch(() => {}) : el.pause()), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, [tab]);

  const reel = REELS[tab];
  return (
    // Oscuro = ver trabajo: el reel abre el bloque negro que sigue con la línea de tiempo del montaje
    <section id="reel" data-quiet className="relative z-[1] mt-24 lg:mt-32 bg-[#0a0a0a] text-white pt-20 lg:pt-28 pb-20 lg:pb-28">
     <div className="wrap">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="!text-white text-[36px] lg:text-[44px] font-[300] leading-none">{t.title}</h2>
          <p className="mt-3 text-white/60 max-w-[52ch]">{t.subtitle}</p>
        </div>
      </div>

      <div className="sq mt-6 rounded-[22px] bg-[#151517] p-3 lg:p-5 ring-1 ring-white/[0.08]">
        <div className="flex items-center justify-between px-1 pb-3 lg:pb-4">
          <span className="flex items-center gap-2 text-[15px] font-semibold tracking-[-0.03em]">
            <span className="sq h-5 w-5 rounded-[5px] bg-[var(--blue)]" /> DENIS.A
          </span>
          <span className="text-[11px] leading-tight text-right text-white/50">{content.frontier.brandSub}</span>
        </div>
        <div className="sq relative aspect-video overflow-hidden rounded-[14px] bg-[#0a0a0a]">
          <AnimatePresence mode="wait">
            <motion.video
              key={reel.src}
              ref={v}
              poster={reel.poster}
              muted={muted}
              loop
              playsInline
              preload="metadata"
              className="absolute inset-0 h-full w-full"
              style={{ objectFit: reel.fit }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onPlay={() => setPlaying(true)}
              onPause={() => setPlaying(false)}
            >
              {'av1' in reel && <source src={reel.av1} type='video/mp4; codecs="av01.0.08M.10"' />}
              <source src={reel.src} type="video/mp4" />
            </motion.video>
          </AnimatePresence>
          {!playing && (
            <button type="button" aria-label={`Play: ${t.title}`} onClick={() => v.current?.play()} className="absolute inset-0 grid place-items-center">
              <span className="grid h-16 w-16 place-items-center rounded-full bg-white text-black"><Play size={22} className="fill-current ml-1" /></span>
            </button>
          )}
          <button type="button" onClick={() => setMuted((m) => !m)} className="btn btn-light !h-9 !px-3 !text-[12px] absolute right-3 bottom-3">
            {muted ? <VolumeX size={14} /> : <Volume2 size={14} />} {muted ? t.sound : t.mute}
          </button>
          <span className="chip absolute left-3 top-3">{t.tabs[tab]}</span>
        </div>
      </div>
     </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Specimen: grayscale image with colour boxes wired to disciplines   */
/* ------------------------------------------------------------------ */

function RevealBox({ src, b, label, index, show }: { src: string; b: Spot; label: string; index: number; show: boolean }) {
  return (
    <motion.div className="reveal" data-box={index}
      style={{ left: `${b.x}%`, top: `${b.y}%`, width: `${b.w}%`, height: `${b.h}%`, ...cropStyle(src, b) }}
      initial={false}
      animate={show ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.92 }}
      transition={{ duration: 0.45, delay: show ? index * 0.12 : 0, ease: [0.16, 1, 0.3, 1] }}>
      <span className="chip">{String(index + 1).padStart(2, '0')} {label}</span>
    </motion.div>
  );
}

function Wires({ host, from, to, show }: { host: React.RefObject<HTMLElement | null>; from: string; to: string; show: boolean }) {
  // Elbow lines from each box to its card, recomputed on resize and scroll.
  const [paths, setPaths] = useState<string[]>([]);
  useLayoutEffect(() => {
    const calc = () => {
      const h = host.current;
      if (!h) return;
      const hr = h.getBoundingClientRect();
      const a = [...h.querySelectorAll<HTMLElement>(from)];
      const b = [...h.querySelectorAll<HTMLElement>(to)];
      setPaths(a.slice(0, b.length).map((el, i) => {
        const r1 = el.getBoundingClientRect(), r2 = b[i].getBoundingClientRect();
        const x1 = r1.right - hr.left, y1 = r1.top + r1.height / 2 - hr.top;
        const x2 = r2.left - hr.left, y2 = r2.top + r2.height / 2 - hr.top;
        const mx = Math.max(x1 + 16, x2 - 28 - i * 10);
        return `M${x1},${y1} H${mx} V${y2} H${x2}`;
      }));
    };
    calc();
    const ro = new ResizeObserver(calc);
    if (host.current) ro.observe(host.current);
    const id = setInterval(calc, 600);
    return () => { ro.disconnect(); clearInterval(id); };
  }, [host, from, to]);
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full overflow-visible hidden md:block" aria-hidden>
      {paths.map((d, i) => (
        <motion.path key={i} d={d} fill="none" stroke="var(--blue)" strokeWidth={1}
          initial={false} animate={{ pathLength: show ? 1 : 0, opacity: show ? 1 : 0 }}
          transition={{ duration: 0.8, delay: 0.5 + 0.12 * i, ease: [0.65, 0, 0.35, 1] }} />
      ))}
    </svg>
  );
}

// Cuatro clips de HyperFrames (anna-cuatro-decisiones), uno por decisión.
// El póster es el fotograma final: se ve sin movimiento reducido o antes de llegar a la sección.
const ANNA_CLIPS: { poster: string; video?: string }[] = [
  { poster: '/frontier/anna/01-color.webp', video: '/frontier/anna/01-color.mp4' },
  { poster: '/frontier/anna/02-tipografia-v2.webp', video: '/frontier/anna/02-tipografia-v2.mp4' },
  { poster: '/frontier/anna/03-simbolo.webp', video: '/frontier/anna/03-simbolo.mp4' },
  { poster: '/frontier/anna/04-voz.webp', video: '/frontier/anna/04-voz.mp4' },
];
const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const HOLD_MS = 1400;   // lo que se queda quieto el final de un clip antes de pasar al siguiente
const POSTER_MS = 4200; // sin vídeo, cuánto dura cada decisión

function Specimen() {
  const { content } = useLanguage();
  const t = content.frontier.specimen;
  const host = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  const [active, setActive] = useState(0);
  const [auto, setAuto] = useState(true); // al elegir una a mano deja de avanzar sola
  const [ended, setEnded] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.35 });
    if (host.current) io.observe(host.current);
    return () => io.disconnect();
  }, []);
  const clip = ANNA_CLIPS[active];
  const playing = !!clip.video && inView && !reducedMotion();
  useEffect(() => { setEnded(false); }, [active]);
  // Avance: con vídeo, al acabar y tras una pausa; con póster, por tiempo
  useEffect(() => {
    if (!inView || !auto) return;
    if (playing && !ended) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % ANNA_CLIPS.length), playing ? HOLD_MS : POSTER_MS);
    return () => clearTimeout(id);
  }, [inView, auto, ended, active, playing]);
  const pick = (i: number) => { setAuto(false); setActive(i); };

  return (
    <section id="approach" className="wrap pt-28 lg:pt-40">
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-8">
        <div data-quiet className="lg:col-span-4 self-start">
          <h2 className="text-[34px] lg:text-[40px] font-[400] leading-[1.08]">{t.title}</h2>
          {t.body.map((p: string) => (
            <p key={p} className="mt-5 text-[16px] leading-[1.55] text-[var(--muted)] max-w-[44ch]">{p}</p>
          ))}
          <Link to="/project/creator-pro-assets" className="mt-6 inline-flex items-center gap-1 text-[14px] text-[var(--blue)]">{t.link} <ArrowUpRight size={14} /></Link>
        </div>

        {/* Cada decisión se ve en movimiento: una activa, su clip suena (sin sonido) y el resto espera */}
        <div ref={host} data-quiet className="lg:col-span-8 grid grid-cols-1 md:grid-cols-[1fr_230px] gap-5 md:gap-6 items-center">
          <div className="sq relative overflow-hidden rounded-[14px] bg-white shadow-[inset_0_0_0_1px_var(--line)]" style={{ aspectRatio: '1.6' }}>
            {ANNA_CLIPS.map((c, i) => (
              <img key={c.poster} src={c.poster} alt={i === active ? `${t.alt}: ${t.disciplines[i].t}` : ''} aria-hidden={i !== active}
                className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${i === active && !playing ? 'opacity-100' : 'opacity-0'}`} />
            ))}
            {/* El clip empieza en blanco o en su primer estado: sin póster encima para no enseñar el final antes de tiempo */}
            {playing && (
              <video key={clip.video} src={clip.video} muted playsInline autoPlay preload="auto"
                onEnded={() => setEnded(true)} className="absolute inset-0 h-full w-full object-cover" />
            )}
          </div>
          <div className="flex flex-col gap-2 md:gap-3">
            {t.disciplines.map((d: { k: string; t: string; d: string }, i: number) => (
              <button key={d.k} type="button" onClick={() => pick(i)} aria-pressed={i === active}
                className={`sq text-left rounded-[14px] bg-white px-5 py-4 transition-[opacity,box-shadow] duration-300 ${i === active
                  ? 'opacity-100 shadow-[inset_0_0_0_1.5px_var(--blue)]'
                  : 'opacity-55 hover:opacity-90 shadow-[inset_0_0_0_1px_var(--line)]'}`}>
                <span className="mono text-[10px] text-[var(--blue)]">{d.k}</span>
                <div className="text-[20px] leading-tight tracking-[-0.02em]">{d.t}</div>
                <p className={`mt-1 text-[12.5px] leading-snug text-[var(--muted)] ${i === active ? '' : 'hidden md:block'}`}>{d.d}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Selected work gallery                                              */
/* ------------------------------------------------------------------ */

// Solo los tres primeros de LEAD; el resto vive en /archive.
const FEATURED = 3;
// Posición de la primera tarjeta cuando el carrusel está al principio (incluye el margen lateral)
const kidsLeft = (el: HTMLElement) => (el.children[0] as HTMLElement).offsetLeft;

function Work({ projects }: { projects: Project[] }) {
  const { content } = useLanguage();
  const t = content.frontier.work;
  const featured = projects.slice(0, FEATURED);
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const slides = featured.length + 1; // la última es "ver todos"

  // Va a la tarjeta anterior o siguiente según dónde está el scroll de verdad:
  // al final la última tarjeta no llega al borde y el índice no basta para volver.
  const go = (dir: -1 | 1) => {
    const el = track.current;
    if (!el) return;
    const o = kidsLeft(el), x = el.scrollLeft;
    const max = el.scrollWidth - el.clientWidth;
    const stops = ([...el.children] as HTMLElement[]).map((k) => Math.min(max, k.offsetLeft - o));
    const next = dir > 0 ? stops.find((v) => v > x + 4) : [...stops].reverse().find((v) => v < x - 4);
    if (next !== undefined) el.scrollTo({ left: next, behavior: 'smooth' });
  };
  const onScroll = () => {
    const el = track.current;
    if (!el) return;
    const kids = [...el.children] as HTMLElement[];
    const x = el.scrollLeft;
    let best = 0;
    const o = kidsLeft(el);
    kids.forEach((k, i) => { if (Math.abs(k.offsetLeft - o - x) < Math.abs(kids[best].offsetLeft - o - x)) best = i; });
    // Al final del todo la última tarjeta no llega al borde izquierdo: cuenta como activa
    if (x >= el.scrollWidth - el.clientWidth - 4) best = kids.length - 1;
    setActive(best);
  };

  return (
    <section id="work" className="pt-28 lg:pt-40">
      <div data-quiet className="wrap flex items-end justify-between gap-6">
        <div>
          <h2 className="text-[36px] lg:text-[44px] font-[300] leading-none">{t.title}</h2>
          <p className="mt-3 text-[var(--muted)] max-w-[52ch]">{t.subtitle}</p>
        </div>
        <div className="hidden sm:flex shrink-0 items-center gap-2">
          <button type="button" aria-label={t.prev} onClick={() => go(-1)} disabled={active === 0}
            className="btn btn-light !h-11 !w-11 !px-0 justify-center disabled:opacity-35"><ArrowLeft size={18} /></button>
          <button type="button" aria-label={t.next} onClick={() => go(1)} disabled={active === slides - 1}
            className="btn btn-light !h-11 !w-11 !px-0 justify-center disabled:opacity-35"><ArrowRight size={18} /></button>
          <Link to="/archive" className="btn btn-light">{t.viewAll}</Link>
        </div>
      </div>

      {/* Carrusel: un proyecto grande y el siguiente asomando; se arrastra, se desliza o con las flechas */}
      <div data-quiet ref={track} onScroll={onScroll}
        style={{ paddingInline: 'var(--edge)', scrollPaddingInline: 'var(--edge)', ['--edge' as string]: 'max(var(--pad), calc((100vw - 1360px) / 2 + var(--pad)))' }}
        className="[--pad:24px] lg:[--pad:40px] mt-8 flex snap-x snap-mandatory gap-3 lg:gap-4 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {featured.map((p, i) => (
          <Link key={p.id} to={`/project/${p.id}`}
            className="group sq snap-start shrink-0 w-[88%] md:w-[74%] lg:w-[68%] rounded-[18px] bg-white p-2.5 lg:p-3 shadow-[inset_0_0_0_1px_transparent] hover:shadow-[inset_0_0_0_1.5px_var(--blue)] transition-shadow">
            <div className="sq relative aspect-[16/10] lg:aspect-[16/9] overflow-hidden rounded-[12px] bg-[#e8e8e6]">
              <img src={webp(p.image, 1600)} srcSet={cardWebpSrcSet(p.image)} sizes="(min-width: 1024px) 68vw, 88vw" alt={`${p.project}, ${p.category.toLowerCase()}`} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
              {PROJECT_PREVIEWS[p.id] && (
                <FeaturedPreview src={PROJECT_PREVIEWS[p.id]} on={active === i} />
              )}
            </div>
            <div className="flex items-end justify-between gap-4 px-1.5 pt-4 pb-1.5">
              <div className="min-w-0">
                <div className="mono text-[10px] text-[var(--muted)] flex gap-3"><span>{shortCat(p.category)}</span><span>{p.year}</span></div>
                <div className="mt-1.5 text-[22px] lg:text-[30px] leading-[1.1] tracking-[-0.02em]">{p.project}</div>
                {p.client !== p.project && <div className="mt-1 text-[14px] text-[var(--muted)] truncate">{p.client}</div>}
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#efefec] transition-colors group-hover:bg-[var(--blue)] group-hover:text-white">
                <ArrowUpRight size={18} />
              </span>
            </div>
          </Link>
        ))}
        <Link to="/archive"
          className="group sq snap-start shrink-0 w-[60%] md:w-[34%] lg:w-[26%] rounded-[18px] bg-[#0a0a0a] text-white p-6 lg:p-8 flex flex-col justify-between">
          <span className="mono text-[10px] text-white/50">{t.archiveTag}</span>
          <span>
            <span className="block text-[26px] lg:text-[34px] leading-[1.05] tracking-[-0.02em]">{t.viewAllLong}</span>
            <span className="mt-5 inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--blue)] transition-transform group-hover:translate-x-1"><ArrowRight size={18} /></span>
          </span>
        </Link>
      </div>

      <div className="wrap mt-4 flex items-center justify-between gap-4">
        <div className="flex items-center gap-1.5" aria-hidden>
          {Array.from({ length: slides }, (_, i) => (
            <span key={i} className={`h-1 rounded-full transition-all duration-300 ${i === active ? 'w-8 bg-[var(--ink)]' : 'w-3 bg-black/15'}`} />
          ))}
        </div>
        <span className="sm:hidden"><Link to="/archive" className="btn btn-light">{t.viewAll}</Link></span>
      </div>
    </section>
  );
}

// El vídeo del proyecto activo se reproduce solo; los demás se quedan en su imagen.
function FeaturedPreview({ src, on }: { src: string; on: boolean }) {
  const v = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const el = v.current;
    if (!el) return;
    if (!on) { el.pause(); return; }
    // Solo se descarga cuando la galería está a punto de verse
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? el.play().catch(() => {}) : el.pause()), { rootMargin: '200px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [on]);
  return (
    <video ref={v} src={src} muted loop playsInline preload="none"
      className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-0'}`} />
  );
}

/* ------------------------------------------------------------------ */
/* Nothing here is decoration: pinned still life, boxes reveal the     */
/* real project behind each object                                     */
/* ------------------------------------------------------------------ */

function Deconstruct() {
  const { content } = useLanguage();
  const t = content.frontier.decon;
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });
  const [step, setStep] = useState(0);
  useMotionValueEvent(scrollYProgress, 'change', (p) => setStep(p < 0.08 ? 0 : p < 0.2 ? 1 : p < 0.32 ? 2 : p < 0.44 ? 3 : p < 0.56 ? 4 : 5));
  const panelX = useTransform(scrollYProgress, [0.5, 0.68], ['105%', '0%']);
  const boxes = DESK_SPOTS;
  // Phones are too narrow for the whole picture: pan across it while the boxes appear.
  const [narrow, setNarrow] = useState<{ w: number; vw: number } | null>(null);
  useEffect(() => {
    const on = () => setNarrow(window.innerWidth < 700 ? { w: window.innerHeight * 1.6, vw: window.innerWidth } : null);
    on();
    window.addEventListener('resize', on);
    return () => window.removeEventListener('resize', on);
  }, []);
  // Centre each box on screen while it's the active one.
  const centre = (b: Spot) => (narrow ? Math.min(0, Math.max(narrow.vw - narrow.w, narrow.vw / 2 - ((b.x + b.w / 2) / 100) * narrow.w)) : 0);
  const panX = useTransform(scrollYProgress, [0.1, 0.16, 0.24, 0.3, 0.36, 0.42, 0.48], boxes.flatMap((b, i) => (i === 0 ? [centre(b)] : [centre(b), centre(b)])).slice(0, 7));

  return (
    <section ref={ref} data-quiet className="relative z-[1] mt-28 lg:mt-40 h-[340vh] bg-[#0e0e0e]">
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        {(() => {
          const inner = (
            <>
              <img src={DESK} alt={t.alt} className="absolute inset-0 h-full w-full grayscale brightness-[.78] contrast-[1.08]" style={FEATHER} />
              {boxes.map((b, i) => (
                <RevealBox key={i} src={DESK} b={b} label={t.labels[i]} index={i} show={step > i} />
              ))}
            </>
          );
          return narrow ? (
            <>
              <motion.div className="absolute left-0 top-0 h-full" style={{ width: narrow.w, x: panX }}>{inner}</motion.div>
              <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(10,10,10,.85)_0%,rgba(10,10,10,0)_45%)] transition-opacity duration-500" style={{ opacity: step === 0 ? 1 : 0 }} />
              <div className="absolute left-5 top-[104px] max-w-[30ch] transition-opacity duration-500" style={{ opacity: step === 0 ? 1 : 0 }}>
                <h2 className="!text-white text-[34px] font-[300] leading-[1.02]">{t.title}</h2>
                <p className="mt-3 text-white/75">{t.subtitle}</p>
              </div>
            </>
          ) : (
            // Desktop: title on its own strip, the whole picture fitted below it (its black edges melt into the section).
            <div className="absolute inset-0 flex flex-col pt-[100px] pb-10">
              <div className="flex items-end justify-between gap-10 px-10 pb-6">
                <h2 className="!text-white text-[46px] font-[300] leading-[1.02]">{t.title}</h2>
                <p className="max-w-[40ch] text-white/70 pb-1">{t.subtitle}</p>
              </div>
              <div className="relative flex-1 [container-type:size]">
                <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ width: 'min(100cqw, 160cqh)', aspectRatio: '1.6' }}>{inner}</div>
              </div>
            </div>
          );
        })()}

        <motion.aside style={{ x: panelX }} className="absolute right-0 top-0 h-full w-full sm:w-[380px] bg-[var(--bg)] pt-28 px-5 flex flex-col gap-5">
          {t.cards.map((c: { tag: string; t: string; d: string; cta: string; href: string; img?: string }, i: number) => (
            <Link key={c.t} to={c.href} className="group relative block">
              <span className="chip">{c.tag}</span>
              <div className="sq flex gap-3 rounded-[12px] bg-white p-3 shadow-[inset_0_0_0_1px_var(--line)] group-hover:shadow-[inset_0_0_0_1.5px_var(--blue)] transition-shadow">
                <div className="h-[84px] w-[110px] shrink-0 bg-cover bg-center shadow-[inset_0_0_0_1.5px_var(--blue)]" style={c.img ? { backgroundImage: `url(${c.img})` } : cropStyle(DESK, boxes[i])} />
                <div className="min-w-0">
                  <div className="text-[17px] leading-tight tracking-[-0.01em]">{c.t}</div>
                  <p className="mt-1 text-[12.5px] leading-snug text-[var(--muted)]">{c.d}</p>
                  <span className="mt-2 inline-flex items-center gap-1 text-[12px] text-[var(--blue)]">{c.cta} <ArrowUpRight size={12} /></span>
                </div>
              </div>
            </Link>
          ))}
        </motion.aside>
        <div className="absolute bottom-6 left-5 lg:left-10 mono text-[10px] text-white/60">
          {String(Math.min(step, 4)).padStart(2, '0')} / 04
        </div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Drag the details: pieces of the still life you can throw around    */
/* ------------------------------------------------------------------ */

// Pieces of real projects, plus a few flowers from the still life as a quiet nod.
const CUTOUTS = [
  { src: '/frontier/lheure-logo.webp', x: 6, y: 10, w: 170 },
  { src: '/frontier/ttc-thumbs.webp', x: 66, y: 8, w: 250, frame: true },
  { src: '/frontier/teros-agent.webp', x: 80, y: 46, w: 150, frame: true },
  { src: '/frontier/bloom-0.webp', x: 36, y: 4, w: 120 },
  { src: '/frontier/anna-logo.webp', x: 8, y: 62, w: 150, card: true },
  { src: '/frontier/lheure-cards.webp', x: 58, y: 66, w: 210, frame: true },
  { src: '/frontier/carnation.webp', x: 30, y: 74, w: 90 },
  { src: '/frontier/ttc-bf.webp', x: 24, y: 30, w: 130, frame: true },
  { src: '/frontier/bloom-1.webp', x: 88, y: 12, w: 90 },
];

function DragDetails() {
  const { content } = useLanguage();
  const t = content.frontier.drag;
  const box = useRef<HTMLDivElement>(null);
  const [small, setSmall] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 640px)');
    const on = () => setSmall(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  // On phones keep fewer, smaller pieces so the headline stays readable.
  const pieces = (small
    ? CUTOUTS.filter((_, i) => [0, 2, 3, 4].includes(i)).map((c, i) => ({ ...c, w: c.w * 0.6, x: [4, 66, 62, 6][i], y: [6, 68, 6, 70][i] }))
    : CUTOUTS).map((c) => ({ ...c, label: t.labels[CUTOUTS.findIndex((o) => o.src === c.src)] }));

  return (
    <section data-quiet className="wrap relative z-[1] pt-28 lg:pt-40 pb-24">
      <div ref={box} className="sq relative h-[88svh] min-h-[620px] overflow-hidden rounded-[26px] bg-[#1a1a1a]">
        <CoverScene>
          <img src={STILL} alt="" className="absolute inset-0 h-full w-full grayscale brightness-[.55] contrast-[1.1]" />
        </CoverScene>
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(10,10,10,.45),rgba(10,10,10,.1)_70%)]" />

        {pieces.map((c, i) => (
          <motion.div key={c.src} className="cut z-10" style={{ left: `${c.x}%`, top: `${c.y}%`, width: c.w }}
            drag dragConstraints={box} dragElastic={0.15} dragTransition={{ power: 0.25, timeConstant: 220 }}
            whileDrag={{ scale: 1.06, rotate: i % 2 ? 3 : -3, zIndex: 30 }}
            initial={{ opacity: 0, scale: 0.8 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }}
            transition={{ duration: 0.5, delay: i * 0.05 }}>
            <span className="chip absolute -top-[18px] left-0">{String(101 + i).padStart(4, '0')} {c.label}</span>
            <div className={`cut-frame ${c.card ? 'sq rounded-[14px] bg-white p-3' : ''} ${c.frame ? 'sq overflow-hidden rounded-[10px]' : ''}`}>
              <img src={c.src} alt="" draggable={false} className={`block w-full pointer-events-none ${c.frame || c.card ? 'shadow-[0_14px_30px_rgba(0,0,0,.4)]' : 'drop-shadow-[0_14px_24px_rgba(0,0,0,.45)]'}`} />
            </div>
          </motion.div>
        ))}

        <div className="relative z-0 flex h-full flex-col items-center justify-center text-center px-6 pointer-events-none">
          <h2 className="!text-white text-[40px] lg:text-[56px] font-[300] leading-none">{t.title}</h2>
          <p className="mt-4 max-w-[38ch] text-white/80">{t.body}</p>
          <a href="/#contact" className="btn btn-light mt-7 pointer-events-auto relative z-20">{t.cta}</a>
        </div>
        <div className="absolute bottom-5 inset-x-0 text-center mono text-[10px] text-white/70">{t.hint}</div>
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Footer: dark perspective floor with the work sliding past          */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */

export default function Frontier() {
  const { content } = useLanguage();
  const location = useLocation();
  const projects = content.archive.projects as unknown as Project[];
  // Las tarjetas del mapa se colocan con JS: entran al montar, no van en el HTML escrito.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const [preselected, setPreselected] = useState<{ index: number; nonce: number } | null>(null);

  // A service picked on another page arrives through router state.
  useEffect(() => {
    const st = location.state as { preselectedServiceIndex?: number } | null;
    if (typeof st?.preselectedServiceIndex === 'number') setPreselected({ index: st.preselectedServiceIndex, nonce: Date.now() });
  }, [location.state]);

  const selectService = useCallback((index: number) => {
    setPreselected({ index, nonce: Date.now() });
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <>
      <SEO title={content.seo.title} description={content.seo.description} to="/" />
      <InkField passages={content.frontier.ink.passages} code={content.frontier.ink.code} />
      <div className="relative z-[1]">
        <Hero projects={projects} ready={ready} />
        <Reel />
        <Specimen />
        <EditTimeline />
        <Work projects={order(projects)} />
        {/* Propuesta 19 dic: el montaje como línea de tiempo en vez de "Del cartel al vaso" (Deconstruct sigue abajo por si se vuelve) */}
        {false && <Deconstruct />}
        {/* 19 dic: fuera la sección de detalles arrastrables; repetía el hero y el contacto (el componente sigue abajo) */}
        {false && <DragDetails />}
        <div data-quiet className="relative bg-[var(--bg)]">
          {/* Servicios y Sobre mí tienen página propia (/services, /about); aquí va la versión corta */}
          <ServicesAndAbout onSelectService={selectService} />
          <FinalCTA preselectedService={preselected} />
        </div>
      </div>
    </>
  );
}
