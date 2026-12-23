import { reducedMotion } from './util.js';

// A line draws itself down a list of years as the page scrolls, and lights each year's dot as it gets there.
// The place of the line and of the dots (--line, --dot) is set in site.css.
export function initTimeline() {
  const lists = [...document.querySelectorAll('[data-timeline]')].filter((list) => list.children.length);
  if (!lists.length) return;

  const dotOf = (element) => parseFloat(getComputedStyle(element).getPropertyValue('--dot')) || 0;
  const draw = () => {
    // The line reaches to a little below the middle of the screen. At the end of the page it is complete.
    const complete = reducedMotion || scrollY + innerHeight >= document.documentElement.scrollHeight - 4;
    for (const list of lists) {
      const reach = complete ? Infinity : innerHeight * .72 - list.getBoundingClientRect().top;
      const start = dotOf(list);
      const progress = Math.min(1, Math.max(0, (reach - start) / Math.max(1, list.offsetHeight - start)));
      list.style.setProperty('--progress', progress);
      for (const item of list.children) item.classList.toggle('is-reached', item.offsetTop + dotOf(item) <= reach);
    }
  };

  let waiting = false;
  const later = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => { waiting = false; draw(); });
  };
  lists.forEach((list) => list.classList.add('timeline'));
  // The first drawing waits for the empty line to be on screen, so that it too is seen to grow.
  requestAnimationFrame(() => requestAnimationFrame(draw));
  addEventListener('scroll', later, { passive: true });
  addEventListener('resize', later, { passive: true });
  // Fonts and pictures that arrive late change the height.
  if ('ResizeObserver' in window) { const watch = new ResizeObserver(later); lists.forEach((list) => watch.observe(list)); }
}
