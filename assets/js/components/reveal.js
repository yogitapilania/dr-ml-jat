// Shows .rv and .fade elements once, as they enter the screen.
let observer;

export function initReveal() {
  const items = document.querySelectorAll('.rv:not(.in):not([data-seen]), .fade:not(.in):not([data-seen])');
  if (!('IntersectionObserver' in window)) {
    items.forEach((item) => item.classList.add('in'));
    return;
  }
  observer ??= new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in');
      observer.unobserve(entry.target);
    }
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });
  items.forEach((item) => { item.dataset.seen = ''; observer.observe(item); });
}
