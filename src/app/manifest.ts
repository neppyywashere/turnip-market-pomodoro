import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Turnip Market',
    short_name: 'Turnip Market',
    description: 'A Pomodoro timer wrapped in a pixel-art farming game. Grow your productivity, one turnip at a time.',
    start_url: '/',
    display: 'standalone',
    background_color: '#87CEEB',
    theme_color: '#87CEEB',
    orientation: 'portrait-primary',
    icons: [
      {
        src: '/icon.svg',
        sizes: 'any',
        type: 'image/svg+xml',
        purpose: 'any',
      },
    ],
  };
}
