import { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: string;
  jsonLd?: Record<string, any>;
}

export default function SEO({
  title,
  description,
  image = "https://lh3.googleusercontent.com/d/1zi-oBDk1WAng22OjJt89mlLCt3odwkEC",
  url = "https://denisalexandrescu.com",
  type = "website",
  jsonLd,
}: SEOProps) {
  const { content, language } = useLanguage();

  const resolvedTitle = title || content.seo.title;
  const resolvedDescription = description || content.seo.description;
  const resolvedLocale = language === 'es' ? 'es_ES' : 'en_US';

  useEffect(() => {
    // 1. Update Document Title & Language
    document.title = resolvedTitle;
    document.documentElement.lang = language;

    // Helper function to update or create meta tags
    const updateMeta = (name: string, metaContent: string, isProperty = false) => {
      const attribute = isProperty ? 'property' : 'name';
      let element = document.querySelector(`meta[${attribute}="${name}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attribute, name);
        document.head.appendChild(element);
      }
      element.setAttribute('content', metaContent);
    };

    // Helper function to update link canonical
    const updateCanonical = (href: string) => {
      let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.setAttribute('rel', 'canonical');
        document.head.appendChild(link);
      }
      link.setAttribute('href', href);
    };

    // 2. Standard Meta
    updateMeta('description', resolvedDescription);
    updateCanonical(url);

    // 3. Open Graph Meta
    updateMeta('og:title', resolvedTitle, true);
    updateMeta('og:description', resolvedDescription, true);
    updateMeta('og:url', url, true);
    updateMeta('og:type', type, true);
    updateMeta('og:image', image, true);
    updateMeta('og:site_name', 'Denis Alexandrescu', true);
    updateMeta('og:locale', resolvedLocale, true);

    // 4. Twitter Card Meta
    updateMeta('twitter:card', 'summary_large_image');
    updateMeta('twitter:title', resolvedTitle);
    updateMeta('twitter:description', resolvedDescription);
    updateMeta('twitter:image', image);

    // 5. Dynamic JSON-LD Structured Data
    let scriptTag = document.getElementById('dynamic-page-jsonld') as HTMLScriptElement | null;
    if (jsonLd) {
      if (!scriptTag) {
        scriptTag = document.createElement('script');
        scriptTag.id = 'dynamic-page-jsonld';
        scriptTag.type = 'application/ld+json';
        document.head.appendChild(scriptTag);
      }
      scriptTag.textContent = JSON.stringify(jsonLd);
    } else if (scriptTag) {
      scriptTag.remove();
    }
  }, [resolvedTitle, resolvedDescription, resolvedLocale, language, image, url, type, jsonLd]);

  return null;
}
