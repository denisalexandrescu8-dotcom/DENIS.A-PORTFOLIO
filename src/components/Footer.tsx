import { Link } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Footer() {
  const { content } = useLanguage();

  return (
    <footer className="py-14 border-t border-white/[0.08]">
      <div className="editorial-container">
        <div className="mb-10 max-w-xl">
          <p className="text-sm sm:text-base text-white/65 font-light leading-relaxed">
            {content.footer.bio}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-xs font-mono tracking-wide text-white/50 pt-6 border-t border-white/[0.08]">
          <div>
            © 2026 Denis Alexandrescu. {content.footer.rights}
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link to="/privacy" className="hover:text-[#F4F4F0] transition-colors">
              {content.ui.privacyPolicy}
            </Link>
            <span aria-hidden="true" className="h-3 w-px bg-white/20" />
            <Link to="/terms" className="hover:text-[#F4F4F0] transition-colors">
              {content.ui.termsOfService}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
