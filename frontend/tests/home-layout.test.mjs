import { runInNewContext } from 'node:vm';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = path => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');

test('compact homepage retains detail routes and a single scene strip', () => {
  const home = source('pages/index.astro');
  for (const path of ['/about', '/about#honors', '/research', '/achievements#gallery', '/achievements#papers', '/team', '/join']) {
    assert.ok(home.includes('href="' + path + '"'), path);
  }
  assert.match(home, /<ParallaxGalleryWall rowA=/);
  assert.doesNotMatch(home, /rowB=|PhilosophyStage|PublicationCount/);
});

test('former violet highlights stay out of research strokes and theme tokens', () => {
  for (const path of ['styles/global.css', 'styles/home-r3.css', 'components/motion/ResearchDiagram3D.tsx']) {
    assert.doesNotMatch(source(path), /#(?:654398|956cda|7440be|c9b0ef|e4e1eb|e1e0e8)/i);
  }
});

test('the signal opens the homepage and the film belongs to the lab', () => {
  const home = source('pages/index.astro');
  const section = id => home.split('id="' + id + '"')[1].split('</section>')[0];
  assert.match(section('hero'), /<SignalField/);
  assert.doesNotMatch(section('hero'), /<HeroFilmStage/);
  assert.match(source('components/motion/LabTopicsShowcase.tsx'), /<HeroFilmStage/);
  assert.match(section('lab'), /<LabTopicsShowcase/);
});

test('film and mentor have separate early sections, before research', () => {
  const home = source('pages/index.astro');
  const ids = Array.from(home.matchAll(/<section [^>]*id="([^"]+)"/g), match => match[1]);
  assert.deepEqual(ids.slice(0,4), ['hero','advisor','lab','research']);
  assert.match(home, /href="\/about#advisor"/);
});

test('selected papers lead to distinct publisher articles', () => {
  const papers = JSON.parse(source('data/group-content.json')).papers;
  assert.deepEqual(papers.map(p => p.link), ['S0378778826003816','S0020025526003178','S0952197626008973']
    .map(id => 'https://www.sciencedirect.com/science/article/pii/' + id));
});

test('rail targets follow the visible story and the mentor precedes the lab', () => {
  const home = source('pages/index.astro');
  const ids = Array.from(home.matchAll(/<section [^>]*id="([^"]+)"/g), m => m[1]);
  const targets = Array.from(home.matchAll(/\{ id: "([^"]+)", label:/g), m => m[1]);
  assert.deepEqual(targets, ids);
  assert.equal(new Set(ids).size, ids.length);
});

test('opening links travel with the copy and lab topics keep both original views', () => {
  const home = source('pages/index.astro');
  assert.match(home, /home-hero-copy[\s\S]*mast-links[\s\S]*<SignalField/);
  assert.match(source('layouts/GroupLayout.astro'), /view-transition-name:advisor-portrait/);
  const media = source('data/lab-media.ts');
  for (const variant of ['${slug}.webp', '${slug}-diagram.webp']) assert.ok(media.includes(variant));
  for (const component of ['GroupResearch.astro','DevicePlate.astro','motion/ResearchDiagram3D.tsx','motion/LabTopicsShowcase.tsx'])
    assert.doesNotMatch(source('components/' + component), /非实测|非现场|非真实|activePlate.source|inst.boundary/);
});

test('admission contains its footer without measuring a second section', () => {
  assert.match(source('pages/index.astro'), /id="admission"[^]*<Footer \/>\s*<\/section>/);
  assert.doesNotMatch(source('lib/home-wheel.ts'), /footer-space/);
});

test('topic navigation preserves the list position only on deliberate same-tab switches', async () => {
  const script = source('pages/research/[slug].astro').match(/<script is:inline>([^]*?)<\/script>/)[1];
  const cache = new Map();
  let click, y = 500;
  const page = (pathname, type = 'navigate') => {
    const nav = {
      getBoundingClientRect: () => ({ top: 700 - y }),
      addEventListener: (_, callback) => { click = callback; },
    };
    runInNewContext(script, {
      document: { querySelector: () => nav, fonts: { ready: Promise.resolve() } },
      location: { pathname }, performance: { getEntriesByType: () => [{ type }] },
      sessionStorage: {
        getItem: key => cache.get(key), setItem: (key, value) => cache.set(key, value),
        removeItem: key => cache.delete(key),
      },
      scrollY: y, scrollBy: ({top}) => { y += top; },
      window: { get scrollY() { return y; }, scrollTo: ({top}) => { y = top; } },
    });
  };
  page('/research/arm');
  const target = { closest: () => ({ pathname: '/research/drone', hasAttribute: () => false }) };
  click({ target, button: 0, ctrlKey: true });
  assert.equal(cache.size, 0);
  click({ target, button: 0 });
  y = 0;
  page('/research/drone/');
  await Promise.resolve();
  assert.equal(y, 500);
  assert.equal(cache.size, 0);
  click({ target, button: 0 });
  y = 120;
  page('/research/drone', 'back_forward');
  assert.equal(y, 120);
});

test('the signal drifts on its own and avoids the masthead', () => {
  const field = source('components/SignalField.astro');
  assert.match(field, /observer\.observe\(copy\)/);
  assert.match(field, /Math\.hypot\(delta,/);
  assert.doesNotMatch(field, /pointermove|pointerleave|pointercancel|mousemove|requestAnimationFrame/);
  assert.match(field, /@media \(prefers-reduced-motion:no-preference\)[^]*?svg\s*\{[^}]*animation:signal-drift [^}]*infinite/);
  assert.doesNotMatch(field, /skewY|\bg\s*\{[^}]*animation:/);
  assert.match(field, /toggleAttribute\("data-resting", entry.intersectionRatio < threshold\)/);
  assert.match(field, /svg\[data-resting\]\s*\{ animation-play-state:paused/);
});

test('inactive and offscreen research graphics release their animation loops', () => {
  const diagram = source('components/motion/ResearchDiagram3D.tsx');
  assert.match(diagram, /reduceMotion \|\| !active \|\| !visible/);
  assert.match(diagram, /key=\{reduced \? "static" : "animated"\}/);
});

test('the active topic uses a local marker', () => {
  const css = source('styles/pages.css');
  assert.match(css, /\.dir-nav\s*\{[^}]*align-self: start/);
  assert.match(css, /\.topic-marker\s*\{ animation: topic-mark/);
  assert.doesNotMatch(css, /view-transition-name:\s*topic-/);
});

test('lab updates leave no previous plate or viewport snapshot over scrolled content', () => {
  assert.match(source('layouts/Layout.astro'), /!Astro\.params\.slug && <style is:inline>@view-transition/);
  assert.match(source('layouts/Layout.astro'), /transition\.skipTransition\(\)/);
  assert.doesNotMatch(source('components/motion/LabTopicsShowcase.tsx'), /layoutId=/);
  const motion = source('styles/home-motion.css');
  assert.match(motion, /\.lab-media-frame\[aria-hidden=true\]\s*\{ display:none/);
  assert.match(motion, /entry 82%, exit 18%/);
});
