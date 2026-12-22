import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';
import { Link } from '../components/LocalLink';
import SEO from '../components/SEO';
import Process from '../components/Process';
import FinalCTA from '../components/FinalCTA';
import { SERVICE_CONTENT } from '../content-services';
import { breadcrumbs, personRef } from '../lib/head';
import { SITE, localize } from '../lib/routes';
import { cardWebpSrcSet } from '../lib/utils';

// Página propia de un servicio: qué incluye, casos reales, preguntas y formulario.
export default function ServicePage({ service }: { service: keyof typeof SERVICE_CONTENT }) {
  const { content, language } = useLanguage();
  const { cases, copy, formIndex } = SERVICE_CONTENT[service];
  const t = copy[language];
  const to = `/services/${service}`;
  const projects = cases.flatMap((id) => content.archive.projects.filter((p) => p.id === id));
  const others = (Object.keys(SERVICE_CONTENT) as (keyof typeof SERVICE_CONTENT)[]).filter((k) => k !== service);

  return (
    <>
      <SEO
        title={t.seoTitle}
        description={t.seoDescription}
        to={to}
        jsonLd={[
          { '@type': 'Service', name: t.name, serviceType: t.name, description: t.seoDescription, url: SITE + localize(to, language), provider: personRef, areaServed: 'ES' },
          breadcrumbs(language, [{ name: 'Denis Alexandrescu', to: '/' }, { name: content.services.sectionTitle, to: '/services' }, { name: t.name, to }]),
        ]}
      />
      <div className="relative bg-[var(--bg)]">
        <section className="pt-32 sm:pt-36 pb-16 sm:pb-24">
          <div className="editorial-container">
            <Link to="/services" className="inline-flex items-center gap-2 text-[var(--muted)] hover:text-[var(--ink)] transition-colors text-xs font-mono uppercase tracking-wider mb-8">
              <ArrowLeft size={14} /> {content.services.sectionTitle}
            </Link>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-semibold leading-[1.04] text-[var(--ink)] text-balance max-w-[20ch]">{t.h1}</h1>
            <p className="mt-6 text-lg sm:text-xl font-light leading-relaxed text-[var(--muted)] max-w-[60ch]">{t.intro}</p>
            <a href="#contact" className="btn btn-dark mt-8">{content.contact.form.submitButton}</a>
          </div>
        </section>

        <section className="section-padding border-t border-[var(--line)]">
          <div className="editorial-container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
            <h2 className="lg:col-span-4 text-3xl sm:text-4xl font-display font-semibold text-[var(--ink)]">{t.listTitle}</h2>
            <ul className="lg:col-span-8 border-t border-[var(--line)]">
              {t.list.map((i) => (
                <li key={i.t} className="grid gap-x-8 gap-y-1 sm:grid-cols-[14rem_1fr] border-b border-[var(--line)] py-5">
                  <h3 className="text-lg font-display font-semibold text-[var(--ink)]">{i.t}</h3>
                  <p className="font-light leading-relaxed text-[var(--muted)] max-w-[56ch]">{i.d}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section-padding border-t border-[var(--line)]">
          <div className="editorial-container">
            <h2 className="text-3xl sm:text-4xl font-display font-semibold text-[var(--ink)]">{t.casesTitle}</h2>
            <p className="mt-4 text-base sm:text-lg font-light leading-relaxed text-[var(--muted)] max-w-[65ch]">{t.casesText}</p>
            <div className={`mt-10 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-10 ${projects.length === 3 ? 'lg:grid-cols-3' : ''}`}>
              {projects.map((p) => (
                <Link key={p.id} to={`/project/${p.id}`} className="group block">
                  <picture className="block aspect-[16/10] overflow-hidden rounded-2xl [corner-shape:squircle] bg-[#e9e9e6] ring-1 ring-[var(--line)]">
                    <source type="image/webp" srcSet={cardWebpSrcSet(p.image)} sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" />
                    <img src={p.image} alt={`${p.project}, ${p.category.toLowerCase()}`} loading="lazy" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-[1.035]" />
                  </picture>
                  <h3 className="mt-4 flex items-center gap-2 text-xl font-display font-semibold text-[var(--ink)]">{p.project} <ArrowUpRight size={16} /></h3>
                  <p className="mt-1 text-sm font-light leading-relaxed text-[var(--muted)]">{p.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <Process />

        <section className="section-padding border-t border-[var(--line)]">
          <div className="editorial-container grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
            <div className="lg:col-span-4">
              <h2 className="text-3xl sm:text-4xl font-display font-semibold text-[var(--ink)]">{t.faqTitle}</h2>
              <p className="mt-6 text-sm text-[var(--muted)]">{language === 'es' ? 'También hago' : 'I also do'}</p>
              <ul className="mt-2 space-y-1">
                {others.map((k) => (
                  <li key={k}><Link to={`/services/${k}`} className="inline-flex items-center gap-1.5 text-[var(--blue)] hover:underline underline-offset-4">{SERVICE_CONTENT[k].copy[language].name} <ArrowUpRight size={14} /></Link></li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-8 border-t border-[var(--line)]">
              {t.faq.map((f, i) => (
                <details key={f.q} open={i === 0} className="group border-b border-[var(--line)] py-5">
                  <summary className="flex cursor-pointer list-none items-baseline justify-between gap-6 [&::-webkit-details-marker]:hidden">
                    <h3 className="text-lg font-display font-semibold text-[var(--ink)]">{f.q}</h3>
                    <span aria-hidden="true" className="text-xl leading-none text-[var(--muted)] transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 font-light leading-relaxed text-[var(--muted)] max-w-[62ch]">{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <FinalCTA initialService={formIndex} />
      </div>
    </>
  );
}
