import { el, onSwipe, reducedMotion } from './util.js';

const WAIT = 5000; // time on each paper
const MOVE = 1000; // time for the front sheet to go round to the back

const pose = (n) => `translate(calc(${n} * var(--step-x)), calc(${n} * var(--step-y))) perspective(900px) rotateY(-10deg) rotateX(3deg) rotate(${n * 0.7}deg)`;
const ASIDE = 'translate(82%, -2%) perspective(900px) rotateY(-18deg) rotateX(3deg) rotate(7deg)';

// A stack of papers. The front sheet slides aside and goes to the back; the words on the left follow it.
export function initStack(papers) {
  const root = document.querySelector('[data-stack]');
  const link = root.querySelector('[data-stack-link]');
  const sheets = papers.map(makeSheet);
  const panels = papers.map(makePanel);
  root.querySelector('[data-stack-sheets]').append(...sheets);
  root.querySelector('[data-stack-panels]').append(...panels);

  const total = papers.length;
  let current = 0;
  let timer;
  let stopped = reducedMotion;
  let paused = false;
  let seen = false;

  const place = () => {
    sheets.forEach((sheet, i) => {
      const n = (i - current + total) % total;
      sheet.style.transform = pose(n);
      sheet.style.zIndex = total - n;
      sheet.style.filter = n ? `brightness(${1 - n * 0.09})` : '';
      sheet.classList.toggle('is-front', n === 0);
    });
    panels.forEach((panel, i) => {
      panel.classList.toggle('is-current', i === current);
      panel.inert = i !== current;
    });
    link.href = papers[current].url;
  };
  const show = (step) => {
    const mover = sheets[step > 0 ? current : (current - 1 + total) % total];
    current = (current + step + total) % total;
    place();
    if (!reducedMotion) {
      const path = [
        { transform: pose(0), zIndex: total + 1, filter: 'none', offset: 0, easing: 'cubic-bezier(.45, 0, .55, 1)' },
        { transform: ASIDE, zIndex: total + 1, filter: 'none', offset: 0.5, easing: 'steps(1, start)' },
        { transform: ASIDE, zIndex: 0, filter: 'none', offset: 0.501, easing: 'cubic-bezier(.3, 0, .3, 1)' },
        { transform: pose(total - 1), zIndex: 0, filter: `brightness(${1 - (total - 1) * 0.09})`, offset: 1 },
      ];
      mover.getAnimations().forEach((animation) => animation.cancel());
      mover.animate(path, { duration: MOVE, direction: step > 0 ? 'normal' : 'reverse' });
    }
    schedule();
  };
  const schedule = () => {
    clearTimeout(timer);
    if (stopped || paused || !seen || document.hidden) return;
    timer = setTimeout(() => show(1), WAIT);
  };
  const choose = (step) => { stopped = true; show(step); };
  const pause = (value) => () => { paused = value; schedule(); };

  root.querySelector('[data-stack-prev]').addEventListener('click', () => choose(-1));
  root.querySelector('[data-stack-next]').addEventListener('click', () => choose(1));
  onSwipe(root.querySelector('[data-stack-sheets]'), choose);
  root.addEventListener('mouseenter', pause(true));
  root.addEventListener('mouseleave', pause(false));
  root.addEventListener('focusin', pause(true));
  root.addEventListener('focusout', pause(false));
  document.addEventListener('visibilitychange', schedule);
  new IntersectionObserver(([entry]) => { seen = entry.isIntersecting; schedule(); }, { threshold: 0.3 }).observe(root);
  place();
}

function makeSheet(paper) {
  const long = paper.title.length;
  return el('a', { class: 'paper', href: paper.url, target: '_blank', rel: 'noopener', tabindex: '-1' },
    el('span', { class: 'paper__tag', text: paper.tag }),
    el('span', { class: 'paper__journal', text: paper.journal }),
    el('span', { class: 'paper__issue', text: paper.issue }),
    el('span', { class: 'paper__title', vars: { '--size': long > 105 ? '25px' : long > 75 ? '28px' : '32px' } },
      paper.title,
      paper.subtitle && el('small', { text: paper.subtitle })),
    el('span', { class: 'paper__authors', text: paper.authors }),
    el('span', { class: 'paper__doi', text: paper.url.replace('https://', '') }));
}

function makePanel(paper) {
  return el('div', { class: 'feature__panel' },
    el('p', { class: 'feature__quote', text: paper.title }),
    el('p', { class: 'feature__text', text: paper.text }));
}
