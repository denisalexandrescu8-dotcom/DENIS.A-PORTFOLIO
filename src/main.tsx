import {StrictMode} from 'react';
import {createRoot, hydrateRoot} from 'react-dom/client';
import {BrowserRouter} from 'react-router-dom';
import {AppShell} from './App.tsx';
import {langOf} from './lib/routes';
import './index.css';

const root = document.getElementById('root')!;
const app = (
  <StrictMode>
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  </StrictMode>
);

// En producción el HTML ya viene escrito (scripts/prerender.mjs); en desarrollo llega vacío.
// El 404 está escrito en español: bajo /en/ se pinta de cero.
if (root.firstElementChild && document.documentElement.lang === langOf(location.pathname)) hydrateRoot(root, app);
else createRoot(root).render(app);
