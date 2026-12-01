import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AdminSessionAuthError,
  authenticateAdminCredentials,
  hashAdminPassword,
} from './adminCredentialAuth.js';

test('issues division-scoped claims only from server-configured credentials', (t) => {
  const previous = {
    email: process.env.ADMIN_LOGIN_EMAIL,
    hash: process.env.ADMIN_LOGIN_PASSWORD_HASH,
    accounts: process.env.ADMIN_LOGIN_ACCOUNTS_JSON,
    secret: process.env.ADMIN_SESSION_SECRET,
  };
  t.after(() => {
    if (previous.email === undefined) delete process.env.ADMIN_LOGIN_EMAIL;
    else process.env.ADMIN_LOGIN_EMAIL = previous.email;
    if (previous.hash === undefined) delete process.env.ADMIN_LOGIN_PASSWORD_HASH;
    else process.env.ADMIN_LOGIN_PASSWORD_HASH = previous.hash;
    if (previous.accounts === undefined) delete process.env.ADMIN_LOGIN_ACCOUNTS_JSON;
    else process.env.ADMIN_LOGIN_ACCOUNTS_JSON = previous.accounts;
    if (previous.secret === undefined) delete process.env.ADMIN_SESSION_SECRET;
    else process.env.ADMIN_SESSION_SECRET = previous.secret;
  });

  const password = 'secure-admin-password';
  process.env.ADMIN_LOGIN_EMAIL = 'root@example.com';
  process.env.ADMIN_LOGIN_PASSWORD_HASH = hashAdminPassword('root-admin-password');
  process.env.ADMIN_SESSION_SECRET = 'test-session-secret-that-is-long-enough';
  process.env.ADMIN_LOGIN_ACCOUNTS_JSON = JSON.stringify([{
    email: 'sws@example.com',
    name: 'SWS Admin',
    role: 'division_manager',
    passwordHash: hashAdminPassword(password),
    divisionAccess: ['sws'],
  }]);

  const session = authenticateAdminCredentials('sws@example.com', password, 'sws-test-client');
  assert.equal(session.user.role, 'division_manager');
  assert.deepEqual(session.user.divisionAccess, ['sws']);

  const token = session.cookie.split(';', 1)[0].split('=')[1];
  const payload = JSON.parse(Buffer.from(token.split('.')[0], 'base64url').toString('utf8')) as {
    role: string;
    divisionAccess: string[];
  };
  assert.equal(payload.role, 'division_manager');
  assert.deepEqual(payload.divisionAccess, ['sws']);
});

test('rejects server account configuration with a global scope on a scoped role', (t) => {
  const previous = {
    email: process.env.ADMIN_LOGIN_EMAIL,
    hash: process.env.ADMIN_LOGIN_PASSWORD_HASH,
    accounts: process.env.ADMIN_LOGIN_ACCOUNTS_JSON,
    secret: process.env.ADMIN_SESSION_SECRET,
  };
  t.after(() => {
    if (previous.email === undefined) delete process.env.ADMIN_LOGIN_EMAIL;
    else process.env.ADMIN_LOGIN_EMAIL = previous.email;
    if (previous.hash === undefined) delete process.env.ADMIN_LOGIN_PASSWORD_HASH;
    else process.env.ADMIN_LOGIN_PASSWORD_HASH = previous.hash;
    if (previous.accounts === undefined) delete process.env.ADMIN_LOGIN_ACCOUNTS_JSON;
    else process.env.ADMIN_LOGIN_ACCOUNTS_JSON = previous.accounts;
    if (previous.secret === undefined) delete process.env.ADMIN_SESSION_SECRET;
    else process.env.ADMIN_SESSION_SECRET = previous.secret;
  });

  process.env.ADMIN_LOGIN_EMAIL = 'root@example.com';
  process.env.ADMIN_LOGIN_PASSWORD_HASH = hashAdminPassword('root-admin-password');
  process.env.ADMIN_SESSION_SECRET = 'test-session-secret-that-is-long-enough';
  process.env.ADMIN_LOGIN_ACCOUNTS_JSON = JSON.stringify([{
    email: 'editor@example.com',
    role: 'editor',
    passwordHash: hashAdminPassword('editor-password'),
    divisionAccess: ['all'],
  }]);

  assert.throws(
    () => authenticateAdminCredentials('editor@example.com', 'editor-password', 'invalid-scope-client'),
    (error: unknown) => error instanceof AdminSessionAuthError && error.statusCode === 503
  );
});
