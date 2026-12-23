import { el, reducedMotion } from './util.js';

const FADE = 900;        // the fade itself is in site.css, .slide.is-current
const WAIT = 4000;       // time on each slide
const WAIT_FIRST = 9000; // longer on the name slide, so its text can be read
const PATIENCE = 3000;   // longest wait for a photograph that is still loading
const SWIPE = 50;        // pixels to move before a swipe counts

export function initHero(content) {
  const hero = document.querySelector('[data-hero]');
  const view = hero.querySelector('[data-hero-track]');
  const dots = hero.querySelector('[data-hero-dots]');
  if (!content?.slides?.length) return;

  content.slides.forEach((slide) => view.append(makeSlide(slide)));
  const slides = [...view.children];
  const total = slides.length;

  let current = 0;
  let timer;
  let stopped = reducedMotion;
  let paused = false;

  const buttons = slides.map((_, i) => el('button', {
    type: 'button', 'aria-label': `Show slide ${i + 1} of ${total}`, onclick: () => { stop(); show(i); },
  }));
  dots.append(...buttons);

  // A slide appears only when its photograph is ready, so it never fades in empty.
  const ready = (slide) => Promise.race([
    slide.querySelector('.slide__photo').decode().catch(() => {}),
    new Promise((done) => { setTimeout(done, PATIENCE); }),
  ]);
  const show = async (next) => {
    clearTimeout(timer);
    current = (next + total) % total;
    const wanted = current;
    mark();
    await ready(slides[wanted]);
    if (wanted !== current) return; // another slide was chosen meanwhile
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-current', i === current);
      slide.inert = i !== current;
    });
    schedule();
  };
  const mark = () => {
    buttons.forEach((button, i) => (i === current ? button.setAttribute('aria-current', 'true') : button.removeAttribute('aria-current')));
  };
  const schedule = () => {
    clearTimeout(timer);
    if (stopped || paused || document.hidden) return;
    timer = setTimeout(() => show(current + 1), (current === 0 ? WAIT_FIRST : WAIT) + FADE);
  };
  const stop = () => { stopped = true; clearTimeout(timer); };
  const pause = (value) => () => { paused = value; schedule(); };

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
  return el('div', { class: 'slide' },
    el('img', {
      class: 'slide__photo', src: slide.image, srcset: `${slide.small} 900w, ${slide.image} ${slide.width}w`, sizes: '(max-width: 767px) 1400px, 100vw',
      width: slide.width, height: slide.height, alt: slide.alt, decoding: 'async', fetchpriority: 'low',
      vars: { '--focus': slide.focus, '--focus-tablet': slide.focusTablet || slide.focus, '--focus-phone': slide.focusPhone || slide.focus },
    }),
    el('div', { class: 'slide__in' },
      el('h2', { class: 'slide__title', text: slide.title }),
      el('a', { class: 'btn-hero', href: slide.url, target: '_blank', rel: 'noopener', 'aria-label': slide.label, text: slide.cta })));
}
