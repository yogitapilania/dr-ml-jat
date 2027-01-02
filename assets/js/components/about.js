import { el } from './util.js';

// The lists of about.html: areas of work, posts and education.
export function initAbout(content) {
  if (!content) {
    document.querySelectorAll('#areas, #career, #education').forEach((section) => section.remove());
    return;
  }
  document.querySelector('[data-areas]').append(...content.areas.map((area) => el('li', { class: 'rv', text: area })));

  document.querySelector('[data-career]').append(...content.career.map((group) =>
    el('li', { class: 'split rv' },
      el('div', {},
        el('p', { class: 'split__title', text: group.years }),
        el('p', { class: 'split__org', text: group.org })),
      el('ul', { class: 'posts-held' }, ...group.posts.map((post) =>
        el('li', {},
          el('h3', { class: 'split__name', text: post.role }),
          el('p', { class: 'split__when', text: post.when }),
          el('p', { class: 'split__text', text: post.text })))))));

  document.querySelector('[data-education]').append(...content.education.map((item) =>
    el('li', { class: 'honours__year rv' },
      el('p', { class: 'honours__date', text: item.year }),
      el('div', { class: 'honour' },
        el('h3', { class: 'honour__title', text: item.degree }),
        el('p', { class: 'honour__org', text: item.org }),
        item.text && el('p', { class: 'honour__text', text: item.text })))));
}
