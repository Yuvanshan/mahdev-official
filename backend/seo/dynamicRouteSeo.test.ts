import assert from 'node:assert/strict';
import test from 'node:test';
import { initializeTursoDatabase, writeTursoDocument } from '../db/tursoDatabase.js';
import { resolveDynamicRouteSeo } from './dynamicRouteSeo.js';

test('SWS service pages include SWS Service and Breadcrumb structured data', async (t) => {
  const previous = {
    nodeEnv: process.env.NODE_ENV,
    databaseUrl: process.env.TURSO_DATABASE_URL,
    databaseToken: process.env.TURSO_AUTH_TOKEN,
    databaseName: process.env.TURSO_DATABASE_NAME,
  };
  t.after(() => {
    if (previous.nodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previous.nodeEnv;
    if (previous.databaseUrl === undefined) delete process.env.TURSO_DATABASE_URL;
    else process.env.TURSO_DATABASE_URL = previous.databaseUrl;
    if (previous.databaseToken === undefined) delete process.env.TURSO_AUTH_TOKEN;
    else process.env.TURSO_AUTH_TOKEN = previous.databaseToken;
    if (previous.databaseName === undefined) delete process.env.TURSO_DATABASE_NAME;
    else process.env.TURSO_DATABASE_NAME = previous.databaseName;
  });

  process.env.NODE_ENV = 'test';
  process.env.TURSO_DATABASE_URL = 'file::memory:';
  process.env.TURSO_AUTH_TOKEN = 'dynamic-route-seo-test-token';
  process.env.TURSO_DATABASE_NAME = 'dynamic-route-seo-test';
  await initializeTursoDatabase();
  await writeTursoDocument({
    type: 'set',
    collection: 'services',
    parentPath: '',
    id: 'sws-wedding-service',
    data: {
      divisionId: 'sws',
      slug: 'sws-wedding-service',
      name: 'SWS wedding styling',
      description: 'Wedding styling services from SWS.',
      isPublished: true,
    },
  });

  const route = await resolveDynamicRouteSeo(
    '/services/sws-wedding-service',
    new URLSearchParams(),
    'sws',
  );

  assert.ok(route);
  assert.match(route.title, /SWS Event Management/);
  assert.ok(route.structuredData?.some((schema) => schema['@type'] === 'Service'));
  const breadcrumb = route.structuredData?.find((schema) => schema['@type'] === 'BreadcrumbList');
  assert.ok(breadcrumb);
  assert.equal(
    (breadcrumb.itemListElement as Array<{ name: string }>)[0]?.name,
    'SWS Event Management',
  );
});
