import { initStack } from './stack.js';
import { el, figure, icon } from './util.js';

export function initResearch(content) {
  const contributions = document.querySelector('[data-contributions]');
  const papers = document.querySelector('[data-papers]');
  const book = document.querySelector('[data-book]');
  if (!content) { papers.parentElement.remove(); document.querySelectorAll('.feature__visual, .record').forEach((part) => part.remove()); return; }

  initStack(content.stack);

  // Three in short on the home page, all of them in detail on research.html
  const short = contributions.dataset.contributions === 'featured';
  contributions.append(...content.contributions.filter((item) => !short || item.featured).map((item, i) =>
    el('div', { class: `contrib__item rv${short && i ? ` d${i}` : ''}` },
      el('div', {},
        el('p', { class: 'contrib__fig', text: item.figure }),
        el('p', { class: 'contrib__unit', text: item.unit })),
      el('div', {},
        el('h3', { class: 'contrib__name', text: item.title }),
        el('p', { class: 'contrib__text', text: item.text }),
        !short && el('ul', { class: 'contrib__points' }, ...item.points.map((point) => el('li', { text: point })))))));

  const record = document.querySelector('[data-record]');
  record.append(...content.record.slice(0, Number(record.dataset.limit) || undefined).map(([value, label]) =>
    el('li', {}, figure(value, 'figures__num'), el('p', { class: 'figures__label', text: label }))));

  const row = (item) => el('li', {},
    el('a', { href: item.url, target: '_blank', rel: 'noopener' },
      el('span', { class: 'pubs__year', text: item.year }),
      el('span', { class: 'pubs__name', text: item.title }),
      el('span', { class: 'pubs__venue', text: item.venue }),
      icon('arrow')));
  papers.append(...content.papers.slice(0, Number(papers.dataset.limit) || undefined).map(row));
  book?.append(row(content.book));
}
