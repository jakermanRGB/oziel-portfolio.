// Genera imágenes de relleno (paisajes oscuros y cinematográficos) para que el sitio
// se vea completo mientras cargas tu material real.
//
// - Nunca sobrescribe un archivo que ya existe: cuando pongas tu foto real con el
//   mismo nombre (por ejemplo cover.jpg), este script la respeta.
// - Uso: npm run placeholders
import { mkdir, access } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

const SIZES = {
  wide: [2000, 1125], // 16:9
  cinema: [2000, 1250], // 16:10
  land: [1800, 1200], // 3:2
  portrait: [1200, 1500], // 4:5
  tall: [1080, 1920], // 9:16
  og: [1200, 630],
};

const PALETTES = {
  dusk: { sky: ['#0b0d14', '#1a1c2a', '#5a3b2e'], sea: ['#15161c', '#07080a'], sun: '#e0915a', ridge: '#09090c' },
  ocean: { sky: ['#06090c', '#11202a', '#3a5560'], sea: ['#0d1a20', '#040607'], sun: '#9fc1c4', ridge: '#060809' },
  desert: { sky: ['#0d0c0b', '#26211c', '#7a6249'], sea: ['#1b1712', '#0a0908'], sun: '#d9b98a', ridge: '#0c0b09' },
  night: { sky: ['#030405', '#0a0e16', '#1d2a3c'], sea: ['#080a0e', '#020203'], sun: '#8ea7c9', ridge: '#030304' },
  mist: { sky: ['#0c0c0c', '#202020', '#4a4a48'], sea: ['#161616', '#070707'], sun: '#c9c6bf', ridge: '#0a0a0a' },
  ember: { sky: ['#0a0706', '#2a130c', '#8a3b1d'], sea: ['#150b08', '#050303'], sun: '#f0a060', ridge: '#070404' },
};

function rng(seed) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ridge(rand, w, h, baseY, amp, steps) {
  let d = `M0 ${h} L0 ${baseY}`;
  for (let i = 0; i <= steps; i++) {
    const x = (w / steps) * i;
    const y = baseY - rand() * amp - Math.sin(i * 0.7 + rand()) * amp * 0.3;
    d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d + ` L${w} ${h} Z`;
}

function scene(seed, palette, [w, h]) {
  const rand = rng(seed);
  const p = PALETTES[palette];
  const horizon = h * (0.52 + rand() * 0.16);
  const sunX = w * (0.2 + rand() * 0.6);
  const sunY = horizon - h * (0.02 + rand() * 0.12);
  const sunR = Math.min(w, h) * (0.05 + rand() * 0.05);
  const hasRidge = rand() > 0.35;
  const ridgePath = hasRidge ? ridge(rand, w, h, horizon + 2, h * (0.05 + rand() * 0.12), 14 + Math.floor(rand() * 10)) : '';
  const vignette = 0.75 + rand() * 0.15;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.sky[0]}"/>
      <stop offset="0.65" stop-color="${p.sky[1]}"/>
      <stop offset="1" stop-color="${p.sky[2]}"/>
    </linearGradient>
    <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${p.sea[0]}"/>
      <stop offset="1" stop-color="${p.sea[1]}"/>
    </linearGradient>
    <radialGradient id="glow" cx="${sunX}" cy="${sunY}" r="${sunR * 9}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${p.sun}" stop-opacity="0.55"/>
      <stop offset="0.25" stop-color="${p.sun}" stop-opacity="0.12"/>
      <stop offset="1" stop-color="${p.sun}" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="vig" cx="0.5" cy="0.5" r="0.75">
      <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="${vignette}"/>
    </radialGradient>
    <filter id="grain" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="${Math.floor(rand() * 999)}"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.09"/></feComponentTransfer>
    </filter>
    <filter id="blur"><feGaussianBlur stdDeviation="${(sunR * 0.12).toFixed(1)}"/></filter>
  </defs>
  <rect width="${w}" height="${horizon}" fill="url(#sky)"/>
  <rect y="${horizon}" width="${w}" height="${h - horizon}" fill="url(#sea)"/>
  <rect width="${w}" height="${h}" fill="url(#glow)"/>
  <circle cx="${sunX}" cy="${sunY}" r="${sunR}" fill="${p.sun}" opacity="0.8" filter="url(#blur)"/>
  <rect x="${sunX - sunR * 3}" y="${horizon + 4}" width="${sunR * 6}" height="${(h - horizon) * 0.5}" fill="${p.sun}" opacity="0.06" filter="url(#blur)"/>
  ${hasRidge ? `<path d="${ridgePath}" fill="${p.ridge}"/>` : ''}
  <rect width="${w}" height="${h}" fill="url(#vig)"/>
  <rect width="${w}" height="${h}" filter="url(#grain)"/>
</svg>`;
}

async function exists(path) {
  try {
    await access(path);
    return true;
  } catch {
    return false;
  }
}

let created = 0;
let skipped = 0;

async function make(rel, size, palette) {
  const out = join(root, rel);
  if (await exists(out)) {
    skipped++;
    return;
  }
  await mkdir(dirname(out), { recursive: true });
  const svg = scene(rel, palette, SIZES[size]);
  await sharp(Buffer.from(svg)).jpeg({ quality: 72, mozjpeg: true }).toFile(out);
  created++;
}

const projects = {
  salomon: 'desert',
  lululemon: 'mist',
  'jw-marriott-los-cabos': 'dusk',
  vuori: 'ocean',
  'miss-universe': 'ember',
  'corazon-cabo': 'dusk',
  'festival-cine-los-cabos': 'night',
  'cabo-adventures': 'ocean',
  'aion-drone-light-shows': 'night',
};

const projectSet = [
  ['cover.jpg', 'cinema'],
  ['01.jpg', 'wide'],
  ['02.jpg', 'portrait'],
  ['03.jpg', 'portrait'],
  ['04.jpg', 'wide'],
  ['05.jpg', 'land'],
  ['06.jpg', 'land'],
];

for (const [slug, palette] of Object.entries(projects)) {
  for (const [file, size] of projectSet) await make(`src/content/projects/${slug}/${file}`, size, palette);
}

const series = {
  'sea-of-cortez': 'ocean',
  'desert-light': 'desert',
  'pacific-edge': 'mist',
  hospitality: 'dusk',
};
const seriesSet = [
  ['cover.jpg', 'land'],
  ['01.jpg', 'land'],
  ['02.jpg', 'portrait'],
  ['03.jpg', 'portrait'],
  ['04.jpg', 'wide'],
  ['05.jpg', 'portrait'],
  ['06.jpg', 'land'],
  ['07.jpg', 'portrait'],
  ['08.jpg', 'wide'],
];
for (const [slug, palette] of Object.entries(series)) {
  for (const [file, size] of seriesSet) await make(`src/content/photography/${slug}/${file}`, size, palette);
}

const motion = {
  'fpv-demo-reel': ['wide', 'ember'],
  'drone-reel': ['wide', 'desert'],
  'aion-light-show': ['wide', 'night'],
  'cabo-adventures-spot': ['wide', 'ocean'],
  'short-form-ocean': ['tall', 'ocean'],
  'short-form-desert': ['tall', 'desert'],
  'short-form-hotel': ['tall', 'dusk'],
};
for (const [slug, [size, palette]] of Object.entries(motion)) {
  await make(`src/content/motion/${slug}/poster.jpg`, size, palette);
}

await make('src/assets/home/hero.jpg', 'wide', 'dusk');
await make('src/assets/home/reel-poster.jpg', 'wide', 'ember');
await make('src/assets/about/portrait.jpg', 'portrait', 'mist');
await make('src/assets/about/field.jpg', 'wide', 'desert');
await make('public/og-default.jpg', 'og', 'dusk');

console.log(`Placeholders: ${created} creados, ${skipped} ya existían (sin tocar).`);
