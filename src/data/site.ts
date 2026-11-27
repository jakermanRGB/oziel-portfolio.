// Datos globales del sitio. Edita aquí nombre, textos, contacto y redes.
// Todo lo marcado con TODO es contenido de ejemplo que debes reemplazar.

export const site = {
  name: 'Oziel', // TODO: nombre como quieres que aparezca (hero, header, SEO)
  role: 'Filmmaker, photographer & FPV pilot',
  location: 'Los Cabos, MX',
  reach: 'Worldwide',
  since: 2016, // TODO: año en que empezaste
  description:
    'Filmmaker, photographer and FPV / drone pilot based in Los Cabos, Mexico. Commercial, hospitality, outdoor and wildlife work for brands across Baja California Sur and beyond.',
  intro:
    'I make images that move — from the desert ridges of Baja to the open Pacific. Photography, cinematography and FPV flight for brands that want to feel the place.', // TODO
  email: 'hello@example.com', // TODO: tu correo de trabajo
  whatsapp: '', // TODO: número con lada, solo dígitos. Ej: 5216240000000
  socials: [
    { label: 'Instagram', href: 'https://instagram.com/' }, // TODO
    { label: 'Vimeo', href: 'https://vimeo.com/' }, // TODO
    { label: 'YouTube', href: 'https://youtube.com/' }, // TODO
  ],
} as const;

/**
 * FPV Demo Reel destacado en la página principal.
 * - loop: MP4 corto (8–15 s, sin audio, ~2–4 MB) para el fondo del hero y la vista previa.
 * - full: la pieza completa. Puede ser .m3u8 (HLS: Bunny Stream, Cloudflare Stream, Mux)
 *         o un .mp4 directo. Si está vacío, el botón "Play reel" queda desactivado.
 */
export const reel = {
  title: 'FPV Demo Reel',
  year: 2025, // TODO
  duration: '1:30', // TODO
  loop: '', // TODO: ej. '/video/fpv-reel-loop.mp4' o URL del host de video
  full: '', // TODO: ej. 'https://vz-xxxx.b-cdn.net/<id>/playlist.m3u8'
};

export const nav = [
  { label: 'Work', href: '/work/' },
  { label: 'Photography', href: '/photography/' },
  { label: 'Motion', href: '/motion/' },
  { label: 'About', href: '/about/' },
  { label: 'Contact', href: '/contact/' },
] as const;
