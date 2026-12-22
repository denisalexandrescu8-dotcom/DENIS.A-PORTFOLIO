import React, { createContext, useContext, ReactNode, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import enContent from '../i18n/en.json';
import esContent from '../i18n/es.json';
import { internalOf, langOf, localize, type Lang } from '../lib/routes';

type ContentType = typeof enContent;

interface LanguageContextType {
  language: Lang;
  /** La misma página en el otro idioma */
  alternatePath: string;
  content: ContentType;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// El idioma sale de la URL (/ español, /en/ inglés) y no del navegador ni de localStorage:
// cada versión tiene su dirección y Google puede indexar las dos.
export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { pathname } = useLocation();
  const language = langOf(pathname);
  const other: Lang = language === 'es' ? 'en' : 'es';
  const alternatePath = localize(internalOf(pathname) ?? '/', other);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const content = (language === 'en' ? enContent : esContent) as ContentType;

  return (
    <LanguageContext.Provider value={{ language, alternatePath, content }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
