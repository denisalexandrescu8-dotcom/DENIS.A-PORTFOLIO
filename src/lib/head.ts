// Etiquetas SEO de una página como datos. El prerender las escribe en el HTML y,
// al navegar dentro de la web, el componente SEO las cambia en el navegador.
import es from '../i18n/es.json';
import { SITE, localize, type Lang } from './routes';

export interface HeadInput {
  title: string;
  description: string;
  /** Ruta interna: "/services", "/project/<id>"... */
  to: string;
  language: Lang;
  image?: string;
  type?: string;
  noindex?: boolean;
  jsonLd?: Record<string, unknown>[];
}

export type Tag = { tag: 'meta' | 'link' | 'script'; attrs: Record<string, string>; text?: string };
export interface Head { title: string; lang: Lang; tags: Tag[] }

const PERSON = `${SITE}/#person`;

const siteGraph = (language: Lang) => [
  {
    '@type': 'Person',
    '@id': PERSON,
    name: 'Denis Alexandrescu',
    url: `${SITE}/`,
    image: `${SITE}/about/denis.jpg`,
    jobTitle: language === 'es' ? 'Diseñador gráfico y motion designer' : 'Graphic and motion designer',
    knowsAbout: language === 'es'
      ? ['Motion graphics', 'Identidad visual', 'Branding', 'Edición de vídeo']
      : ['Motion graphics', 'Visual identity', 'Branding', 'Video editing'],
    knowsLanguage: ['es', 'en'],
    address: { '@type': 'PostalAddress', addressCountry: 'ES' },
    sameAs: [es.global.linkedin],
  },
  {
    '@type': 'WebSite',
    '@id': `${SITE}/#website`,
    url: `${SITE}/`,
    name: 'Denis Alexandrescu',
    inLanguage: ['es', 'en'],
    publisher: { '@id': PERSON },
  },
];

export const personRef = { '@id': PERSON };

export function breadcrumbs(language: Lang, trail: { name: string; to: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((c, i) => ({
      '@type': 'ListItem', position: i + 1, name: c.name, item: SITE + localize(c.to, language),
    })),
  };
}

export function buildHead(h: HeadInput): Head {
  const url = SITE + localize(h.to, h.language);
  const image = h.image ?? `${SITE}/og-image.jpg`;
  const meta = (name: string, content: string): Tag => ({ tag: 'meta', attrs: { name, content } });
  const og = (property: string, content: string): Tag => ({ tag: 'meta', attrs: { property, content } });
  const alt = (hreflang: string, lang: Lang): Tag => ({ tag: 'link', attrs: { rel: 'alternate', hreflang, href: SITE + localize(h.to, lang) } });

  if (h.noindex) {
    return { title: h.title, lang: h.language, tags: [meta('description', h.description), meta('robots', 'noindex')] };
  }
  return {
    title: h.title,
    lang: h.language,
    tags: [
      meta('description', h.description),
      meta('robots', 'index, follow, max-image-preview:large, max-video-preview:-1, max-snippet:-1'),
      { tag: 'link', attrs: { rel: 'canonical', href: url } },
      alt('es', 'es'), alt('en', 'en'), alt('x-default', 'es'),
      og('og:title', h.title), og('og:description', h.description), og('og:type', h.type ?? 'website'),
      og('og:url', url), og('og:image', image), og('og:site_name', 'Denis Alexandrescu'),
      og('og:locale', h.language === 'es' ? 'es_ES' : 'en_US'),
      og('og:locale:alternate', h.language === 'es' ? 'en_US' : 'es_ES'),
      meta('twitter:card', 'summary_large_image'), meta('twitter:title', h.title),
      meta('twitter:description', h.description), meta('twitter:image', image),
      {
        tag: 'script',
        attrs: { type: 'application/ld+json' },
        text: JSON.stringify({ '@context': 'https://schema.org', '@graph': [...siteGraph(h.language), ...(h.jsonLd ?? [])] }).replace(/</g, '\\u003c'),
      },
    ],
  };
}

/** Lo rellena SEO al renderizar en servidor y lo lee entry-server. */
export const collected: { head: Head | null } = { head: null };
