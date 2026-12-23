export const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

export async function loadContent(name) {
  const response = await fetch(new URL(`../../../content/${name}.json`, import.meta.url));
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

// Makes an element. Text is always set as text, never as HTML.
export function el(tag, options = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(options)) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'class') node.className = value;
    else if (key === 'text') node.textContent = value;
    else if (key === 'vars') for (const [name, v] of Object.entries(value)) { if (v) node.style.setProperty(name, v); }
    else if (key.startsWith('on')) node.addEventListener(key.slice(2), value);
    else node.setAttribute(key, value === true ? '' : value);
  }
  node.append(...children.filter(Boolean));
  return node;
}

// '2.20 crore' or 'Over 30' with the number large and the words small.
export function figure(value, className) {
  return el('p', { class: className }, ...String(value).split(/(₹?\d[\d.,]*%?)/).filter(Boolean)
    .map((part) => (/\d/.test(part) ? part : el('small', { text: part }))));
}

export function icon(name, size = 13) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', size);
  svg.setAttribute('height', size);
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(ns, 'use');
  use.setAttribute('href', `#i-${name}`);
  svg.append(use);
  return svg;
}

export const pad = (n) => String(n).padStart(2, '0');

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// '2026-11-02' → '02-Nov-2026', '2025-07' → 'Jul-2025', with an end day → '12–17 Apr 2027'
export function calendarDate(date, end) {
  const [y, m, d] = date.split('-').map(Number);
  if (end) {
    const [y2, m2, d2] = end.split('-').map(Number);
    if (y === y2 && m === m2) return `${d}–${d2} ${MONTHS[m - 1]} ${y}`;
    return `${d} ${MONTHS[m - 1]} – ${d2} ${MONTHS[m2 - 1]} ${y2}`;
  }
  return [d && pad(d), m && MONTHS[m - 1], y].filter(Boolean).join('-');
}

export function monthYear(date) {
  const [y, m] = date.split('-').map(Number);
  return m ? `${MONTHS[m - 1]} ${y}` : String(y);
}

// Calls back with -1 or 1 after a sideways swipe on a touch screen.
export function onSwipe(element, callback) {
  let x = 0;
  let y = 0;
  element.addEventListener('touchstart', (e) => { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
  element.addEventListener('touchend', (e) => {
    const dx = e.changedTouches[0].clientX - x;
    const dy = e.changedTouches[0].clientY - y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.4) callback(dx < 0 ? 1 : -1);
  }, { passive: true });
}

export function onResize(callback) {
  let timer;
  let width = innerWidth;
  addEventListener('resize', () => {
    if (innerWidth === width) return;
    width = innerWidth;
    clearTimeout(timer);
    timer = setTimeout(callback, 120);
  }, { passive: true });
}
