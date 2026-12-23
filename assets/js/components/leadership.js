import { el, figure } from './util.js';

// The home page shows the figures and the featured outcomes, leadership.html everything.
export function initLeadership(content) {
  const outcomes = document.querySelector('[data-outcomes]');
  if (!content) {
    document.querySelectorAll('#leadership, #policy, #roles').forEach((section) => section.remove());
    return;
  }
  document.querySelector('[data-figures]').append(...content.figures.map(([value, label]) =>
    el('li', {}, figure(value, 'figures__num'), el('p', { class: 'figures__label', text: label }))));

  if (outcomes.dataset.outcomes === 'featured') {
    const featured = content.groups.flatMap((group) => group.items).filter((item) => item.featured);
    outcomes.append(el('ul', { class: 'lead__top' }, ...featured.map((item, i) => makeOutcome(item, `rv${i ? ` d${i}` : ''}`))));
  } else {
    outcomes.append(...content.groups.map((group) =>
      el('div', { class: 'split rv' },
        el('h2', { class: 'split__title', text: group.title }),
        el('ul', { class: 'split__items' }, ...group.items.map((item) => makeOutcome(item))))));
  }

  document.querySelector('[data-policy]')?.append(...content.policy.map((item) =>
    el('li', { class: 'rv' }, el('h3', { text: item.title }), el('p', { text: item.text }))));

  document.querySelector('[data-roles]')?.append(...content.roles.map((group) =>
    el('div', { class: 'split rv' },
      el('h3', { class: 'split__title', text: group.title }),
      el('ul', { class: 'split__items split__items--close' }, ...group.items.map((item) =>
        el('li', {},
          el('h4', { class: 'split__name', text: item.role }),
          el('p', { class: 'split__text', text: item.org }),
          item.when && el('p', { class: 'split__when', text: item.when })))))));
}

function makeOutcome(item, extra = '') {
  return el('li', { class: `outcome ${extra}`.trim() },
    el('h3', { class: 'split__name', text: item.title }),
    el('p', { class: 'split__text', text: item.text }),
    item.keys && el('ul', { class: 'keys' }, ...item.keys.map(([value, label]) =>
      el('li', {}, figure(value, 'keys__num'), el('p', { class: 'keys__label', text: label })))));
}
