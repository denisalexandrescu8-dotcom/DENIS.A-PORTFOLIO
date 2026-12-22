import { Link as RouterLink, type LinkProps } from 'react-router-dom';
import { useLanguage } from '../context/LanguageContext';
import { localize } from '../lib/routes';

/** Link de siempre, pero lleva a la URL del idioma en el que estás. */
export function Link({ to, ...rest }: Omit<LinkProps, 'to'> & { to: string }) {
  const { language } = useLanguage();
  return <RouterLink to={localize(to, language)} {...rest} />;
}
