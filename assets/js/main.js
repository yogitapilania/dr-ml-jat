// Starts whatever parts the open page has. Content comes from content/*.json.
// Raise the ?v= numbers here and in index.html together after changing a script.
import { initHeader } from './components/header.js?v=11';
import { initHero } from './components/hero.js?v=11';
import { initAbout } from './components/about.js?v=11';
import { initLeadership } from './components/leadership.js?v=11';
import { initResearch } from './components/research.js?v=11';
import { initAwards } from './components/awards.js?v=11';
import { initMedia } from './components/media.js?v=11';
import { initEngagements } from './components/engagements.js?v=11';
import { initArchive } from './components/archive.js?v=11';
import { initBlog } from './components/blog.js?v=11';
import { initContact } from './components/contact.js?v=11';
import { initTimeline } from './components/timeline.js?v=11';
import { initReveal } from './components/reveal.js?v=11';
import { loadContent } from './components/util.js';

initHeader();
initReveal();

// Remembers how far down the page was, for the browser's Back button.
const place = `place:${location.pathname}`;
addEventListener('pagehide', () => sessionStorage.setItem(place, scrollY));
const returning = performance.getEntriesByType('navigation')[0]?.type === 'back_forward';

// Each part loads its own file, so one broken file cannot stop the others.
const parts = [
  ['hero', initHero, '[data-hero]'],
  ['about', initAbout, '#career'],
  ['leadership', initLeadership, '#leadership'],
  ['research', initResearch, '#research'],
  ['awards', initAwards, '#awards'],
  ['media', initMedia, '[data-media]'],
  ['engagements', initEngagements, '[data-engagements]'],
  ['archive', initArchive, '#archive'],
  ['blog', initBlog, '#blog'],
  ['contact', initContact, '#contact'],
].filter(([, , selector]) => document.querySelector(selector));

Promise.all(parts.map(async ([name, start]) => {
  try {
    start(await loadContent(name));
  } catch (error) {
    console.error(`Could not load content/${name}.json`, error);
    start(null);
  }
})).then(() => {
  initReveal();
  initTimeline();
  // The lists change the page height, so go to the right place once they are in.
  const target = location.hash.length > 1 && document.getElementById(location.hash.slice(1));
  if (returning) scrollTo({ top: Number(sessionStorage.getItem(place)), behavior: 'instant' });
  else if (target && scrollY < 10) target.scrollIntoView({ behavior: 'instant' });
});
