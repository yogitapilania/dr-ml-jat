import { el, icon, monthYear } from './util.js';

const out = { target: '_blank', rel: 'noopener' };

export function initBlog(content) {
  const root = document.querySelector('#blog');
  const list = root.querySelector('[data-articles]');
  const press = root.querySelector('[data-press]');
  if (!content) { press?.parentElement.remove(); return; }

  list.append(...content.articles.slice(0, Number(list.dataset.limit) || undefined).map((item) =>
    el('li', { class: 'rv' },
      el('a', { href: item.url, ...out },
        el('span', { class: 'posts__date', text: monthYear(item.date) }),
        el('span', { class: 'posts__body' },
          el('b', { text: item.title }),
          el('span', { text: item.text })),
        el('span', { class: 'posts__source', text: item.lang ? `${item.source} (${item.lang})` : item.source }),
        icon('arrow')))));

  press?.append(...content.press.map((item) => el('li', {},
    el('a', { href: item.url, ...out },
      el('b', { text: item.title }),
      el('span', { text: `${item.source}, ${monthYear(item.date)}` })))));
}
