import { StrictMode } from 'react';
import { prerender } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import { AppShell } from './App';
import { collected } from './lib/head';
export { ROUTES, LEGACY, SITE } from './lib/routes';
import es from './i18n/es.json';
export const projects = es.archive.projects;

export async function render(url: string) {
  collected.head = null;
  const { prelude } = await prerender(
    <StrictMode><StaticRouter location={url}><AppShell /></StaticRouter></StrictMode>,
    // Sin trocear: por defecto React manda lo grande en un <div hidden> que solo se ve con JS.
    { progressiveChunkSize: Infinity, onError(e) { throw e; } },
  );
  const html = await new Response(prelude).text();
  if (!collected.head) throw new Error(`Sin SEO en ${url}`);
  return { html, head: collected.head as NonNullable<typeof collected.head> };
}
