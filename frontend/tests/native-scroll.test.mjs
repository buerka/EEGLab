import { test } from 'node:test';
import { wordTiming } from '../src/lib/home-wheel.ts';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const source = path => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8');

test('only the homepage includes the restored chapter rail', () => {
  const files = readdirSync(new URL('../src/', import.meta.url), { recursive: true });
  const removed = /ScrollProgressHairline|nav-chapter-badge|scroll-progress-|pagination-dots/i;
  for (const file of files.filter(name => /\.(astro|css|tsx?|jsx?)$/.test(name))) {
    const text = source(file);
    if (file.startsWith('pages') && file.replaceAll('\\','/') !== 'pages/index.astro') {
      assert.doesNotMatch(text, /ChapterRail|enableHomeWheel/);
    }
    assert.doesNotMatch(file, removed);
    assert.doesNotMatch(text, removed, file);
    assert.doesNotMatch(text, /scroll-snap-(type|align|stop)\s*:|::-webkit-scrollbar|scrollbar-width\s*:/, file);
  }
  const home = source('pages/index.astro');
  assert.match(home, /<ChapterRail/);
  assert.match(home, /href="#research"/);
  assert.match(source('components/Nav.astro'), /id="navbar"/);
  assert.doesNotMatch(home, /FullpageChapterEngine|scrollIntoView|\bscroll(To|By)\(|preventDefault\(|addEventListener\(["'](wheel|touchmove|keydown)/);
});

test('home wheel navigation is isolated and retains motion timelines', () => {
  const styles = ['group', 'global', 'home-r3', 'home-motion', 'home-stage', 'home-balance']
    .map(name => source('styles/' + name + '.css')).join('\n');
  assert.match(styles, /animation-timeline:\s*--visibility/);
  assert.match(source('pages/index.astro'), /enableHomeWheel/);
  assert.doesNotMatch(source('layouts/Layout.astro'), /enableHomeWheel/);
  assert.match(styles, /min-height:calc\(100svh - var\(--nav-h\)\)/);
  assert.doesNotMatch(styles, /scroll-snap-(type|align|stop)\s*:/);
});

test('word groups remain in motion after a chapter reaches its stop', () => {
  const outgoing = wordTiming(false, 0, 460);
  assert.ok(wordTiming(true, 0, 460).delay < outgoing.duration);
  for (const step of [460, 580]) {
    const rows = [0, 1, 2].map(row => wordTiming(true, row, step));
    assert.ok(rows[0].delay < rows[1].delay && rows[1].delay < rows[2].delay);
    assert.ok(rows[0].delay < step && rows[2].delay <= step);
    assert.ok(rows[0].delay + rows[0].duration > step + 400);
    assert.ok(rows[2].delay + rows[2].duration <= step + 800);
    assert.ok(rows[1].delay + rows[1].duration > step);
  }
});

test('homepage always starts chapter navigation regardless of query parameters', () => {
  const code = source('lib/home-wheel.ts');
  assert.match(source('pages/index.astro'), /enableHomeWheel\(\);/);
  assert.match(code, /addEventListener\("wheel"/);
  assert.doesNotMatch(code, /freeScroll|dataset\.reading/);
});
