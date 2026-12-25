import { ArrowUpRight } from 'lucide-react';
import { Link } from './LocalLink';
import { ConceptImage } from './ConceptImage';
import { useLanguage } from '../context/LanguageContext';

const PICKS = [
  { id: 'ultimo-faro', name: 'Último Faro' },
  { id: 'ferreteria-sinfin', name: 'Ferretería Sinfín' },
  { id: 'canal-doce', name: 'Canal Doce' },
];

// Puerta a los proyectos conceptuales al final del archivo, separada del trabajo para clientes.
export default function ConceptTeaser() {
  const es = useLanguage().language === 'es';
  return (
    <section className="mt-24 sm:mt-28">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
        <div>
          <h2 className="text-3xl md:text-5xl font-display font-semibold text-[var(--ink)]">
            {es ? 'Proyectos conceptuales' : 'Concept projects'}
          </h2>
          <p className="mt-3 text-[var(--muted)] text-base sm:text-lg font-light max-w-2xl leading-relaxed">
            {es ? 'Encargos inventados, con clientes que no existen. Varios se pueden probar.' : 'Made-up briefs, for clients that do not exist. Several of them you can try.'}
          </p>
        </div>
        <Link to="/concepts" className="btn btn-dark shrink-0">{es ? 'Verlos' : 'See them'} <ArrowUpRight size={15} /></Link>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {PICKS.map((p) => (
          <Link key={p.id} to={`/concept/${p.id}`} className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold">
            <div className="aspect-[16/10] overflow-hidden rounded-2xl [corner-shape:squircle] bg-[#e9e9e6]">
              <ConceptImage id={p.id} img="portada" size={[1600, 1000]} alt={p.name} sizes="(min-width: 640px) 33vw, 100vw" className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.035]" />
            </div>
            <div className="pt-3 text-base font-display font-semibold text-[var(--ink)]">{p.name}</div>
          </Link>
        ))}
      </div>
    </section>
  );
}
