// Starts each part of the page. Content comes from content/*.json.
import { initHeader } from './components/header.js';
import { initHero } from './components/hero.js';
import { initResearch } from './components/research.js';
import { initMedia } from './components/media.js';
import { initEngagements } from './components/engagements.js';
import { initArchive } from './components/archive.js';
import { initBlog } from './components/blog.js';
import { initContact } from './components/contact.js';
import { initReveal } from './components/reveal.js';
import { loadContent } from './components/util.js';

initHeader();
initReveal();

// Each part loads its own file, so one broken file cannot stop the others.
const parts = [
  ['hero', initHero],
  ['research', initResearch],
  ['media', initMedia],
  ['engagements', initEngagements],
  ['archive', initArchive],
  ['blog', initBlog],
  ['contact', initContact],
];
Promise.all(parts.map(async ([name, start]) => {
  try {
    start(await loadContent(name));
  } catch (error) {
    console.error(`Could not load content/${name}.json`, error);
    start(null);
  }
})).then(() => {
  initReveal();
  // The lists change the page height, so go back to the section in the address.
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (target && scrollY < 10) target.scrollIntoView({ behavior: 'instant' });
});
