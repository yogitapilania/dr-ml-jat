import { el, onResize, onSwipe, pad } from './util.js';

const GAP = 14;

export function initArchive(content) {
  const root = document.querySelector('[data-archive]');
  const photos = content?.photos ?? [];
  if (!photos.length) { root.remove(); return; }
  const track = root.querySelector('[data-track]');
  const counts = root.querySelectorAll('[data-count]');
  const fill = root.querySelector('[data-fill]');
  const prev = root.querySelector('[data-prev]');
  const next = root.querySelector('[data-next]');

  const shots = photos.map((photo, i) => el('button', {
    class: 'shot', type: 'button', 'aria-label': `Open photograph ${i + 1}: ${photo.caption}`, onclick: () => viewer.open(i),
  },
  el('img', { src: photo.src, alt: photo.alt, width: photo.w, height: photo.h, loading: 'lazy', decoding: 'async', vars: { '--focus': photo.focus } }),
  el('span', { class: 'shot__corner' }),
  el('span', { class: 'shot__num', text: pad(i + 1) })));
  track.append(...shots);

  let current = 0;
  const visible = () => (innerWidth <= 767 ? 1 : 3);
  const last = () => Math.max(0, photos.length - visible());
  const go = (index) => {
    current = Math.max(0, Math.min(last(), index));
    track.style.transform = `translateX(-${current * (shots[0].getBoundingClientRect().width + GAP)}px)`;
    counts.forEach((count) => { count.textContent = `${pad(current + 1)} / ${pad(last() + 1)}`; });
    fill.style.transform = `scaleX(${last() ? current / last() : 0})`;
    prev.disabled = current === 0;
    next.disabled = current === last();
    shots.forEach((shot, i) => { shot.inert = i < current || i >= current + visible(); });
  };
  prev.addEventListener('click', () => go(current - 1));
  next.addEventListener('click', () => go(current + 1));
  onSwipe(track, (step) => go(current + step));
  onResize(() => go(current));
  go(0);

  const viewer = makeViewer(root, photos);
}

// The carousel crops photographs to a tall frame. Opening one shows it whole, with its caption.
function makeViewer(root, photos) {
  const dialog = root.querySelector('[data-viewer]');
  const image = dialog.querySelector('[data-viewer-img]');
  const caption = dialog.querySelector('[data-viewer-cap]');
  let index = 0;
  const show = (i) => {
    index = (i + photos.length) % photos.length;
    const photo = photos[index];
    image.src = photo.src;
    image.alt = photo.alt;
    image.width = photo.w;
    image.height = photo.h;
    caption.replaceChildren(photo.caption, el('small', { text: [photo.credit && `Photograph: ${photo.credit}`, `${pad(index + 1)} / ${pad(photos.length)}`].filter(Boolean).join('  ·  ') }));
  };
  dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-viewer-prev]').addEventListener('click', () => show(index - 1));
  dialog.querySelector('[data-viewer-next]').addEventListener('click', () => show(index + 1));
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  onSwipe(dialog, (step) => show(index + step));
  return { open: (i) => { show(i); dialog.showModal(); } };
}
