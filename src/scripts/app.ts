/**
 * Interacciones globales del sitio.
 *
 * - Scroll suave (Lenis) sincronizado con GSAP ScrollTrigger.
 * - Animaciones por atributos data-* (se montan en cada página y se limpian al navegar):
 *     data-reveal            aparece al entrar en pantalla (data-reveal-delay="0.1")
 *     data-split             títulos que entran línea por línea (data-split-now = sin esperar scroll)
 *     data-statement         texto que se "ilumina" palabra por palabra al hacer scroll
 *     data-parallax          imagen con parallax (valor = intensidad, por defecto 8)
 *     data-hero              hero con imagen que se desplaza bajo el nombre
 *     data-marquee           franja de texto infinita que reacciona al scroll
 *     data-talk              panel "Let's talk" que sube al final
 *     data-hover-list        índice de trabajo con preview a pantalla completa
 *     data-autoplay          videos que se reproducen en pantalla / al pasar el cursor
 *     data-filters           filtros de categorías
 * - Componentes globales: cursor, menú móvil, reproductor de video y lightbox.
 *
 * Todo respeta prefers-reduced-motion.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

const root = document.documentElement;
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/* -------------------------------------------------------------------------- */
/* Scroll suave                                                               */
/* -------------------------------------------------------------------------- */
let lenis: Lenis | null = null;
if (!reduced) {
  lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 1, touchMultiplier: 1.2 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => lenis?.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
}
const stopScroll = () => lenis?.stop();
const startScroll = () => lenis?.start();

/* -------------------------------------------------------------------------- */
/* Ciclo de vida por página                                                   */
/* -------------------------------------------------------------------------- */
type Cleanup = () => void;
let cleanups: Cleanup[] = [];
let ctx: gsap.Context | null = null;
const onCleanup = (fn: Cleanup) => cleanups.push(fn);

function mount() {
  updateCurrentNav();
  if (lenis) {
    lenis.resize();
    lenis.scrollTo(window.scrollY, { immediate: true, force: true });
    lenis.start();
  }

  initReveals();
  initVideos();
  initHoverList();
  initFilters();

  ctx = gsap.context(() => {
    initSplits();
    initStatements();
    initParallax();
    initHero();
    initMarquees();
    initTalk();
  });

  document.fonts?.ready.then(() => ScrollTrigger.refresh());
}

function unmount() {
  closeMenu(true);
  cleanups.forEach((fn) => fn());
  cleanups = [];
  ctx?.revert();
  ctx = null;
  ScrollTrigger.getAll().forEach((t) => t.kill());
  resetCursor();
}

document.addEventListener('astro:page-load', mount);
document.addEventListener('astro:before-preparation', stopScroll);
document.addEventListener('astro:before-swap', unmount);

/* -------------------------------------------------------------------------- */
/* Navegación                                                                 */
/* -------------------------------------------------------------------------- */
function updateCurrentNav() {
  const path = window.location.pathname;
  document.querySelectorAll<HTMLAnchorElement>('.header__nav a').forEach((a) => {
    const href = a.getAttribute('href') ?? '';
    const active = href !== '/' && path.startsWith(href);
    if (active) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
}

function menuEls() {
  return {
    menu: document.querySelector<HTMLElement>('[data-menu]'),
    toggle: document.querySelector<HTMLButtonElement>('[data-menu-toggle]'),
  };
}
function openMenu() {
  const { menu, toggle } = menuEls();
  if (!menu) return;
  menu.hidden = false;
  requestAnimationFrame(() => root.classList.add('menu-open'));
  toggle?.setAttribute('aria-expanded', 'true');
  stopScroll();
}
function closeMenu(immediate = false) {
  const { menu, toggle } = menuEls();
  if (!menu || menu.hidden) return;
  root.classList.remove('menu-open');
  toggle?.setAttribute('aria-expanded', 'false');
  startScroll();
  if (immediate) menu.hidden = true;
  else setTimeout(() => !root.classList.contains('menu-open') && (menu.hidden = true), 800);
}

document.addEventListener('click', (e) => {
  const target = e.target as HTMLElement;
  if (target.closest('[data-menu-toggle]')) {
    root.classList.contains('menu-open') ? closeMenu() : openMenu();
    return;
  }
  if (target.closest('[data-to-top]')) {
    lenis ? lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && root.classList.contains('menu-open')) closeMenu();
});

/* -------------------------------------------------------------------------- */
/* Reveals                                                                    */
/* -------------------------------------------------------------------------- */
function initReveals() {
  const els = document.querySelectorAll<HTMLElement>('[data-reveal]');
  if (reduced || !('IntersectionObserver' in window)) {
    els.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        if (el.dataset.revealDelay) el.style.setProperty('--delay', `${el.dataset.revealDelay}s`);
        el.classList.add('is-in');
        io.unobserve(el);
      });
    },
    { rootMargin: '0px 0px -8% 0px' },
  );
  els.forEach((el) => io.observe(el));
  onCleanup(() => io.disconnect());
}

/* -------------------------------------------------------------------------- */
/* Títulos que entran por líneas                                              */
/* -------------------------------------------------------------------------- */
function initSplits() {
  document.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => {
    if (reduced) {
      el.classList.add('is-split');
      return;
    }
    const byChars = el.dataset.split === 'chars';
    const now = el.hasAttribute('data-split-now');
    SplitText.create(el, {
      type: byChars ? 'lines,chars' : 'lines',
      mask: 'lines',
      linesClass: 'split-line',
      autoSplit: true,
      onSplit(self) {
        el.classList.add('is-split');
        return gsap.from(byChars ? self.chars : self.lines, {
          yPercent: 115,
          duration: byChars ? 1.4 : 1.2,
          ease: 'expo.out',
          stagger: byChars ? 0.035 : 0.09,
          delay: now ? 0.15 : 0,
          scrollTrigger: now ? undefined : { trigger: el, start: 'top 88%', once: true },
        });
      },
    });
  });
}

/* -------------------------------------------------------------------------- */
/* Frase que se ilumina al leerla                                             */
/* -------------------------------------------------------------------------- */
function initStatements() {
  document.querySelectorAll<HTMLElement>('[data-statement]').forEach((el) => {
    if (reduced) return;
    const split = SplitText.create(el, { type: 'words', wordsClass: 'statement-word' });
    gsap.fromTo(
      split.words,
      { opacity: 0.14 },
      {
        opacity: 1,
        ease: 'none',
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 50%', scrub: true },
      },
    );
  });
}

/* -------------------------------------------------------------------------- */
/* Parallax                                                                   */
/* -------------------------------------------------------------------------- */
function initParallax() {
  if (reduced) return;
  document.querySelectorAll<HTMLElement>('[data-parallax]').forEach((el) => {
    const inner = el.firstElementChild as HTMLElement | null;
    if (!inner) return;
    const amount = Number(el.dataset.parallax || 8);
    gsap.set(inner, { scale: 1 + (amount * 2.2) / 100 });
    gsap.fromTo(
      inner,
      { yPercent: -amount },
      {
        yPercent: amount,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });
}

/* -------------------------------------------------------------------------- */
/* Hero: la imagen se desplaza bajo el nombre                                  */
/* -------------------------------------------------------------------------- */
function initHero() {
  const hero = document.querySelector<HTMLElement>('[data-hero]');
  if (!hero || reduced) return;
  const media = hero.querySelector<HTMLElement>('[data-hero-media]');
  const name = hero.querySelector<HTMLElement>('[data-hero-name]');
  const meta = hero.querySelectorAll<HTMLElement>('[data-hero-meta]');
  const st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: true };
  if (media) gsap.to(media, { yPercent: 28, scale: 1.08, ease: 'none', scrollTrigger: st });
  if (name) gsap.to(name, { yPercent: -35, ease: 'none', scrollTrigger: st });
  if (meta.length) gsap.to(meta, { opacity: 0, y: -20, ease: 'none', scrollTrigger: { ...st, end: '40% top' } });
}

/* -------------------------------------------------------------------------- */
/* Marquee que reacciona a la velocidad y dirección del scroll                */
/* -------------------------------------------------------------------------- */
function initMarquees() {
  document.querySelectorAll<HTMLElement>('[data-marquee]').forEach((el) => {
    const track = el.querySelector<HTMLElement>('[data-marquee-track]');
    if (!track) return;
    const duration = Number(el.dataset.marquee || 40);
    const tween = gsap.to(track, { xPercent: -50, duration, ease: 'none', repeat: -1 });
    if (reduced) {
      tween.timeScale(0.4);
      return;
    }
    ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate(self) {
        const boost = 1 + Math.min(Math.abs(self.getVelocity()) / 400, 5);
        gsap.to(tween, { timeScale: self.direction * boost, duration: 0.2, overwrite: true });
        gsap.to(tween, { timeScale: self.direction, duration: 1.2, delay: 0.2 });
      },
    });
  });
}

/* -------------------------------------------------------------------------- */
/* "Let's talk" sube al final                                                 */
/* -------------------------------------------------------------------------- */
function initTalk() {
  const talk = document.querySelector<HTMLElement>('[data-talk]');
  const panel = talk?.querySelector<HTMLElement>('[data-talk-panel]');
  if (!talk || !panel || reduced) return;
  gsap.fromTo(
    panel,
    { yPercent: 45, borderRadius: '24px 24px 0 0' },
    {
      yPercent: 0,
      borderRadius: '0px 0px 0 0',
      ease: 'none',
      scrollTrigger: { trigger: talk, start: 'top bottom', end: 'bottom bottom', scrub: true },
    },
  );
}

/* -------------------------------------------------------------------------- */
/* Índice con preview a pantalla completa                                     */
/* -------------------------------------------------------------------------- */
function initHoverList() {
  if (!finePointer) return;
  document.querySelectorAll<HTMLElement>('[data-hover-list]').forEach((list) => {
    const preview = list.querySelector<HTMLElement>('[data-hover-preview]');
    if (!preview) return;
    const medias = Array.from(preview.querySelectorAll<HTMLElement>('[data-hover-media]'));
    let current = -1;

    const show = (i: number) => {
      if (i === current) return;
      medias[current]?.classList.remove('is-active');
      medias[current]?.querySelector('video')?.pause();
      current = i;
      const m = medias[i];
      if (!m) return;
      m.classList.add('is-active');
      const v = m.querySelector<HTMLVideoElement>('video[data-src]');
      if (v) playVideo(v);
      list.classList.add('is-hovering');
    };
    const hide = () => {
      medias[current]?.classList.remove('is-active');
      medias[current]?.querySelector('video')?.pause();
      current = -1;
      list.classList.remove('is-hovering');
    };

    const onOver = (e: PointerEvent) => {
      const item = (e.target as HTMLElement).closest<HTMLElement>('[data-hover-item]');
      if (item) show(Number(item.dataset.hoverItem));
    };
    list.addEventListener('pointerover', onOver);
    list.addEventListener('pointerleave', hide);
    onCleanup(() => {
      list.removeEventListener('pointerover', onOver);
      list.removeEventListener('pointerleave', hide);
    });
  });
}

/* -------------------------------------------------------------------------- */
/* Videos en loop                                                             */
/* -------------------------------------------------------------------------- */
function playVideo(v: HTMLVideoElement) {
  if (!v.src && v.dataset.src) v.src = v.dataset.src;
  const p = v.play();
  p?.then(() => v.classList.add('is-playing')).catch(() => {});
}

function initVideos() {
  const videos = document.querySelectorAll<HTMLVideoElement>('video[data-autoplay]');
  if (!videos.length) return;

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        const v = target as HTMLVideoElement;
        if (isIntersecting) playVideo(v);
        else v.pause();
      });
    },
    { rootMargin: '10% 0px' },
  );

  videos.forEach((v) => {
    if (reduced) return; // con reduced-motion se queda el póster
    const mode = v.dataset.autoplay;
    if (mode === 'hover' && finePointer) {
      const scope = v.closest<HTMLElement>('[data-hover-scope]') ?? v.parentElement!;
      const enter = () => playVideo(v);
      const leave = () => v.pause();
      scope.addEventListener('pointerenter', enter);
      scope.addEventListener('pointerleave', leave);
      onCleanup(() => {
        scope.removeEventListener('pointerenter', enter);
        scope.removeEventListener('pointerleave', leave);
      });
    } else {
      io.observe(v);
    }
  });
  onCleanup(() => io.disconnect());
}

/* -------------------------------------------------------------------------- */
/* Filtros                                                                    */
/* -------------------------------------------------------------------------- */
function initFilters() {
  document.querySelectorAll<HTMLElement>('[data-filters]').forEach((group) => {
    const target = document.querySelector<HTMLElement>(group.dataset.filters || '');
    if (!target) return;
    const buttons = group.querySelectorAll<HTMLButtonElement>('[data-filter]');
    const onClick = (e: Event) => {
      const btn = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-filter]');
      if (!btn) return;
      const value = btn.dataset.filter!;
      buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      target.querySelectorAll<HTMLElement>('[data-tags]').forEach((item) => {
        const show = value === 'all' || item.dataset.tags!.split(' ').includes(value);
        item.classList.toggle('is-filtered', !show);
        item.toggleAttribute('hidden', !show);
      });
      ScrollTrigger.refresh();
    };
    group.addEventListener('click', onClick);
    onCleanup(() => group.removeEventListener('click', onClick));
  });
}

/* -------------------------------------------------------------------------- */
/* Cursor                                                                     */
/* -------------------------------------------------------------------------- */
const cursor = document.querySelector<HTMLElement>('[data-cursor-el]');
const cursorLabel = cursor?.querySelector<HTMLElement>('[data-cursor-label]');
function resetCursor() {
  cursor?.classList.remove('is-active');
}
if (cursor && cursorLabel && finePointer) {
  root.classList.add('has-cursor');
  const xTo = gsap.quickTo(cursor, 'x', { duration: reduced ? 0.01 : 0.45, ease: 'power3' });
  const yTo = gsap.quickTo(cursor, 'y', { duration: reduced ? 0.01 : 0.45, ease: 'power3' });
  window.addEventListener('pointermove', (e) => {
    xTo(e.clientX);
    yTo(e.clientY);
  });
  document.addEventListener('pointerover', (e) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>('[data-cursor]');
    if (el) {
      cursorLabel.textContent = el.dataset.cursor || '';
      cursor.classList.add('is-active');
    } else {
      cursor.classList.remove('is-active');
    }
  });
  document.documentElement.addEventListener('pointerleave', () => cursor.classList.add('is-hidden'));
  document.documentElement.addEventListener('pointerenter', () => cursor.classList.remove('is-hidden'));
}

/* -------------------------------------------------------------------------- */
/* Reproductor de video (MP4 o HLS)                                           */
/* -------------------------------------------------------------------------- */
type HlsInstance = { destroy(): void; loadSource(s: string): void; attachMedia(v: HTMLVideoElement): void };
let hls: HlsInstance | null = null;

async function loadSource(video: HTMLVideoElement, src: string) {
  const isHls = /\.m3u8(\?|$)/.test(src);
  if (isHls && !video.canPlayType('application/vnd.apple.mpegurl')) {
    const { default: Hls } = await import('hls.js');
    if (Hls.isSupported()) {
      const instance = new Hls({ capLevelToPlayerSize: true });
      instance.loadSource(src);
      instance.attachMedia(video);
      hls = instance;
      return;
    }
  }
  video.src = src;
}

const player = document.querySelector<HTMLDialogElement>('[data-player]');
const playerVideo = player?.querySelector<HTMLVideoElement>('[data-player-video]');
const playerTitle = player?.querySelector<HTMLElement>('[data-player-title]');

async function openPlayer(src: string, title: string) {
  if (!player || !playerVideo) return;
  if (playerTitle) playerTitle.textContent = title;
  player.showModal();
  requestAnimationFrame(() => player.classList.add('is-visible'));
  stopScroll();
  await loadSource(playerVideo, src);
  playerVideo.play().catch(() => {});
}
function closePlayer() {
  if (!player || !playerVideo) return;
  playerVideo.pause();
  hls?.destroy();
  hls = null;
  playerVideo.removeAttribute('src');
  playerVideo.load();
  player.classList.remove('is-visible');
  player.close();
  startScroll();
}

document.addEventListener('click', (e) => {
  const trigger = (e.target as HTMLElement).closest<HTMLElement>('[data-play]');
  if (trigger && trigger.dataset.play) {
    e.preventDefault();
    openPlayer(trigger.dataset.play, trigger.dataset.playTitle || '');
  }
  if ((e.target as HTMLElement).closest('[data-player-close]')) closePlayer();
});
player?.addEventListener('cancel', (e) => {
  e.preventDefault();
  closePlayer();
});

/* -------------------------------------------------------------------------- */
/* Lightbox                                                                   */
/* -------------------------------------------------------------------------- */
const lb = document.querySelector<HTMLDialogElement>('[data-lightbox-el]');
const lbImg = lb?.querySelector<HTMLImageElement>('[data-lb-img]');
const lbCaption = lb?.querySelector<HTMLElement>('[data-lb-caption]');
const lbCount = lb?.querySelector<HTMLElement>('[data-lb-count]');
let lbItems: HTMLElement[] = [];
let lbIndex = 0;

function lbShow(i: number) {
  if (!lbImg || !lbItems.length) return;
  lbIndex = (i + lbItems.length) % lbItems.length;
  const item = lbItems[lbIndex];
  lbImg.classList.add('is-loading');
  lbImg.onload = () => lbImg.classList.remove('is-loading');
  lbImg.src = item.dataset.full || '';
  lbImg.alt = item.dataset.alt || '';
  if (lbCaption) lbCaption.textContent = item.dataset.caption || '';
  if (lbCount) lbCount.textContent = `${String(lbIndex + 1).padStart(2, '0')} / ${String(lbItems.length).padStart(2, '0')}`;
}
function lbClose() {
  lb?.close();
  startScroll();
}

document.addEventListener('click', (e) => {
  const t = e.target as HTMLElement;
  const item = t.closest<HTMLElement>('[data-lightbox]');
  if (item && lb) {
    e.preventDefault();
    const gallery = item.closest('[data-gallery]') ?? document;
    lbItems = Array.from(gallery.querySelectorAll<HTMLElement>('[data-lightbox]')).filter((el) => !el.closest('[hidden]'));
    lb.showModal();
    stopScroll();
    lbShow(lbItems.indexOf(item));
    return;
  }
  if (t.closest('[data-lb-close]')) lbClose();
  if (t.closest('[data-lb-prev]')) lbShow(lbIndex - 1);
  if (t.closest('[data-lb-next]')) lbShow(lbIndex + 1);
});
lb?.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') lbShow(lbIndex - 1);
  if (e.key === 'ArrowRight') lbShow(lbIndex + 1);
});
lb?.addEventListener('cancel', (e) => {
  e.preventDefault();
  lbClose();
});
let touchX = 0;
lb?.addEventListener('touchstart', (e) => (touchX = e.touches[0].clientX), { passive: true });
lb?.addEventListener(
  'touchend',
  (e) => {
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) lbShow(lbIndex + (dx < 0 ? 1 : -1));
  },
  { passive: true },
);
