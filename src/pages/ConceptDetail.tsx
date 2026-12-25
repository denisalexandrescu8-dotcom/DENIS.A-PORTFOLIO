import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Play } from 'lucide-react';
import { Link } from '../components/LocalLink';
import { ConceptImage } from '../components/ConceptImage';
import SEO from '../components/SEO';
import { useLanguage } from '../context/LanguageContext';
import { CONCEPTUALES, medida } from '../content-conceptuales';
import { breadcrumbs, personRef } from '../lib/head';
import { SITE, localize } from '../lib/routes';
import NotFound from './NotFound';

const FRAME = 'relative w-full overflow-hidden rounded-2xl [corner-shape:squircle] bg-[#e9e9e6]';

// Solo se ofrece AV1 donde pesa menos que el H.264
const AV1 = new Set<string>(['canal-doce', 'chaparron', 'conservas-nordesia', 'cuerpo-electrico', 'cueva-murcielaga', 'germen', 'la-hora-prestada', 'minutero-lento', 'tu-veras', 'ultimo-faro', 'via-estrecha']);

export default function ConceptDetail() {
  const { slug } = useParams();
  const { content, language: l } = useLanguage();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [slug]);
  const index = CONCEPTUALES.findIndex((c) => c.id === slug);
  const c = CONCEPTUALES[index];
  if (!c) return <NotFound />;

  const es = l === 'es';
  const next = CONCEPTUALES[(index + 1) % CONCEPTUALES.length];
  const base = `/conceptuales/${c.id}`;
  const piece = `${base}/pieza/index.html`;
  const to = `/concept/${c.id}`;
  const list = es ? 'Proyectos conceptuales' : 'Concept projects';
  const [first, ...rest] = c.images;
  const figure = ([img, capEs, capEn]: [string, string, string], wide: boolean) => (
    <figure key={img} className={wide ? 'md:col-span-2' : tall(img) ? 'md:row-span-2' : ''}>
      <div className={FRAME}>
        <ConceptImage id={c.id} img={img} size={medida(c.id, img)} alt={`${c.name}: ${es ? capEs : capEn}`} sizes={wide ? '(min-width: 1280px) 1200px, 100vw' : '(min-width: 768px) 50vw, 100vw'} className="block w-full h-auto" />
      </div>
      <figcaption className="mt-3 text-sm text-[var(--muted)]">{es ? capEs : capEn}</figcaption>
    </figure>
  );

  // Donde no hay pieza para probar, el vídeo va lo primero
  const video = c.video && (
    <div className={`mb-16 sm:mb-20 ${c.video === 'v' ? 'mx-auto max-w-[420px]' : ''}`}>
              <video key={c.id} poster={`${base}/video.webp`} controls playsInline preload="none" title={c.name}
                className={`${FRAME} block h-auto ${c.video === 'v' ? 'aspect-[9/16]' : 'aspect-video'}`}>
                {AV1.has(c.id) && <source src={`${base}/video-av1.mp4`} type='video/mp4; codecs="av01.0.09M.10"' />}
                <source src={`${base}/video.mp4`} type="video/mp4" />
              </video>
            </div>
  );
  // Las imágenes muy altas ocupan dos filas; si sobra una celda, la última va a todo el ancho
  const tall = (img: string) => medida(c.id, img)[1] > 2000;
  const cells = rest.reduce((n, [img]) => n + (tall(img) ? 2 : 1), 0);

  return (
    <>
      <SEO
        title={`${c.name}, ${es ? 'proyecto conceptual' : 'concept project'} | Denis Alexandrescu`}
        description={`${es ? 'Proyecto conceptual.' : 'Concept project.'} ${c.description[l]}`}
        image={`${SITE}${base}/portada.jpg`}
        to={to}
        type="article"
        jsonLd={[
          { '@type': 'CreativeWork', name: c.name, url: SITE + localize(to, l), image: `${SITE}${base}/portada.jpg`, creator: personRef, dateCreated: '2026', genre: `${es ? 'Proyecto conceptual' : 'Concept project'}, ${c.category[l]}`, inLanguage: l, description: `${c.description[l]} ${c.note[l]}` },
          breadcrumbs(l, [{ name: 'Denis Alexandrescu', to: '/' }, { name: content.ui.work, to: '/archive' }, { name: list, to: '/concepts' }, { name: c.name, to }]),
        ]}
      />
      <article className="pt-32 sm:pt-36 pb-24 min-h-screen">
        <div className="editorial-container">
          <Link to="/concepts" className="inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--ink)] transition-colors text-xs font-mono uppercase tracking-wider mb-10">
            <ArrowLeft size={14} /> <span>{list}</span>
          </Link>

          <header className="max-w-4xl mb-10 sm:mb-12">
            <p className="mb-5 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-[var(--muted)]">
              <span className="rounded-full bg-[var(--ink)] px-3 py-1 text-xs text-white">{es ? 'Proyecto conceptual' : 'Concept project'}</span>
              <span>{c.note[l]}</span>
            </p>
            <h1 className="text-4xl sm:text-5xl lg:text-7xl font-display font-semibold mb-5 leading-[1.02] text-[var(--ink)]">{c.name}</h1>
            <p className="text-lg sm:text-xl text-[var(--muted)] font-light leading-relaxed max-w-3xl">{c.description[l]}</p>
          </header>

          {c.play ? (
            <section aria-label={es ? 'Pieza interactiva' : 'Interactive piece'} className="mb-16 sm:mb-20">
              {open ? (
                <iframe key={c.id} src={piece} title={c.name} allow="fullscreen; autoplay; microphone 'none'" className={`${FRAME} block h-[78svh] min-h-[520px] border-0`} />
              ) : (
                <div className={`${FRAME} aspect-[4/5] sm:aspect-[16/10]`}>
                  <ConceptImage id={c.id} img="portada" size={[1600, 1000]} alt="" sizes="(min-width: 1280px) 1200px, 100vw" priority className="absolute inset-0 h-full w-full object-cover" />
                  {/* Es un enlace para que funcione antes de cargar el JS y en móvil, donde se abre entera; en pantallas grandes se abre aquí mismo */}
                  <a href={piece} aria-label={`${es ? 'Probar' : 'Try'} ${c.name}`} className="absolute inset-0 flex items-end p-3 md:p-6"
                    onClick={(e) => {
                      if (e.metaKey || e.ctrlKey || !window.matchMedia('(min-width: 768px)').matches) return;
                      e.preventDefault();
                      setOpen(true);
                    }}>
                    <span className="btn btn-dark !h-12 !px-6"><Play size={15} className="fill-current" /> {es ? 'Probar' : 'Try it'}</span>
                  </a>
                </div>
              )}
              <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2 text-sm sm:text-base">
                <p className="text-[var(--ink)]">{c.play[l]}</p>
                <a href={piece} target="_blank" rel="noopener" className="inline-flex items-center gap-1 text-[var(--muted)] underline underline-offset-4 hover:text-[var(--ink)]">
                  {es ? 'Abrir a pantalla completa' : 'Open full screen'} <ArrowUpRight size={14} />
                </a>
              </div>
            </section>
          ) : video || (
            <div className={`${FRAME} mb-16 sm:mb-20`}>
              <ConceptImage id={c.id} img="portada" size={[1600, 1000]} alt={c.name} sizes="(min-width: 1280px) 1200px, 100vw" priority className="block w-full h-auto" />
            </div>
          )}

          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-16 mb-16 sm:mb-20">
            <p className="lg:col-span-5 text-2xl sm:text-3xl font-display font-medium leading-snug tracking-[-0.02em] text-[var(--ink)]">{c.idea[l]}</p>
            <div className="lg:col-span-7 space-y-5 text-base md:text-lg font-light leading-relaxed text-[var(--muted)] max-w-[65ch]">
              {c.text[l].map((p) => <p key={p}>{p}</p>)}
              <p><span className="font-medium text-[var(--ink)]">{es ? 'Qué incluye:' : 'What it includes:'}</span> {c.includes[l]}</p>
            </div>
          </div>

          {c.play && video}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-10 items-start mb-24">
            {figure(first, !tall(first[0]))}
            {rest.map((im, i) => figure(im, (tall(first[0]) ? cells + 2 : cells) % 2 === 1 && i === rest.length - 1))}
          </div>

          <Link to={`/concept/${next.id}`} className="group flex items-center gap-6 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold">
            <div className="w-32 sm:w-48 aspect-[16/10] shrink-0 overflow-hidden rounded-xl [corner-shape:squircle] bg-[#e9e9e6]">
              <ConceptImage id={next.id} img="portada" size={[1600, 1000]} alt="" sizes="200px" className="h-full w-full object-cover" />
            </div>
            <div className="min-w-0">
              <div className="text-sm text-[var(--muted)]">{es ? 'Siguiente' : 'Next'}</div>
              <div className="text-2xl sm:text-3xl font-display font-semibold text-[var(--ink)]">{next.name}</div>
            </div>
            <ArrowUpRight size={20} className="ml-auto shrink-0 text-[var(--ink)]" />
          </Link>
        </div>
      </article>
    </>
  );
}
