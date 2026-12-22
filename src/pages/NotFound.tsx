import { useLanguage } from '../context/LanguageContext';
import { Link } from '../components/LocalLink';
import SEO from '../components/SEO';

export default function NotFound() {
  const { language, content } = useLanguage();
  const es = language === 'es';
  return (
    <section className="pt-40 pb-32 min-h-[70vh]">
      <SEO noindex to="/" title={es ? 'Página no encontrada | Denis Alexandrescu' : 'Page not found | Denis Alexandrescu'}
        description={es ? 'Esta página no existe.' : 'This page does not exist.'} />
      <div className="editorial-container">
        <h1 className="text-4xl sm:text-6xl font-display font-semibold text-[var(--ink)]">{es ? 'Esta página no existe' : 'This page doesn’t exist'}</h1>
        <p className="mt-5 text-lg font-light text-[var(--muted)]">{es ? 'Puede que el enlace sea antiguo.' : 'The link may be out of date.'}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/archive" className="btn btn-dark">{content.frontier.heroCta}</Link>
          <Link to="/" className="btn btn-light">{content.ui.backToHome}</Link>
        </div>
      </div>
    </section>
  );
}
