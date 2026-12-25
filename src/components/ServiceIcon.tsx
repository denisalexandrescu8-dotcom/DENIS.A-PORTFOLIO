import type { ReactNode } from 'react';

// Set propio, en la rejilla de Lucide (24 px) con trazo de 1.5
const GLYPHS: Record<string, ReactNode> = {
  'brand-identity': (
    <>
      <circle cx="9" cy="9" r="6"/>
      <path d="M17.5 10H19a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7a2 2 0 0 1-2-2v-1.5"/>
    </>
  ),
  'video-editing': (
    <>
      <path d="M5 15.5 8 18.5 5 21.5 2 18.5Z"/>
      <path d="M19 2 22 5 19 8 16 5Z"/>
      <path d="M5 12.5C5 7.5 8 5 13 5"/>
    </>
  ),
  'editing': (
    <>
      <path d="M9.5 2.5h5V5L12 7.5 9.5 5Z"/>
      <path d="M12 7.5V21.5"/>
      <path d="M8 10.5H4A1.5 1.5 0 0 0 2.5 12v5A1.5 1.5 0 0 0 4 18.5H8Z"/>
      <path d="M16 10.5h4a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5h-4Z"/>
    </>
  ),
  'graphic-pieces': (
    <>
      <rect x="3" y="7" width="11" height="14" rx="1.5"/>
      <path d="M3 14a7 7 0 0 1 7 7"/>
      <path d="M8 4.5A1.5 1.5 0 0 1 9.5 3h10A1.5 1.5 0 0 1 21 4.5v11a1.5 1.5 0 0 1-1.5 1.5H17"/>
    </>
  ),
  'art-direction': (
    <>
      <path d="M3 8V5a2 2 0 0 1 2-2h3"/>
      <path d="M16 3h3a2 2 0 0 1 2 2v3"/>
      <path d="M21 16v3a2 2 0 0 1-2 2h-3"/>
      <path d="M8 21H5a2 2 0 0 1-2-2v-3"/>
      <circle cx="14" cy="10" r="3"/>
    </>
  ),
};

export default function ServiceIcon({ id, className }: { id: string; className?: string }) {
  if (!GLYPHS[id]) return null;
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
    >
      {GLYPHS[id]}
    </svg>
  );
}
