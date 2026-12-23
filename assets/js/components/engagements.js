import { calendarDate, el, icon, onResize, onSwipe, pad } from './util.js';

const NONE = 'No upcoming engagements are announced at present. New dates will appear here once they are confirmed.';
const MORE = 'Further engagements will be listed here once they are confirmed.';

// An entry is upcoming until its last day is over. A month without a day lasts until the month ends.
function lastDay({ date, end }) {
  const [y, m = 12, d] = (end || date).split('-').map(Number);
  return d ? new Date(y, m - 1, d, 23, 59, 59) : new Date(y, m, 0, 23, 59, 59);
}

export function initEngagements(content) {
  const now = new Date();
  const items = content?.items ?? [];
  const upcoming = items.filter((item) => lastDay(item) >= now).sort((a, b) => a.date.localeCompare(b.date));
  const past = items.filter((item) => lastDay(item) < now).sort((a, b) => b.date.localeCompare(a.date));
  build('upcoming', upcoming);
  build('past', past);
}

function build(kind, items) {
  const root = document.querySelector(`[data-engagements="${kind}"]`);
  const track = root.querySelector('[data-track]');
  const dots = root.querySelector('[data-dots]');
  const nav = root.querySelector('[data-nav-arrows]');
  if (kind === 'past' && !items.length) { root.remove(); return; }

  track.append(...items.map(makeCard));
  if (kind === 'upcoming' && items.length < 3) {
    track.classList.add('has-note');
    track.append(el('div', { class: 'eng__empty' }, el('span', { text: items.length ? MORE : NONE })));
    if (items.length < 2) return;
  }

  const cards = [...track.children];
  const arrow = (label, name, step) => el('button', { class: 'eng__arrow', type: 'button', 'aria-label': label, onclick: () => go(page + step) }, icon(name, 14));
  const prev = arrow(`Previous ${kind} engagements`, 'prev', -1);
  const next = arrow(`Next ${kind} engagements`, 'next', 1);
  let page = 0;

  const perView = () => (innerWidth <= 600 ? 1 : innerWidth <= 900 ? 2 : 3);
  const pages = () => Math.ceil(cards.length / perView());
  const go = (index) => {
    page = Math.max(0, Math.min(pages() - 1, index));
    const first = Math.min(page * perView(), cards.length - perView());
    track.style.transform = `translateX(-${cards[Math.max(0, first)].offsetLeft - cards[0].offsetLeft}px)`;
    cards.forEach((card, i) => { card.inert = i < first || i >= first + perView(); });
    prev.disabled = page === 0;
    next.disabled = page === pages() - 1;
    [...dots.children].forEach((dot, i) => (i === page ? dot.setAttribute('aria-current', 'true') : dot.removeAttribute('aria-current')));
  };
  const layout = () => {
    const several = pages() > 1;
    nav.replaceChildren(...(several ? [prev, next] : []));
    dots.replaceChildren(...(several ? Array.from({ length: pages() }, (_, i) => el('button', { type: 'button', 'aria-label': `Page ${i + 1} of ${pages()}`, onclick: () => go(i) })) : []));
    go(0);
  };
  onSwipe(track, (step) => go(page + step));
  onResize(layout);
  layout();
}

function makeCard(item, index) {
  const title = item.url
    ? el('a', { href: item.url, target: '_blank', rel: 'noopener', text: item.title })
    : item.title;
  return el('article', { class: 'eng__card' },
    el('span', { class: 'eng__num', 'aria-hidden': 'true', text: pad(index + 1) }),
    el('p', { class: 'eng__date' }, el('time', { datetime: item.date, text: calendarDate(item.date, item.end) })),
    el('h3', { class: 'eng__name' }, title),
    el('p', { class: 'eng__text', text: item.text }),
    el('p', { class: 'eng__place' }, icon('pin', 12), item.place));
}
