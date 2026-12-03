import assert from 'node:assert/strict';
import test from 'node:test';
import { serviceSeo } from './itemSeo.js';

test('SWS service titles use SWS branding without the corporate suffix', () => {
  const seo = serviceSeo({ title: 'Cradle Ceremony Decoration', divisionId: 'sws' }, 'service-id');
  assert.equal(seo.title, 'Cradle Ceremony Decoration | SWS Event Management');
});

test('non-SWS service titles keep their division and parent brand', () => {
  const seo = serviceSeo({ title: 'Studio Portraits', divisionId: 'u1' }, 'service-id');
  assert.equal(seo.title, 'Studio Portraits | U1 Studio | Mahdev');
});
