import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'MYBOYS · Boat Log',
    short_name: 'MYBOYS',
    description: 'Shared co-owner vessel log and maintenance tracker',
    start_url: '/',
    display: 'standalone',
    background_color: '#080E1E',
    theme_color: '#080E1E',
    orientation: 'portrait',
    icons: [
      {
        src: '/icons/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
}
