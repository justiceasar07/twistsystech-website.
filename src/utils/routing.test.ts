import test from 'node:test';
import assert from 'node:assert/strict';
import { getRouteMeta, normalizeRoute } from './routing.ts';

test('normalizeRoute maps valid routes and falls back to root', () => {
  assert.equal(normalizeRoute('/'), '/');
  assert.equal(normalizeRoute('/services/'), '/services');
  assert.equal(normalizeRoute('/projects?category=Networking'), '/projects');
  assert.equal(normalizeRoute('/unknown-path'), '/');
});

test('getRouteMeta returns Twistsystech SEO metadata per route', () => {
  const servicesMeta = getRouteMeta('/services');
  assert.ok(servicesMeta.title.includes('Twistsystech'));
  assert.ok(servicesMeta.description.includes('Ghana'));

  const contactMeta = getRouteMeta('/contact');
  assert.ok(contactMeta.title.includes('Contact Twistsystech'));
});
