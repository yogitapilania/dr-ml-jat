import { el, reducedMotion } from './util.js';

const FADE = 900;        // the fade itself is in site.css, .slide.is-current
const WAIT = 4000;       // time on each slide
const WAIT_FIRST = 9000; // longer on the name slide, so its text can be read
const PATIENCE = 3000;   // longest wait for a photograph that is still loading
const SWIPE = 50;        // pixels to move before a swipe counts

export function initHero(content) {
  const hero = document.querySelector('[data-hero]');
  const view = hero.querySelector('[data-hero-track]');
  const prev = hero.querySelector('[data-hero-prev]');
  const next = hero.querySelector('[data-hero-next]');
  if (!content?.slides?.length) return;

  content.slides.forEach((slide) => view.append(makeSlide(slide)));
  const slides = [...view.children];
  const total = slides.length;

  let current = 0;
  let timer;
  let stopped = reducedMotion;
  let paused = false;

  // A slide appears only when its photograph is ready, so it never fades in empty.
  const ready = (slide) => Promise.race([
    slide.querySelector('.slide__photo').decode().catch(() => {}),
    new Promise((done) => { setTimeout(done, PATIENCE); }),
  ]);
  const show = async (index) => {
    clearTimeout(timer);
    current = (index + total) % total;
    const wanted = current;
    await ready(slides[wanted]);
    if (wanted !== current) return; // another slide was chosen meanwhile
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-current', i === current);
      slide.inert = i !== current;
    });
    schedule();
  };
  const schedule = () => {
    clearTimeout(timer);
    if (stopped || paused || document.hidden) return;
    timer = setTimeout(() => show(current + 1), (current === 0 ? WAIT_FIRST : WAIT) + FADE);
  };
  const step = (by) => () => { stop(); show(current + by); };
  const stop = () => { stopped = true; clearTimeout(timer); };
  const pause = (value) => () => { paused = value; schedule(); };

  prev.addEventListener('click', step(-1));
  next.addEventListener('click', step(1));
  prev.hidden = next.hidden = total < 2;

  hero.addEventListener('mouseenter', pause(true));
  hero.addEventListener('mouseleave', pause(false));
  hero.addEventListener('focusin', pause(true));
  hero.addEventListener('focusout', pause(false));
  document.addEventListener('visibilitychange', schedule);

  // Drag or swipe: left for the next slide, right for the one before
  let start = null;
  let moved = 0;
  view.addEventListener('pointerdown', (e) => { if (e.button === 0) { start = e.clientX; moved = 0; } });
  addEventListener('pointermove', (e) => { if (start !== null) moved = e.clientX - start; });
  addEventListener('pointerup', () => {
    if (start === null) return;
    start = null;
    if (Math.abs(moved) > SWIPE) { stop(); show(current + (moved < 0 ? 1 : -1)); }
    setTimeout(() => { moved = 0; }); // after the click that follows a drag
  });
  addEventListener('pointercancel', () => { start = null; moved = 0; });
  view.addEventListener('click', (e) => { if (Math.abs(moved) > 6) e.preventDefault(); }, true);
  view.addEventListener('dragstart', (e) => e.preventDefault());

  show(0);
}

function makeSlide(slide) {
  const photo = {
    src: slide.image, srcset: `${slide.small} 900w, ${slide.image} ${slide.width}w`, sizes: '(max-width: 767px) 1400px, 100vw',
    width: slide.width, height: slide.height, decoding: 'async', fetchpriority: 'low',
    vars: { '--focus': slide.focus, '--focus-tablet': slide.focusTablet || slide.focus, '--focus-phone': slide.focusPhone || slide.focus },
  };
  return el('div', { class: 'slide' },
    el('img', { class: 'slide__photo', alt: slide.alt, ...photo }),
    // What shows through the glass header: the same photograph, turned over at its top edge
    el('img', { class: 'slide__photo slide__photo--under', alt: '', 'aria-hidden': 'true', ...photo }),
    el('div', { class: 'slide__in' },
      el('h2', { class: 'slide__title', text: slide.title }),
      el('a', { class: 'btn-hero', href: slide.url, target: '_blank', rel: 'noopener', 'aria-label': slide.label, text: slide.cta })));
}
