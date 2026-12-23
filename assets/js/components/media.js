import { el, icon, monthYear, reducedMotion } from './util.js';

const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").toLowerCase();

export function initMedia(content) {
  const root = document.querySelector('[data-media]');
  const grid = root.querySelector('[data-grid]');
  if (!content) { root.querySelector('.media__bar')?.remove(); root.querySelector('[data-more]')?.remove(); return; }

  let covers = 0;
  const nodes = content.items.map((item) => makeCard(item, item.image ? 0 : covers++));
  // The home page shows one row. Filters, search and the whole list are on media.html.
  if (grid.dataset.limit) grid.append(...nodes.slice(0, Number(grid.dataset.limit)));
  else listMedia(root, grid, content, nodes);
}

function listMedia(root, grid, { items, categories, pageSize }, nodes) {
  const filters = root.querySelector('[data-filters]');
  const search = root.querySelector('[data-search]');
  const more = root.querySelector('[data-more]');
  const none = root.querySelector('[data-none]');
  const status = root.querySelector('[data-media-status]');

  // Only categories that have entries get a button.
  const used = categories.filter((c) => items.some((item) => item.category === c.id));
  const cards = items.map((item, i) => ({
    item,
    node: nodes[i],
    words: plain([item.title, item.text, item.source, item.tag, monthYear(item.date), used.find((c) => c.id === item.category)?.label].join(' ')),
  }));

  let category = 'all';
  let shown = pageSize;

  const buttons = [{ id: 'all', label: 'All' }, ...used].map((c) => el('button', {
    type: 'button', 'aria-pressed': String(c.id === 'all'), 'data-id': c.id, text: c.label,
    onclick: () => {
      if (category === c.id) return;
      category = c.id;
      shown = pageSize;
      buttons.forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === category));
      change();
    },
  }));
  filters.append(...buttons);

  const render = (from = 0) => {
    const words = plain(search.value).split(/\s+/).filter(Boolean);
    const found = cards.filter((card) => (category === 'all' || card.item.category === category) && words.every((w) => card.words.includes(w)));
    grid.replaceChildren(...found.slice(0, shown).map((card) => card.node));
    more.hidden = found.length <= shown;
    none.hidden = found.length > 0;
    status.textContent = found.length ? `${Math.min(shown, found.length)} of ${found.length} items shown` : 'No items found';
    return found.slice(from, shown).map((card) => card.node);
  };

  let timer;
  const change = () => {
    clearTimeout(timer);
    if (reducedMotion) { render(); return; }
    grid.classList.add('is-changing');
    timer = setTimeout(() => { render(); grid.classList.remove('is-changing'); }, 250);
  };

  let typing;
  search.addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(() => { shown = pageSize; change(); }, 150);
  });
  more.addEventListener('click', () => {
    const before = shown;
    shown += pageSize;
    const added = render(before);
    if (!reducedMotion) added.forEach((node, i) => node.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 500, delay: i * 60, fill: 'backwards', easing: 'ease' }));
    added[0]?.querySelector('a').focus({ preventScroll: true });
  });
  render();
}

function makeCard(item, coverIndex) {
  const top = item.image
    ? el('img', { src: item.image, alt: item.alt || '', loading: 'lazy', decoding: 'async', vars: { '--focus': item.focus } })
    : el('div', { class: `card__cover${coverIndex % 2 ? ' card__cover--light' : ''}`, 'aria-hidden': 'true', text: item.source });
  return el('article', { class: 'card' },
    el('div', { class: 'card__top' }, el('span', { class: 'card__tag', text: item.tag }), top),
    el('h3', { class: 'card__title', text: item.title }),
    el('p', { class: 'card__text', text: item.text }),
    el('div', { class: 'card__foot' },
      el('a', { class: 'card__link', href: item.url, target: '_blank', rel: 'noopener', 'aria-label': `${item.cta}: ${item.title}, ${item.source}` }, item.cta, icon('arrow')),
      el('span', { class: 'card__meta', text: `${item.source}, ${monthYear(item.date)}` })));
}
