import { el, onSwipe, pad } from './util.js';

export function initArchive(content) {
  const root = document.querySelector('#archive');
  const grid = root.querySelector('[data-shots]');
  const limit = Number(grid.dataset.limit) || undefined;
  const photos = (content?.photos ?? []).slice(0, limit);
  if (!photos.length) { root.remove(); return; }

  const viewer = makeViewer(root, photos);
  // The home page crops to tall frames. archive.html shows each photograph whole, with its caption.
  grid.classList.toggle('shots--whole', !limit);
  grid.append(...photos.map((photo, i) => el('button', {
    class: 'shot', type: 'button', 'aria-label': `Open photograph ${i + 1}: ${photo.caption}`, onclick: () => viewer.open(i),
    vars: { '--ratio': String(photo.w / photo.h) },
  },
  el('span', { class: 'shot__frame' },
    el('img', { src: photo.src, alt: photo.alt, width: photo.w, height: photo.h, loading: 'lazy', decoding: 'async', vars: { '--focus': photo.focus } }),
    el('span', { class: 'shot__corner' })),
  !limit && el('span', { class: 'shot__cap', text: photo.caption }))));
}

// Opening a photograph shows it whole and large.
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
