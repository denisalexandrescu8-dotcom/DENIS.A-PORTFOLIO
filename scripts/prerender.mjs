// Escribe el HTML completo de cada página e idioma, las redirecciones de las URLs viejas,
// el 404 y el sitemap. Se ejecuta al final de `npm run build`.
import { mkdir, readFile, readdir, writeFile, access } from 'node:fs/promises';
import path from 'node:path';
import { render, ROUTES, LEGACY, SITE, projects } from '../node_modules/.ssr/entry-server.js';

const DIST = path.resolve('dist');
const template = await readFile(path.join(DIST, 'index.html'), 'utf8');
for (const mark of ['<!--seo-->', '<div id="root"></div>', '<html lang="es">']) {
  if (!template.includes(mark)) throw new Error(`Falta ${mark} en index.html`);
}

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attrs = (a) => Object.entries(a).map(([k, v]) => `${k}="${esc(v)}"`).join(' ');
const tagHtml = (t) => (t.tag === 'script'
  ? `<script data-seo ${attrs(t.attrs)}>${t.text}</script>`
  : `<${t.tag} data-seo ${attrs(t.attrs)} />`);

const font = (await readdir(path.join(DIST, 'assets'))).find((f) => /^geist-latin-wght-normal.*\.woff2$/.test(f));
const preload = font ? `<link rel="preload" href="/assets/${font}" as="font" type="font/woff2" crossorigin />` : '';

async function page(url) {
  const { html, head } = await render(url);
  if (/<div hidden/.test(html) || !/<h1/.test(html)) throw new Error(`${url}: el contenido no sale visible en el HTML`);
  return template
    .replace('<html lang="es">', `<html lang="${head.lang}">`)
    .replace('<!--seo-->', () => [`<title>${esc(head.title)}</title>`, ...head.tags.map(tagHtml), preload].join('\n    '))
    .replace('<div id="root"></div>', () => `<div id="root">${html}</div>`);
}
async function write(url, html) {
  const dir = path.join(DIST, url);
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, 'index.html'), html);
}

for (const r of ROUTES) {
  await write(r.es, await page(r.es));
  await write(r.en, await page(r.en));
}
await writeFile(path.join(DIST, '404.html'), await page('/404/'));

// GitHub Pages no permite 301 propios: Google trata este refresh inmediato como redirección.
for (const [from, to] of Object.entries(LEGACY)) {
  await write(from, `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><title>Denis Alexandrescu</title>
<link rel="canonical" href="${SITE}${to}"><meta http-equiv="refresh" content="0; url=${to}">
<script>location.replace(${JSON.stringify(to)} + location.hash)</script></head>
<body><a href="${to}">${SITE}${to}</a></body></html>\n`);
}

// Sitemap con las dos versiones de cada página y las imágenes de cada proyecto.
const entries = [];
for (const r of ROUTES.filter((x) => !['/privacy', '/terms'].includes(x.internal))) {
  const project = projects.find((p) => r.internal === `/project/${p.id}`);
  const images = project ? [...new Set([project.image, ...project.gallery])].filter((s) => /\.(jpe?g|png|webp)$/i.test(s)) : [];
  for (const i of images) await access(path.join(DIST, i));
  for (const lang of ['es', 'en']) {
    entries.push(`  <url>
    <loc>${SITE}${r[lang]}</loc>
    <xhtml:link rel="alternate" hreflang="es" href="${SITE}${r.es}"/>
    <xhtml:link rel="alternate" hreflang="en" href="${SITE}${r.en}"/>
    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}${r.es}"/>${images.map((i) => `
    <image:image><image:loc>${SITE}${i}</image:loc></image:image>`).join('')}
  </url>`);
  }
}
await writeFile(path.join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${entries.join('\n')}
</urlset>\n`);

console.log(`prerender: ${ROUTES.length * 2} páginas, ${Object.keys(LEGACY).length} redirecciones, 404 y sitemap`);
