import { ArrowLeft } from 'lucide-react';
import { Link } from '../components/LocalLink';
import { ConceptImage } from '../components/ConceptImage';
import SEO from '../components/SEO';
import { useLanguage } from '../context/LanguageContext';
import { CONCEPTUALES, GRUPOS } from '../content-conceptuales';
import { breadcrumbs } from '../lib/head';

export default function Concepts() {
  const { content, language: l } = useLanguage();
  const es = l === 'es';
  const title = es ? 'Proyectos conceptuales' : 'Concept projects';
  return (
    <>
      <SEO
        title={`${title} | Denis Alexandrescu`}
        description={es
          ? 'Encargos inventados para clientes que no existen: un videojuego, una cueva que se ve con el eco, un buscador que entiende dibujos y más piezas para probar.'
          : 'Made-up briefs for clients that do not exist: a video game, a cave you see through echoes, a search that understands drawings and more pieces to try.'}
        image="https://denisalexandrescu.com/conceptuales/ultimo-faro/portada.jpg"
        to="/concepts"
        jsonLd={[breadcrumbs(l, [{ name: 'Denis Alexandrescu', to: '/' }, { name: content.ui.work, to: '/archive' }, { name: title, to: '/concepts' }])]}
      />
      <section className="pt-32 sm:pt-36 pb-24 min-h-screen">
        <div className="editorial-container">
          <Link to="/archive" className="inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--ink)] transition-colors text-xs font-mono uppercase tracking-wider mb-8">
            <ArrowLeft size={14} /> <span>{es ? 'Volver a proyectos' : 'Back to projects'}</span>
          </Link>
          <h1 className="text-4xl md:text-6xl font-display font-semibold mb-4 text-[var(--ink)]">{title}</h1>
          <p className="text-[var(--muted)] text-base sm:text-lg font-light max-w-2xl leading-relaxed">
            {es
              ? 'Aquí los clientes no existen. Son encargos inventados y llevados hasta el final, con troqueles, planos de montaje, hojas técnicas y prototipos que funcionan.'
              : 'The clients here do not exist. These are made-up briefs taken all the way, with die lines, installation plans, technical sheets and working prototypes.'}
          </p>

          {GRUPOS.map((g) => (
            <section key={g.key} className="mt-16 sm:mt-20">
              <h2 className="text-2xl sm:text-3xl font-display font-semibold text-[var(--ink)]">{g.title[l]}</h2>
              <p className="mt-2 mb-8 text-[var(--muted)] font-light text-base">{g.text[l]}</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-10">
                {CONCEPTUALES.filter((c) => c.grupo === g.key).map((c, i, all) => (
                  <article key={c.id} className={i === 0 && all.length % 2 ? 'md:col-span-2' : ''}>
                    <Link to={`/concept/${c.id}`} className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold">
                      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl [corner-shape:squircle] bg-[#e9e9e6]">
                        <ConceptImage id={c.id} img="portada" size={[1600, 1000]} alt={`${c.name}, ${c.category[l]}`} sizes={i === 0 && all.length % 2 ? '100vw' : '(min-width: 768px) 50vw, 100vw'}
                          priority={g.key === 'probar' && i === 0} className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]" />
                        <span className="absolute top-3 left-3 text-xs text-white bg-black/70 backdrop-blur-md px-3 py-1 rounded-full">
                          {es ? 'Proyecto conceptual' : 'Concept project'}
                        </span>
                      </div>
                      <h3 className="pt-4 text-lg sm:text-xl font-display font-semibold text-[var(--ink)]">{c.name}</h3>
                      <p className="mt-1 text-sm text-[var(--muted)] font-light">{c.category[l]}</p>
                    </Link>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>
    </>
  );
}
