import { el, icon } from './util.js';

// Honours grouped by year, newest first. With data-limit, only the featured ones.
export function initAwards(content) {
  const list = document.querySelector('[data-awards]');
  if (!content) { list.closest('section').remove(); return; }
  const limit = Number(list.dataset.limit);
  const items = limit ? content.items.filter((item) => item.featured).slice(0, limit) : content.items;

  const years = new Map();
  items.forEach((item) => years.set(item.year, [...(years.get(item.year) ?? []), item]));
  list.append(...[...years].map(([year, honours]) =>
    el('li', { class: 'honours__year rv' },
      el('p', { class: `honours__date${year ? '' : ' honours__date--none'}`, text: year ?? 'Also received' }),
      el('ul', {}, ...honours.map(makeHonour)))));
}

function makeHonour(item) {
  // The arrow keeps the last word company, so it never stands alone on a line.
  const [, start, last] = item.title.match(/^(.*?)(\S+)$/);
  const title = item.url
    ? el('a', { href: item.url, target: '_blank', rel: 'noopener' }, start, el('span', {}, last, icon('arrow', 12)))
    : item.title;
  return el('li', { class: 'honour' },
    el('h3', { class: 'honour__title' }, title),
    el('p', { class: 'honour__org', text: item.org }),
    item.text && el('p', { class: 'honour__text', text: item.text }));
}
