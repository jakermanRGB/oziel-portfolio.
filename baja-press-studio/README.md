# Baja Press Studio

Mini app local para empaquetar los carruseles 4:5 de **@baja.press** (foto original + risografía de Firefly → 2 slides de 1080 × 1350 px con sello). Un solo archivo, sin dependencias ni servidor.

## Abrir

- **Rápido:** doble clic en `index.html`.
- **Con sello automático desde la carpeta:** pon tu `baja-press-firma.png` (PNG transparente) junto a `index.html` y abre la app con un servidor local:

```bash
cd baja-press-studio
```

```bash
python3 -m http.server 8000
```

Luego abre http://localhost:8000. Si abres el archivo directo (`file://`), el navegador bloquea usar ese PNG en la exportación; en ese caso súbelo con **"Subir PNG transparente…"** y quedará guardado en el navegador.

## Flujo

1. Arrastra la **Foto Original** y el **Print Risografía**. Puedes arrastrar los dos archivos juntos, hacer clic o pegar con ⌘V.
2. Reencuadra si hace falta: con los sliders, o arrastrando sobre la vista previa (doble clic centra la imagen). El **Recorte de bordes** (4 px por defecto) quita las líneas que deja Firefly en las orillas.
3. Ajusta el sello: esquina, tamaño, margen, opacidad, rotación y color. **Auto** mide la luminancia de la esquina: fondo claro → vino en *multiply*, fondo oscuro → crema encima.
4. Opcional: marco Polaroid y la ubicación en cursiva.
5. **Descargar ambos**: salen como `baja-press-<ubicación|fecha>-01-riso.png` y `-02-foto.png`, en el orden que elijas.

Los ajustes se guardan en el navegador (`localStorage`). Las imágenes nunca salen de tu computadora.
