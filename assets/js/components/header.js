// Fixed header: phone menu, and the current section shown in gold.
export function initHeader() {
  const nav = document.querySelector('[data-nav]');
  const burger = document.querySelector('[data-burger]');
  const links = [...nav.querySelectorAll('a')];

  const toggle = (open) => {
    burger.setAttribute('aria-expanded', open);
    nav.classList.toggle('is-open', open);
  };
  burger.addEventListener('click', () => toggle(burger.getAttribute('aria-expanded') !== 'true'));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { toggle(false); burger.focus(); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-header]')) toggle(false); });

  const sections = [...document.querySelectorAll('[data-spy]')];
  let waiting = false;
  const update = () => {
    waiting = false;
    const line = innerHeight * 0.4;
    let current = '';
    for (const section of sections) if (section.getBoundingClientRect().top <= line) current = section.id;
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = 'contact';
    for (const link of links) {
      const active = link.hash === `#${current}`;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'true'); else link.removeAttribute('aria-current');
    }
  };
  const request = () => { if (!waiting) { waiting = true; requestAnimationFrame(update); } };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request, { passive: true });
  update();
}
