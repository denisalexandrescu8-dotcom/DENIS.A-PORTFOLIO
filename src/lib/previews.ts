// Silent 5 s clips cut from published project videos (public/projects/previews).

// Hover previews for video project cards (640x400).
export const PROJECT_PREVIEWS: Record<string, string> = {
  'tabletop-creator': '/projects/previews/tabletop-creator-h.mp4',
  'teros-motion': '/projects/previews/teros-motion-h.mp4',
  'templum-social': '/projects/previews/templum-social-h.mp4',
  'arcade-shangoclub': '/projects/previews/arcade-shangoclub-h.mp4',
  'luxe-wear-launch': '/projects/previews/luxe-wear-launch-h.mp4',
  'puerta-madriz': '/projects/previews/puerta-madriz-h.mp4',
};

// Hero mosaic: motion loops (src) and identity stills (no src), each linking to its project.
export const HERO_REEL: { id: string; src?: string; poster: string }[] = [
  { id: 'tabletop-creator', src: '/projects/previews/ttc-halloween-v.mp4', poster: '/projects/previews/ttc-halloween-v.jpg' },
  { id: 'vanguard-campaign', poster: '/projects/cards/vanguard-campaign-800.webp' },
  { id: 'teros-motion', src: '/projects/previews/teros-motion-h.mp4', poster: '/projects/previews/teros-motion-h.jpg' },
  { id: 'conef-2025', poster: '/projects/cards/conef-2025-800.webp' },
  { id: 'arcade-shangoclub', src: '/projects/previews/arcade-v.mp4', poster: '/projects/previews/arcade-v.jpg' },
];
