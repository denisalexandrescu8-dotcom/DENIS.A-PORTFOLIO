// Mapa único de URLs. Los componentes siguen enlazando con rutas internas ("/services",
// "/project/<id>") y aquí se traducen a la URL pública de cada idioma.
// Todas acaban en barra: GitHub Pages sirve carpeta/index.html y así no hay redirecciones.
import es from '../i18n/es.json';

export type Lang = 'es' | 'en';
export const SITE = 'https://denisalexandrescu.com';

const PAGES: Record<string, Record<Lang, string>> = {
  '/': { es: '/', en: '/en/' },
  '/services': { es: '/servicios/', en: '/en/services/' },
  '/services/motion': { es: '/servicios/motion-graphics/', en: '/en/services/motion-graphics/' },
  '/services/identity': { es: '/servicios/identidad-visual/', en: '/en/services/visual-identity/' },
  '/services/editing': { es: '/servicios/edicion-de-video/', en: '/en/services/video-editing/' },
  '/archive': { es: '/proyectos/', en: '/en/work/' },
  '/concepts': { es: '/proyectos-conceptuales/', en: '/en/concept-projects/' },
  '/about': { es: '/sobre-mi/', en: '/en/about/' },
  '/privacy': { es: '/privacidad/', en: '/en/privacy/' },
  '/terms': { es: '/terminos/', en: '/en/terms/' },
};

// El id de cada proyecto da nombre a sus carpetas de imágenes; el slug es lo que se ve en la URL.
const PROJECTS = es.archive.projects.map((p) => ({ id: p.id, slug: p.slug }));
for (const p of PROJECTS) {
  PAGES[`/project/${p.id}`] = { es: `/proyectos/${p.slug}/`, en: `/en/work/${p.slug}/` };
}

// Proyectos conceptuales: el id es también el slug en los dos idiomas. Los textos viven en content-conceptuales.ts.
export const CONCEPT_IDS = [
  'ultimo-faro',
  'tu-veras',
  'cueva-murcielaga',
  'ferreteria-sinfin',
  'germen',
  'chaparron',
  'la-hora-prestada',
  'minutero-lento',
  'via-estrecha',
  'catorce-horas',
  'entretanda',
  'refugio-medianoche',
  'canal-doce',
  'cuerpo-electrico',
  'la-erre',
  'liga-enroque',
  'runrun',
  'cuatro-esquinas',
  'conservas-nordesia',
];
for (const id of CONCEPT_IDS) {
  PAGES[`/concept/${id}`] = { es: `/proyectos-conceptuales/${id}/`, en: `/en/concept-projects/${id}/` };
}

const slash = (p: string) => (p.endsWith('/') ? p : `${p}/`);

export const langOf = (pathname: string): Lang => (/^\/en(\/|$)/.test(pathname) ? 'en' : 'es');

/** Ruta interna, con #ancla si la lleva, a URL pública. Lo que no conoce lo deja igual. */
export function localize(to: string, lang: Lang): string {
  const [path, hash] = to.split('#');
  const page = PAGES[path || '/'];
  return page ? page[lang] + (hash ? `#${hash}` : '') : to;
}

/** URL pública a ruta interna; undefined si la página no existe. */
export function internalOf(pathname: string): string | undefined {
  const p = slash(pathname);
  return Object.keys(PAGES).find((k) => PAGES[k].es === p || PAGES[k].en === p);
}

export const ROUTES = Object.entries(PAGES).map(([internal, url]) => ({ internal, ...url }));

/** URLs anteriores a diciembre de 2026: siguen vivas como redirección. */
export const LEGACY: Record<string, string> = Object.fromEntries([
  ...['/services', '/archive', '/about', '/privacy', '/terms', ...PROJECTS.map((p) => `/project/${p.id}`)].map((k) => [k, PAGES[k].es]),
  ['/frontier', '/'],
]);

// Página de servicio que corresponde a cada proyecto y a cada tarjeta de servicios.
export const PROJECT_SERVICE: Record<string, string> = {
  'tabletop-creator': '/services/motion',
  'teros-motion': '/services/motion',
  zonely: '/services/motion',
  finanzas: '/services/motion',
  'arcade-shangoclub': '/services/motion',
  'vanguard-campaign': '/services/identity',
  'conef-2025': '/services/identity',
  'creator-pro-assets': '/services/identity',
  'techflow-web': '/services/identity',
  'luxe-wear-launch': '/services/editing',
  'templum-social': '/services/editing',
};
export const SERVICE_PAGES: Record<string, string> = {
  'brand-identity': '/services/identity',
  'video-editing': '/services/motion',
  editing: '/services/editing',
};
