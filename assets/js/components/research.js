import { el, icon } from './util.js';

export function initResearch(content) {
  const contributions = document.querySelector('[data-contributions]');
  const publications = document.querySelector('[data-publications]');
  if (!content) { publications.parentElement.remove(); return; }

  contributions.append(...content.contributions.map((item, i) =>
    el('div', { class: `contrib__item rv${i ? ` d${i}` : ''}` },
      el('p', { class: 'contrib__fig', text: item.figure }),
      el('p', { class: 'contrib__unit', text: item.unit }),
      el('h3', { class: 'contrib__name', text: item.title }),
      el('p', { class: 'contrib__text', text: item.text }))));

  publications.append(...content.publications.map((item) =>
    el('li', {},
      el('a', { href: item.url, target: '_blank', rel: 'noopener' },
        el('span', { class: 'pubs__year', text: item.year }),
        el('span', { class: 'pubs__name', text: item.title }),
        el('span', { class: 'pubs__venue', text: `${item.kind}. ${item.venue}` }),
        icon('arrow')))));
}
