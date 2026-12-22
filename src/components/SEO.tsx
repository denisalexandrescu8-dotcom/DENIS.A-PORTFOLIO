import { useEffect } from 'react';
import { useLanguage } from '../context/LanguageContext';
import { buildHead, collected, type HeadInput } from '../lib/head';

export default function SEO(props: Omit<HeadInput, 'language'>) {
  const { language } = useLanguage();
  const head = buildHead({ ...props, language });
  if (import.meta.env.SSR) collected.head = head;

  const key = JSON.stringify(head);
  useEffect(() => {
    const h = JSON.parse(key) as typeof head;
    document.title = h.title;
    document.head.querySelectorAll('[data-seo]').forEach((n) => n.remove());
    for (const t of h.tags) {
      const el = document.createElement(t.tag);
      el.setAttribute('data-seo', '');
      for (const [k, v] of Object.entries(t.attrs)) el.setAttribute(k, v);
      if (t.text) el.textContent = t.text;
      document.head.appendChild(el);
    }
  }, [key]);

  return null;
}
