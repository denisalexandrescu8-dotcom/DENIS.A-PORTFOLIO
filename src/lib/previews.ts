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

// Vertical clips for the hero mosaic (360x640), each linking to its project.
export const HERO_REEL: { id: string; src: string; poster: string }[] = [
  { id: 'tabletop-creator', src: '/projects/previews/ttc-halloween-v.mp4', poster: '/projects/previews/ttc-halloween-v.jpg' },
  { id: 'luxe-wear-launch', src: '/projects/previews/fernando-v.mp4', poster: '/projects/previews/fernando-v.jpg' },
  { id: 'arcade-shangoclub', src: '/projects/previews/arcade-v.mp4', poster: '/projects/previews/arcade-v.jpg' },
  { id: 'templum-social', src: '/projects/previews/templum-v.mp4', poster: '/projects/previews/templum-v.jpg' },
  { id: 'tabletop-creator', src: '/projects/previews/ttc-card-v.mp4', poster: '/projects/previews/ttc-card-v.jpg' },
];
