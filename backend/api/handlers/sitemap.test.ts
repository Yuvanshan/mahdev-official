import assert from 'node:assert/strict';
import test from 'node:test';
import { scopeSitemapXmlToOrigin } from './sitemap.js';

test('SWS sitemap contains SWS pages and excludes shared corporate routes', () => {
  const origin = 'https://sws-events.vercel.app';
  const paths = [
    '/',
    '/sws',
    '/sws/wedding-decoration-trincomalee',
    '/services',
    '/services/wedding-decoration',
    '/services/category/type-products',
    '/gallery?category=cradle-ceremony',
    '/gallery/cradle-ceremony-project',
    '/projects/sws-project',
    '/about',
    '/faq',
    '/book',
    '/catalog',
    '/clients',
    '/portfolio',
    '/u1',
    '/it',
  ];
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset>',
    ...paths.map((path) => `  <url><loc>${origin}${path}</loc></url>`),
    '</urlset>',
  ].join('\n');

  const scoped = scopeSitemapXmlToOrigin(xml, origin);

  assert.match(scoped, new RegExp(`<loc>${origin}</loc>`));
  assert.match(scoped, new RegExp(`<loc>${origin}/wedding-decoration-trincomalee</loc>`));
  assert.match(scoped, new RegExp(`<loc>${origin}/gallery\\?category=cradle-ceremony</loc>`));
  assert.match(scoped, new RegExp(`<loc>${origin}/services/wedding-decoration</loc>`));
  assert.match(scoped, new RegExp(`<loc>${origin}/projects/sws-project</loc>`));
  for (const unrelatedPath of [
    '/services/category/type-products',
    '/book',
    '/catalog',
    '/clients',
    '/portfolio',
    '/u1',
    '/it',
  ]) {
    assert.doesNotMatch(scoped, new RegExp(`<loc>${origin}${unrelatedPath.replaceAll('/', '\\/')}</loc>`));
  }
});
