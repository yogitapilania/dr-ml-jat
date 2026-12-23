// Fixed header: the menu on small screens. The current page is marked in the HTML.
export function initHeader() {
  const nav = document.querySelector('[data-nav]');
  const burger = document.querySelector('[data-burger]');

  const toggle = (open) => {
    burger.setAttribute('aria-expanded', open);
    nav.classList.toggle('is-open', open);
  };
  burger.addEventListener('click', () => toggle(burger.getAttribute('aria-expanded') !== 'true'));
  document.querySelector('[data-header]').addEventListener('click', (e) => {
    const link = e.target.closest('a');
    if (!link) return;
    toggle(false);
    // The tab of the open page goes back to its top instead of loading it again.
    if (link.href === location.origin + location.pathname && !(e.ctrlKey || e.metaKey || e.shiftKey)) {
      e.preventDefault();
      scrollTo({ top: 0 });
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { toggle(false); burger.focus(); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('[data-header]')) toggle(false); });
}
