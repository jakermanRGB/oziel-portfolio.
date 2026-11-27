---
# TODO: texto de ejemplo — reemplaza título, año, rol, resumen, créditos y fotos.
title: "lululemon"
client: "lululemon"
year: 2025
location: "Los Cabos, Baja California Sur"
category: "Lifestyle Campaign"
role: "Photography & Cinematography"
disciplines: [photography, cinematography, color-grading]
summary: "Early light, salt air and bodies in motion. A lifestyle story built on natural light and a small, fast crew."
cover: ./cover.jpg
coverAlt: "lululemon — cover"
# heroVideo:
#   loop: /video/lululemon-loop.mp4
#   full: https://<tu-host-de-video>/lululemon/playlist.m3u8
featured: true
order: 2

gallery:
  - type: full
    image: { src: ./01.jpg, alt: "" }
  - type: pair
    images:
      - { src: ./02.jpg, alt: "" }
      - { src: ./03.jpg, alt: "" }
  - type: text
    label: Approach
    body: "Write two or three lines about how the project was shot — the crew, the gear, the decisions that shaped the look."
  - type: video
    poster: ./04.jpg
    caption: "Main film"
    # video: { loop: /video/lululemon-teaser.mp4, full: https://.../playlist.m3u8 }
  - type: pair
    images:
      - { src: ./05.jpg, alt: "" }
      - { src: ./06.jpg, alt: "" }

credits:
  - { role: Client, name: "lululemon" }
  - { role: "Photography & Cinematography", name: Oziel }
  - { role: Production, name: "—" }
---

Use this space for the longer story of the project: the brief, the location, the conditions, what made it special. It appears under **[ The story ]**. Markdown works here.
