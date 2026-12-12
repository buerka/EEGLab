import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getLabPlateVariants, LAB_PLATE_MODES } from '../src/data/lab-media.ts';

test('lab topics open with the original EEGLab homepage drawing', () => {
  for (const slug of ['diagnosis', 'arm', 'drone', 'hand', 'glove']) {
    const views = getLabPlateVariants(slug, slug);
    assert.deepEqual(views.map(v => v.mode), LAB_PLATE_MODES.map(v => v.mode));
    assert.equal(views[0].mode, 'concept');
    assert.equal(views[0].src, `/images/research/${slug}.webp`);
    assert.equal(views[1].src, `/images/research/${slug}-diagram.webp`);
  }
});
