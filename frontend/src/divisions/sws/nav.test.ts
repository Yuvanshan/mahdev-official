import assert from 'node:assert/strict';
import test from 'node:test';
import { swsProjectIdFromPath } from './nav.js';

test('SWS project URLs resolve their project id', () => {
  assert.equal(swsProjectIdFromPath('/projects/gal-mv7ih6o0-nlm3'), 'gal-mv7ih6o0-nlm3');
});

test('SWS gallery item URLs resolve their project id without treating categories as items', () => {
  assert.equal(
    swsProjectIdFromPath('/gallery/10th-birthday-decoration-gal-mv7ih6o0-nlm3'),
    'gal-mv7ih6o0-nlm3',
  );
  assert.equal(swsProjectIdFromPath('/gallery/cradle-ceremony'), '');
});
