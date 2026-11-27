# Oziel — Portfolio

Portafolio de fotografía, cinematografía, FPV y drone cinematography. Los Cabos, México.

Sitio estático hecho con **Astro**, animaciones con **GSAP** + **Lenis**, imágenes optimizadas automáticamente (AVIF/WebP) y video por streaming (MP4 o HLS).

> Todo el contenido actual (textos, fotos, años, créditos) es **de ejemplo**. Busca `TODO` en el proyecto para ver qué reemplazar.

---

## Comandos

```bash
npm install          # instalar dependencias (una vez)
npm run dev          # servidor local en http://localhost:4321
npm run build        # revisión de tipos + build de producción en /dist
npm run preview      # ver el build de producción localmente
npm run placeholders # regenera imágenes de relleno (nunca sobrescribe tus fotos)
```

---

## Estructura

```
src/
  data/
    site.ts          ← nombre, intro, email, WhatsApp, redes y el FPV Demo Reel
    clients.ts       ← lista de clientes (marquee del Home y About)
    disciplines.ts   ← disciplinas permitidas (Photography, FPV, Drone…)
  content/
    projects/<slug>/     ← un proyecto = una carpeta (index.md + fotos)
    photography/<slug>/  ← una serie fotográfica = una carpeta
    motion/<slug>/       ← una pieza de video = una carpeta (index.md + poster.jpg)
  assets/            ← imágenes del Home (hero, póster del reel) y About (retrato)
  components/        ← piezas reutilizables (índice de proyectos, galería, reproductor…)
  pages/             ← rutas: /, /work, /work/[slug], /photography, /motion, /about, /contact
  scripts/app.ts     ← animaciones, scroll suave, cursor, reproductor y lightbox
  styles/global.css  ← sistema visual: colores, tipografía, espaciado
public/              ← archivos servidos tal cual (favicon, og-default.jpg, videos cortos)
```

---

## Agregar un proyecto

1. Copia una carpeta existente en `src/content/projects/`, por ejemplo `salomon/` → `nuevo-proyecto/`.
   El nombre de la carpeta es la URL: `/work/nuevo-proyecto/`.
2. Reemplaza las fotos (`cover.jpg`, `01.jpg`…) por las tuyas. Exporta a **~2560 px** de lado largo, JPG calidad alta.
   El sitio genera automáticamente las versiones AVIF/WebP en todos los tamaños.
3. Edita `index.md`:

```yaml
title: "Nombre del proyecto"
client: "Cliente"
year: 2025
location: "Los Cabos, Baja California Sur"
category: "Commercial"
role: "Director of Photography & FPV Pilot"
disciplines: [cinematography, fpv, color-grading]   # claves de src/data/disciplines.ts
summary: "Dos o tres líneas sobre el proyecto."
cover: ./cover.jpg
heroVideo:                     # opcional
  loop: /video/nuevo-loop.mp4  # MP4 corto sin audio (fondo del hero)
  full: https://.../playlist.m3u8   # pieza completa (botón "Watch the film")
featured: true                 # aparece en "Selected Work" del Home
order: 3                       # orden en los listados (menor = primero)
draft: false                   # true = oculto

gallery:                       # bloques en el orden que quieras
  - type: full                 # imagen a todo lo ancho
    image: { src: ./01.jpg, alt: "Descripción" }
  - type: pair                 # dos imágenes lado a lado
    images:
      - { src: ./02.jpg, alt: "" }
      - { src: ./03.jpg, alt: "" }
  - type: trio                 # tres imágenes
    images: [...]
  - type: video                # video con póster; reproduce en el modal
    poster: ./04.jpg
    video: { loop: /video/teaser.mp4, full: https://.../playlist.m3u8 }
    caption: "Main film"
    vertical: false            # true para 9:16
  - type: text
    label: Approach
    body: "Texto breve."
  - type: quote
    body: "Una frase."
    cite: "Cliente"

credits:
  - { role: Director of Photography, name: Oziel }
  - { role: Client, name: Cliente }
```

Debajo del bloque `---` puedes escribir la historia larga del proyecto en Markdown (aparece en **[ The story ]**).

Si algo está mal escrito (por ejemplo una disciplina que no existe), `npm run build` te dice exactamente qué y dónde.

## Agregar una serie de fotografía

Carpeta nueva en `src/content/photography/<slug>/` con `index.md`:

```yaml
title: "Sea of Cortez"
genre: wildlife          # wildlife | landscape | nature | commercial | portrait
year: 2025
location: "Cabo Pulmo"
summary: "Una línea."
cover: ./cover.jpg
photos:
  - { src: ./01.jpg, alt: "Ballena jorobada", caption: "Opcional" }
```

La retícula se arma sola: horizontales a todo lo ancho, verticales en pares.

## Agregar una pieza de video (Motion)

Carpeta en `src/content/motion/<slug>/` con `poster.jpg` e `index.md`:

```yaml
title: "Open Water"
client: "Cabo Adventures"
year: 2024
kind: commercial        # reel | commercial | fpv | drone | short-form
duration: "0:30"
vertical: false         # true para reels 9:16
poster: ./poster.jpg
video:
  loop: /video/open-water-loop.mp4   # vista previa al pasar el cursor
  full: https://.../playlist.m3u8     # se abre en el reproductor
project: cabo-adventures            # opcional: enlaza a /work/cabo-adventures/
```

---

## Video: dónde alojarlo

Los videos **no** van en el repositorio (pesan demasiado). Dos tipos de archivo:

| Uso | Formato | Dónde |
|---|---|---|
| **Loop** (hero, vistas previas) | MP4 H.264, 8–15 s, sin audio, 1080p, ~2–4 MB | `public/video/` o el host de video |
| **Pieza completa** (reproductor) | HLS `.m3u8` (o MP4) | Bunny Stream, Cloudflare Stream o Mux |

Recomendado: **Bunny Stream** (barato, HLS adaptativo, CDN global). Subes el video, copias la URL de "HLS Playlist" y la pegas en `full`.

### FPV Demo Reel
Se configura en `src/data/site.ts` → `reel.loop` y `reel.full`. Mientras `full` esté vacío, el botón muestra "Coming soon".

Para crear el loop desde el reel con ffmpeg:

```bash
ffmpeg -ss 00:00:12 -t 10 -i reel.mov -an -vf "scale=1920:-2" -c:v libx264 -crf 26 -preset slow -movflags +faststart public/video/fpv-reel-loop.mp4
```

---

## Deploy (Vercel)

1. En [vercel.com/new](https://vercel.com/new) importa el repo `jakermanRGB/oziel-portfolio.` (Vercel detecta Astro solo).
2. Rama de producción: `main`.
3. Cada `git push` publica automáticamente en 1–3 minutos.
4. Cuando tengas dominio, cámbialo en `astro.config.mjs` → `site`.

---

## Pendientes (TODO)

- [ ] `src/data/site.ts`: nombre, intro, email, WhatsApp, redes, año de inicio, URLs del reel.
- [ ] Textos, años, roles y créditos reales en cada proyecto.
- [ ] Fotos reales de proyectos, series, retrato (`src/assets/about/portrait.jpg`) y hero (`src/assets/home/hero.jpg`).
- [ ] Bio, certificación de piloto y equipo en `src/pages/about.astro`.
- [ ] `public/og-default.jpg` (imagen para compartir, 1200×630).
- [ ] Confirmar permisos de uso público del material de cada cliente.
- [ ] Dominio en `astro.config.mjs`.
