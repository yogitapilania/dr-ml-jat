import { el, icon, monthYear } from './util.js';

const out = { target: '_blank', rel: 'noopener' };

export function initBlog(content) {
  const root = document.querySelector('#blog');
  if (!content) { root.querySelector('.blog__more').remove(); return; }

  root.querySelector('[data-articles]').append(...content.articles.map((item) =>
    el('li', { class: 'rv' },
      el('a', { href: item.url, ...out },
        el('span', { class: 'posts__date', text: monthYear(item.date) }),
        el('span', { class: 'posts__body' },
          el('b', { text: item.title }),
          el('span', { text: item.text })),
        el('span', { class: 'posts__source', text: item.lang ? `${item.source} (${item.lang})` : item.source }),
        icon('arrow')))));

  const brief = (item, date) => el('li', {},
    el('a', { href: item.url, ...out },
      el('b', { text: item.title }),
      el('span', { text: `${item.source}, ${date}` })));
  root.querySelector('[data-press]').append(...content.press.map((item) => brief(item, monthYear(item.date))));
  root.querySelector('[data-papers]').append(...content.papers.map((item) => brief(item, item.year)));
}
