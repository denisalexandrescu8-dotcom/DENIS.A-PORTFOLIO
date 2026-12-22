import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useMotionValueEvent, useScroll } from 'motion/react';
import { MousePointer2 } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import WAVE from './timeline-waveform.json';
import SFX from './timeline-sfx.json';

// El showreel se monta delante de ti mientras bajas: los clips salen de la carpeta del proyecto
// y caen en la pista de vídeo, luego entran la música, los efectos y los logos, y al final el
// cabezal reproduce el montaje terminado. Todo son datos reales del showreel v6 (tramo de
// 5,58 s a 31,63 s del reel): cortes, forma de onda de la mezcla, efectos y logos.
const DUR = 26.047;
const FPS = 30;
const CLIPS = [
  { k: 'cabify', a: 0, b: 3.721 },
  { k: 'laliga', a: 3.721, b: 8.372 },
  { k: 'ciber', a: 8.372, b: 11.163 },
  { k: 'bmad', a: 11.163, b: 14.884 },
  { k: 'teros', a: 14.884, b: 17.675 },
  { k: 'ttc', a: 17.675, b: 20.93 },
  { k: 'chicle', a: 20.93, b: 23.256 },
  { k: 'servers', a: 23.256, b: DUR },
] as const;
const LOGOS = [
  { src: 'cabify-white.svg', a: 0.093, d: 1.302 },
  { src: 'laliga-fantasy.png', a: 4.186, d: 0.93 },
  { src: 'secture-white.png', a: 9.116, d: 1.302 },
  { src: 'tabletop.png', a: 17.768, d: 1.302, inv: true },
  { src: 'estirando-el-chicle-white.png', a: 21.954, d: 1.209 },
];

// Fases del scroll (0 a 1)
const PLACE0 = 0.045, PLACE_STEP = 0.063, PLACE_LEN = 0.1275; // se solapan: dos clips en el aire a la vez
// La música vuela a A1 como un clip más; los efectos llegan juntos en un solo paquete a A2
// Sin reproducción final: el montaje termina cuando caen los logos y queda completo
const MUSIC = [0.615, 0.735], FX = [0.735, 0.83], TITLES = [0.83, 0.92];
const span = (p: number, [a, b]: number[]) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const placeK = (p: number, i: number) => span(p, [PLACE0 + i * PLACE_STEP, PLACE0 + i * PLACE_STEP + PLACE_LEN]);

const tc = (t: number) => {
  const f = Math.floor(t * FPS), s = Math.floor(f / FPS);
  const p = (n: number) => String(n).padStart(2, '0');
  return `00:00:${p(s)}:${p(f % FPS)}`;
};
// Un fotograma de la tira (53 fotogramas, uno cada 0,5 s), a cualquier tamaño
const frame = (t: number) => ({
  backgroundImage: 'url(/frontier/timeline/filmstrip.jpg)',
  backgroundSize: '5300% 100%',
  backgroundPosition: `${(Math.min(52, Math.round(t / 0.5)) / 52) * 100}% 0`,
});

type Box = { x: number; y: number; w: number; h: number };

export default function EditTimeline() {
  const { content } = useLanguage();
  const t = content.frontier.timeline;
  const ref = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const a1 = useRef<HTMLDivElement>(null), a2 = useRef<HTMLDivElement>(null), v2 = useRef<HTMLDivElement>(null);
  const binAudio = useRef<(HTMLDivElement | null)[]>([]);
  const bin = useRef<(HTMLDivElement | null)[]>([]);
  const video = useRef<HTMLVideoElement>(null);
  const [p, setP] = useState(0);
  const [mt, setMt] = useState(0); // tiempo que enseña el monitor
  const [geo, setGeo] = useState<{ from: Box[]; to: Box[]; audio: { from: Box; to: Box }[] } | null>(null);

  // Posiciones de salida (carpeta) y llegada (pista V1), relativas al escenario fijo
  useLayoutEffect(() => {
    const measure = () => {
      const s = stage.current?.getBoundingClientRect(), tr = track.current?.getBoundingClientRect();
      if (!s || !tr) return;
      const rel = (r: DOMRect): Box => ({ x: r.left - s.left, y: r.top - s.top, w: r.width, h: r.height });
      setGeo({
        from: CLIPS.map((c) => {
          const el = bin.current[CLIPS.indexOf(c)];
          const r = el?.getBoundingClientRect();
          // En móvil no hay carpeta: los clips caen desde arriba de su hueco
          return r && r.width > 0 ? rel(r) : { x: tr.left - s.left + (c.a / DUR) * tr.width, y: tr.top - s.top - 170, w: 120, h: 68 };
        }),
        to: CLIPS.map((c) => ({ x: tr.left - s.left + (c.a / DUR) * tr.width + 1, y: tr.top - s.top + 3, w: ((c.b - c.a) / DUR) * tr.width - 2, h: tr.height - 6 })),
        audio: [a1, a2, v2].map((row, j) => {
          const r = row.current!.getBoundingClientRect(), b = binAudio.current[j]?.getBoundingClientRect();
          return {
            from: b && b.width > 0 ? rel(b) : { x: r.left - s.left, y: r.top - s.top - 190, w: 150, h: 40 },
            to: { x: r.left - s.left + 1, y: r.top - s.top + 2, w: r.width - 2, h: r.height - 4 },
          };
        }),
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (stage.current) ro.observe(stage.current);
    return () => ro.disconnect();
  }, []);

  // El vídeo del monitor pesa: se pide una pantalla y media antes de llegar
  const [near, setNear] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: '150% 0px' });
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, []);

  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] });

  // El monitor enseña el clip que se está colocando; en la fase final, el montaje completo
  const want = useRef(0), busy = useRef(false);
  const seek = () => {
    const v = video.current;
    if (!v || busy.current || Math.abs(v.currentTime - want.current) < 1 / FPS) return;
    busy.current = true;
    v.currentTime = want.current;
  };
  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    setP(v);
    let target: number;
    // En música, efectos y logos el monitor sigue lo que va entrando en la línea de tiempo
    if (v >= TITLES[0]) { const l = LOGOS[Math.min(LOGOS.length - 1, Math.floor(span(v, TITLES) * LOGOS.length))]; target = l.a + 0.45; }
    else if (v >= FX[0]) target = span(v, FX) * (DUR - 0.05);
    else if (v >= MUSIC[0]) target = ease(span(v, MUSIC)) * (DUR - 0.05);
    else {
      // El monitor sigue al clip más reciente que ha despegado
      let i = 0;
      for (let j = CLIPS.length - 1; j >= 0; j--) if (placeK(v, j) > 0) { i = j; break; }
      const c = CLIPS[i];
      const k = placeK(v, i);
      target = c.a + 0.3 + k * Math.min(1.6, c.b - c.a - 0.4); // el clip corre un poco mientras se arrastra
    }
    want.current = target;
    setMt(target);
    seek();
  });

  const placing = (() => { for (let i = CLIPS.length - 1; i >= 0; i--) { const k = placeK(p, i); if (k > 0 && k < 1) return i; } return -1; })();
  const placed = CLIPS.filter((_, i) => placeK(p, i) >= 1).length;
  const music = span(p, MUSIC), fx = span(p, FX), titles = span(p, TITLES);
  const signal = placing >= 0 || placed > 0;
  const phase = p >= TITLES[1] ? 'done' : p >= TITLES[0] ? 'titles' : p >= FX[0] ? 'fx' : p >= MUSIC[0] ? 'music' : signal ? 'place' : 'import';
  const current = placing >= 0 ? placing : signal ? CLIPS.findIndex((c) => mt >= c.a && mt < c.b) : -1;
  const label = current >= 0 ? t.clips[CLIPS[current].k] : null;

  return (
    <section ref={ref} data-quiet className="relative z-[1] mt-28 lg:mt-40 h-[200vh] bg-[#0a0a0a] text-white">
      <div ref={stage} className="sticky top-0 flex h-[100svh] flex-col justify-center md:justify-start overflow-hidden pt-[96px] md:pt-[118px] lg:pt-[96px] pb-5">
        <div className="flex flex-col gap-2 md:flex-row md:items-end md:justify-between md:gap-6 px-5 lg:px-10 pb-4">
          <h2 className="!text-white text-[30px] lg:text-[44px] font-[300] leading-[1.02]">{t.title}</h2>
          <p className="max-w-[42ch] text-[14px] md:text-[16px] text-white/65 md:pb-1">{t.subtitle}</p>
        </div>

        <div className="flex min-h-0 flex-col md:flex-1 md:flex-row gap-3 md:gap-4 lg:gap-5 px-5 lg:px-10">
          {/* Carpeta del proyecto: de aquí salen los clips */}
          <div className="order-2 md:order-none flex w-full md:w-[230px] lg:w-[270px] shrink-0 flex-col gap-2 md:gap-0 overflow-hidden sq rounded-[12px] bg-[#151517] ring-1 ring-white/[0.08] p-2 md:p-3">
            <div className="mono mb-3 hidden md:flex items-center justify-between text-[10px] uppercase tracking-wider text-white/45">
              <span>{t.bin}</span><span>{CLIPS.length - placed}</span>
            </div>
            <div className="grid grid-cols-8 md:grid-cols-3 gap-x-1 md:gap-x-2 gap-y-2.5 content-start">
              {CLIPS.map((c, i) => (
                <div key={c.k} className="flex flex-col gap-1 transition-opacity duration-300" style={{ opacity: placeK(p, i) > 0 ? 0.22 : 1 }}>
                  <div ref={(el) => { bin.current[i] = el; }} className="aspect-video rounded-[5px] ring-1 ring-white/10" style={frame((c.a + c.b) / 2)} />
                  <span className="hidden md:block truncate text-[9px] text-white/55">{t.clips[c.k].client}</span>
                </div>
              ))}
            </div>
            <div className="mono mb-2 mt-4 hidden md:block text-[10px] uppercase tracking-wider text-white/45">{t.audio}</div>
            <div className="flex md:flex-col gap-1 md:gap-2">
              {(['music', 'fx', 'logos'] as const).map((kind, j) => (
                <div key={kind} className="flex flex-1 md:flex-none items-center gap-2 transition-opacity duration-300" style={{ opacity: [music, fx, titles][j] > 0 ? 0.22 : 1 }}>
                  <div ref={(el) => { binAudio.current[j] = el; }} className="relative h-[20px] md:h-[26px] w-full md:w-[92px] shrink-0 overflow-hidden rounded-[5px] bg-white/[0.05] ring-1 ring-white/10"><AudioArt kind={kind} /></div>
                  <span className="hidden md:block truncate text-[9px] text-white/55">{t.audioItems[kind]}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Monitor de programa */}
          <div className="relative min-w-0 aspect-video md:aspect-auto md:flex-1 [container-type:size]">
            <div style={{ width: 'min(100cqw, 177.78cqh)' }} className="sq absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 aspect-video overflow-hidden rounded-[14px] bg-black shadow-[0_30px_90px_rgba(0,0,0,0.6)] ring-1 ring-white/10">
              <video ref={video} className="absolute inset-0 h-full w-full object-cover transition-opacity duration-300" style={{ opacity: signal ? 1 : 0 }}
                src="/frontier/timeline/reel-scrub.mp4" muted playsInline preload={near ? 'auto' : 'none'}
                onSeeked={() => { busy.current = false; seek(); }} />
              {!signal && <div className="mono absolute inset-0 grid place-items-center text-[11px] uppercase tracking-[0.2em] text-white/35">{t.noSignal}</div>}
              <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between p-3 lg:p-4">
                <motion.span key={phase} className="chip" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
                  {t.phases[phase]}
                </motion.span>
                <span className="mono rounded-[6px] bg-black/60 px-2 py-1 text-[11px] tracking-wider text-white/90">{tc(signal ? mt : 0)}</span>
              </div>
              {label && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-4 pb-3 pt-10 lg:px-5 lg:pb-4">
                  <motion.div key={CLIPS[current].k} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
                    <div className="mono text-[10px] uppercase tracking-wider text-white/55">{label.client}</div>
                    <div className="text-[17px] lg:text-[22px] leading-tight tracking-[-0.02em]">{label.t}</div>
                  </motion.div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Línea de tiempo: el montaje entero cabe a lo ancho */}
        <div className="mx-5 mt-3 md:mt-4 lg:mx-10 sq overflow-hidden rounded-[12px] bg-[#151517] ring-1 ring-white/[0.08]">
          <div className="flex">
            <div className="mono flex w-[34px] shrink-0 flex-col border-r border-white/[0.07] text-[9px] text-white/45 lg:w-[48px] lg:text-[10px]">
              <div className="h-[20px]" />
              <div className="flex h-[24px] items-center justify-center">V2</div>
              <div className="flex h-[44px] items-center justify-center lg:h-[54px]">V1</div>
              <div className="flex h-[32px] items-center justify-center">A1</div>
              <div className="flex h-[20px] items-center justify-center">A2</div>
            </div>
            <div className="relative min-w-0 flex-1 overflow-hidden">
              {/* Regla */}
              <div className="relative h-[20px] border-b border-white/[0.07]">
                {Array.from({ length: Math.ceil(DUR) }, (_, s) => (
                  <div key={s} className="absolute bottom-0" style={{ left: `${(s / DUR) * 100}%` }}>
                    <div className={`w-px bg-white/25 ${s % 5 === 0 ? 'h-[8px]' : 'h-[4px]'}`} />
                    {s % 5 === 0 && <span className="mono absolute -top-[12px] left-1 text-[9px] text-white/40">{`00:${String(s).padStart(2, '0')}`}</span>}
                  </div>
                ))}
              </div>
              {/* V2: logos de cliente, en su sitio real del montaje */}
              <div ref={v2} className="relative h-[24px]">
                {titles < 1 ? <div className="absolute inset-x-[1px] inset-y-[2px] rounded-[4px] border border-dashed border-white/[0.14]" /> : LOGOS.map((l) => {
                  const pop = span(p, [TITLES[1], TITLES[1] + 0.012]);
                  return (
                    <div key={l.src} className="absolute top-[3px] bottom-[3px] grid place-items-center rounded-[4px] bg-[var(--blue)] px-1"
                      style={{ left: `${(l.a / DUR) * 100}%`, width: `${(l.d / DUR) * 100}%`, transform: `scaleY(${pop < 1 ? 1.35 - 0.35 * pop : 1})` }}>
                      <img src={`/frontier/timeline/logos/${l.src}`} alt="" className="max-h-[11px] max-w-full object-contain" style={l.inv ? { filter: 'brightness(0) invert(1)' } : undefined} />
                    </div>
                  );
                })}
              </div>
              {/* V1: huecos de los planos; se rellenan cuando cae cada clip */}
              <div ref={track} className="relative h-[44px] lg:h-[54px]">
                {CLIPS.map((c, i) => {
                  const k = placeK(p, i);
                  return (
                    <div key={c.k} className="absolute top-[3px] bottom-[3px]" style={{ left: `calc(${(c.a / DUR) * 100}% + 1px)`, width: `calc(${((c.b - c.a) / DUR) * 100}% - 2px)` }}>
                      {k < 1 ? (
                        <div className="absolute inset-0 rounded-[4px] border border-dashed border-white/[0.14]" />
                      ) : (
                        <div className={`absolute inset-0 overflow-hidden rounded-[4px] `}>
                          <div className="absolute inset-y-0" style={{ left: `${(-c.a / (c.b - c.a)) * 100}%`, width: `${(DUR / (c.b - c.a)) * 100}%`, backgroundImage: 'url(/frontier/timeline/filmstrip.jpg)', backgroundSize: `${((53 * 0.5) / DUR) * 100}% 100%`, backgroundRepeat: 'no-repeat' }} />
                          <span className="absolute left-1 top-1 max-w-[calc(100%-8px)] truncate rounded-[3px] bg-black/65 px-1 text-[9px] leading-[13px]">{t.clips[c.k].client}</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
              {/* A1: hueco hasta que aterriza la música */}
              <div ref={a1} className="relative h-[32px]">
                {music < 1 ? <div className="absolute inset-x-[1px] inset-y-[2px] rounded-[4px] border border-dashed border-white/[0.14]" /> : (
                <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${WAVE.length} 100`} preserveAspectRatio="none" aria-hidden>
                  {WAVE.map((v: number, i: number) => (
                    <rect key={i} x={i + 0.15} width={0.7} y={50 - v * 44} height={Math.max(2, v * 88)}
                      fill="rgba(120,200,150,0.6)" />
                  ))}
                </svg>)}
              </div>
              {/* A2: los efectos aterrizan todos de golpe, cada uno en su fotograma */}
              <div ref={a2} className="relative h-[20px]">
                {fx < 1 ? <div className="absolute inset-x-[1px] inset-y-[2px] rounded-[4px] border border-dashed border-white/[0.14]" /> :
                  SFX.map((e: { t: number }, i: number) => {
                    const pop = span(p, [FX[1], FX[1] + 0.012]);
                    return <div key={i} className="absolute top-[5px] h-[10px] w-[3px] rounded-full bg-[#f2b84b]" style={{ left: `${(e.t / DUR) * 100}%`, transform: `scaleY(${pop < 1 ? 1.8 - 0.8 * pop : 1})` }} />;
                  })}
              </div>
            </div>
          </div>
        </div>

        {/* El clip en el aire, con el cursor que lo arrastra */}
        {geo && CLIPS.map((c, i) => {
          const raw = placeK(p, i);
          if (raw <= 0 || raw >= 1) return null;
          const k = ease(raw), f = geo.from[i], to = geo.to[i];
          const x = f.x + (to.x - f.x) * k, y = f.y + (to.y - f.y) * k - Math.sin(Math.PI * k) * 70;
          const w = f.w + (to.w - f.w) * k, h = f.h + (to.h - f.h) * k;
          return (
            <div key={c.k} className="pointer-events-none absolute left-0 top-0 z-20" style={{ transform: `translate(${x}px, ${y}px)` }}>
              <div className="overflow-hidden rounded-[5px] shadow-[0_18px_40px_rgba(0,0,0,0.6)] ring-2 ring-[var(--blue)]"
                style={{ width: w, height: h, transform: `rotate(${Math.sin(Math.PI * k) * -3}deg)`, ...frame((c.a + c.b) / 2) }} />
              <MousePointer2 size={20} className="absolute fill-white text-black" style={{ left: w * 0.55, top: h * 0.55 }} />
            </div>
          );
        })}
        {/* La música, los efectos y los logos, arrastrados igual que los clips */}
        {geo && ([['music', music], ['fx', fx], ['logos', titles]] as const).map(([kind, raw], j) => {
          if (raw <= 0 || raw >= 1) return null;
          const k = ease(raw), f = geo.audio[j].from, to = geo.audio[j].to;
          const x = f.x + (to.x - f.x) * k, y = f.y + (to.y - f.y) * k - Math.sin(Math.PI * k) * 70;
          const w = f.w + (to.w - f.w) * k, h = f.h + (to.h - f.h) * k;
          return (
            <div key={kind} className="pointer-events-none absolute left-0 top-0 z-20" style={{ transform: `translate(${x}px, ${y}px)` }}>
              <div className="relative overflow-hidden rounded-[5px] bg-[#1d1d20] shadow-[0_18px_40px_rgba(0,0,0,0.6)] ring-2 ring-[var(--blue)]"
                style={{ width: w, height: h, transform: `rotate(${Math.sin(Math.PI * k) * -3}deg)` }}><AudioArt kind={kind} /></div>
              <MousePointer2 size={20} className="absolute fill-white text-black" style={{ left: Math.min(w * 0.5, 140), top: h * 0.55 }} />
            </div>
          );
        })}
      </div>
    </section>
  );
}

// Miniatura de audio: la onda de la mezcla o las marcas de los efectos, a cualquier tamaño
function AudioArt({ kind }: { kind: 'music' | 'fx' | 'logos' }) {
  if (kind === 'logos') return (
    <div className="absolute inset-0">
      {LOGOS.map((l) => (
        <div key={l.src} className="absolute inset-y-[18%] grid place-items-center rounded-[3px] bg-[var(--blue)] px-0.5" style={{ left: `${(l.a / DUR) * 100}%`, width: `${Math.max(6, (l.d / DUR) * 100)}%` }}>
          <img src={`/frontier/timeline/logos/${l.src}`} alt="" className="max-h-[70%] max-w-full object-contain" style={l.inv ? { filter: 'brightness(0) invert(1)' } : undefined} />
        </div>
      ))}
    </div>
  );
  return kind === 'music' ? (
    <svg className="absolute inset-0 h-full w-full" viewBox={`0 0 ${WAVE.length} 100`} preserveAspectRatio="none" aria-hidden>
      {WAVE.map((v: number, i: number) => <rect key={i} x={i + 0.15} width={0.7} y={50 - v * 44} height={Math.max(2, v * 88)} fill="rgba(120,200,150,0.75)" />)}
    </svg>
  ) : (
    <div className="absolute inset-0">
      {SFX.map((e: { t: number }, i: number) => <div key={i} className="absolute top-1/2 h-[55%] w-[2px] -translate-y-1/2 rounded-full bg-[#f2b84b]" style={{ left: `${(e.t / DUR) * 100}%` }} />)}
    </div>
  );
}
