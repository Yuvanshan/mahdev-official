import assert from 'node:assert/strict';
import test from 'node:test';
import type { AdminUser } from '../../shared/types/admin.js';
import { handleTursoAction } from './tursoRoutes.js';
import { initializeTursoDatabase, writeTursoDocument } from '../db/tursoDatabase.js';

test('division-scoped database access filters reads and rejects cross-division writes', async (t) => {
  const env = {
    nodeEnv: process.env.NODE_ENV,
    databaseUrl: process.env.TURSO_DATABASE_URL,
    databaseToken: process.env.TURSO_AUTH_TOKEN,
    databaseName: process.env.TURSO_DATABASE_NAME,
    geminiKey: process.env.GEMINI_API_KEY,
  };
  t.after(() => {
    if (env.nodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = env.nodeEnv;
    if (env.databaseUrl === undefined) delete process.env.TURSO_DATABASE_URL;
    else process.env.TURSO_DATABASE_URL = env.databaseUrl;
    if (env.databaseToken === undefined) delete process.env.TURSO_AUTH_TOKEN;
    else process.env.TURSO_AUTH_TOKEN = env.databaseToken;
    if (env.databaseName === undefined) delete process.env.TURSO_DATABASE_NAME;
    else process.env.TURSO_DATABASE_NAME = env.databaseName;
    if (env.geminiKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = env.geminiKey;
  });

  process.env.NODE_ENV = 'test';
  process.env.TURSO_DATABASE_URL = 'file::memory:';
  process.env.TURSO_AUTH_TOKEN = 'local-test-token';
  process.env.TURSO_DATABASE_NAME = 'division-scope-test';
  delete process.env.GEMINI_API_KEY;

  await initializeTursoDatabase();
  await Promise.all([
    writeTursoDocument({
      type: 'set',
      collection: 'portfolio',
      parentPath: '',
      id: 'sws-project',
      data: { divisionId: 'sws', title: 'SWS Project' },
    }),
    writeTursoDocument({
      type: 'set',
      collection: 'portfolio',
      parentPath: '',
      id: 'u1-project',
      data: { divisionId: 'u1', title: 'U1 Project' },
    }),
  ]);

  const adminUser: AdminUser = {
    id: 'sws@example.com',
    name: 'SWS Editor',
    email: 'sws@example.com',
    role: 'editor',
    divisionAccess: ['sws'],
    createdAt: new Date(0).toISOString(),
  };
  const access = { role: 'admin' as const, adminUser };

  const ownRecord = await handleTursoAction({
    action: 'get',
    collection: 'portfolio',
    id: 'sws-project',
  }, access);
  assert.equal(ownRecord.status, 200);

  const otherRecord = await handleTursoAction({
    action: 'get',
    collection: 'portfolio',
    id: 'u1-project',
  }, access);
  assert.equal(otherRecord.status, 403);

  const list = await handleTursoAction({
    action: 'list',
    collection: 'portfolio',
  }, access);
  assert.deepEqual(
    (list.body.documents as Array<{ id: string }>).map((document) => document.id),
    ['sws-project']
  );

  const crossDivisionWrite = await handleTursoAction({
    action: 'write',
    write: {
      type: 'set',
      collection: 'portfolio',
      id: 'new-u1-project',
      data: { divisionId: 'u1', title: 'New U1 Project' },
    },
  }, access);
  assert.equal(crossDivisionWrite.status, 403);

  const globalCollectionRead = await handleTursoAction({
    action: 'list',
    collection: 'admins',
  }, access);
  assert.equal(globalCollectionRead.status, 403);

  const publicSwsList = await handleTursoAction({
    action: 'list',
    collection: 'portfolio',
  }, { role: 'public', publicDivision: 'sws' });
  assert.deepEqual(
    (publicSwsList.body.documents as Array<{ id: string }>).map((document) => document.id),
    ['sws-project']
  );

  const publicU1Get = await handleTursoAction({
    action: 'get',
    collection: 'portfolio',
    id: 'u1-project',
  }, { role: 'public', publicDivision: 'sws' });
  assert.equal(publicU1Get.body.document, null);
});
