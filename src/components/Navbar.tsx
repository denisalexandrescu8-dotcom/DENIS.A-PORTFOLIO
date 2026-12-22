import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, ArrowUpRight } from 'lucide-react';
import React, { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { content, language, alternatePath } = useLanguage();
  const toggleLanguage = () => navigate(alternatePath);

  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const handleScroll = (id: string) => {
    setIsOpen(false);
    if (location.pathname !== '/') {
      navigate(`/#${id}`);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const navItems = [
    { id: 'work', label: content.ui.work, type: 'scroll' as const },
    { id: 'archive', label: language === 'es' ? 'Archivo' : 'Archive', type: 'link' as const, path: '/archive' },
    { id: 'services', label: content.ui.services, type: 'scroll' as const },
    { id: 'about', label: content.ui.about, type: 'scroll' as const },
    { id: 'process', label: content.process.sectionTitle, type: 'scroll' as const },
  ];

  const handleLogoClick = (e: React.MouseEvent) => {
    setIsOpen(false);
    if (location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-[#050505]/70 backdrop-blur-xl border-b border-white/[0.07]'
          : 'bg-transparent border-b border-transparent'
      }`}
    >
      {/* Main 3-Zone Top Bar Contract */}
      <nav
        aria-label={language === 'es' ? 'Navegación principal' : 'Primary navigation'}
        className="editorial-container h-16 sm:h-20 flex items-center justify-between gap-8"
      >
        {/* Zone 1: Brand Wordmark */}
        <Link
          to="/"
          onClick={handleLogoClick}
          className="text-base sm:text-lg font-display font-bold tracking-[-0.04em] text-[#F4F4F0] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-xs"
        >
          {content.global.name.split('.')[0]}
          <span className="text-premium-gold">.{content.global.name.split('.')[1] || ''}</span>
        </Link>

        {/* Zone 2: Clean Single-Line Nav Links */}
        <div className="hidden md:flex items-center gap-8 lg:gap-10 text-[13px] font-normal text-white/65">
          {navItems.map((item) =>
            item.type === 'link' ? (
              <Link
                key={item.id}
                to={item.path!}
                className={`relative py-1 hover:text-[#F4F4F0] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-xs ${
                  location.pathname === item.path ? 'text-[#F4F4F0]' : ''
                }`}
              >
                {item.label}
                {location.pathname === item.path && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-px bg-premium-gold" />
                )}
              </Link>
            ) : (
              <button
                key={item.id}
                type="button"
                onClick={() => handleScroll(item.id)}
                className="py-1 hover:text-[#F4F4F0] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-xs"
              >
                {item.label}
              </button>
            )
          )}
        </div>

        {/* Zone 3: Language Switch + Sculptural Primary Action */}
        <div className="hidden md:flex items-center gap-5 shrink-0">
          <button
            type="button"
            onClick={toggleLanguage}
            className="text-xs font-mono tracking-wider text-white/55 hover:text-[#F4F4F0] transition-colors cursor-pointer py-1 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-xs"
            aria-label={language === 'es' ? 'Cambiar a inglés' : 'Switch to Spanish'}
            title={language === 'es' ? 'Switch to English' : 'Cambiar a español'}
          >
            {content.ui.languageToggle}
          </button>

          <button
            type="button"
            onClick={() => handleScroll('contact')}
            className="group inline-flex items-center gap-1.5 h-10 px-5 bg-premium-gold text-[#050505] hover:bg-[#76A8FF] transition-all rounded-full text-xs font-display font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
          >
            <span>{content.ui.contact}</span>
            <ArrowUpRight size={14} className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
          </button>
        </div>

        {/* Mobile Controls */}
        <div className="flex items-center gap-3 md:hidden">
          <button
            type="button"
            onClick={toggleLanguage}
            className="flex items-center justify-center min-h-[40px] px-2 text-xs font-mono tracking-wider text-white/75 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold rounded-xs"
            aria-label={language === 'es' ? 'Cambiar a inglés' : 'Switch to Spanish'}
          >
            {content.ui.languageToggle}
          </button>
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="flex items-center justify-center w-10 h-10 text-white hover:bg-white/[0.06] transition-colors rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-premium-gold"
            aria-label={
              isOpen
                ? language === 'es'
                  ? 'Cerrar menú'
                  : 'Close menu'
                : language === 'es'
                ? 'Abrir menú'
                : 'Open menu'
            }
            aria-expanded={isOpen}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu Sheet */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="md:hidden bg-[#050505]/95 backdrop-blur-2xl border-b border-white/10 px-6 py-6 flex flex-col divide-y divide-white/[0.07]"
          >
            {navItems.map((item) =>
              item.type === 'link' ? (
                <Link
                  key={item.id}
                  to={item.path!}
                  onClick={() => setIsOpen(false)}
                  className="min-h-[48px] flex items-center justify-between text-base font-display font-medium text-[#F4F4F0] hover:text-premium-gold transition-colors"
                >
                  <span>{item.label}</span>
                </Link>
              ) : (
                <button
                  key={item.id}
                  type="button"
                  className="min-h-[48px] flex items-center justify-between text-base font-display font-medium text-[#F4F4F0] hover:text-premium-gold transition-colors cursor-pointer text-left"
                  onClick={() => handleScroll(item.id)}
                >
                  <span>{item.label}</span>
                </button>
              )
            )}
            <div className="pt-5">
              <button
                type="button"
                onClick={() => handleScroll('contact')}
                className="w-full min-h-[48px] bg-premium-gold text-[#050505] hover:bg-[#76A8FF] transition-colors rounded-full font-display font-semibold text-sm tracking-tight cursor-pointer"
              >
                {content.ui.contact}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
