import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from 'node:crypto';
import type { AdminRole, AdminUser } from '../../shared/types/admin.js';
import { getTursoDocument, initializeTursoDatabase, writeTursoDocument } from '../db/tursoDatabase.js';

const SESSION_COOKIE = 'mahdev_admin_session';
const SESSION_LIFETIME_SECONDS = 8 * 60 * 60;
const PASSWORD_HASH_BYTES = 64;
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 10;
const loginAttempts = new Map<string, { count: number; resetAt: number }>();
const VALID_ADMIN_ROLES: readonly AdminRole[] = [
  'super_admin',
  'division_manager',
  'editor',
];
const VALID_DIVISIONS = ['sws', 'u1', 'it', 'travels', 'mart'] as const;

interface AdminCredentialAccount {
  email: string;
  name: string;
  role: AdminRole;
  department: string;
  passwordHash: string;
  divisionAccess: string[];
  isActive: boolean;
}

export class AdminSessionAuthError extends Error {
  constructor(message: string, readonly statusCode: number) {
    super(message);
    this.name = 'AdminSessionAuthError';
  }
}

function getSessionSecret(): string {
  const sessionSecret = process.env.ADMIN_SESSION_SECRET || '';
  if (!sessionSecret || sessionSecret.length < 32) {
    throw new AdminSessionAuthError('Admin session is not configured.', 503);
  }
  return sessionSecret;
}

function validPasswordHash(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const [saltPart, hashPart, ...extra] = value.split('.');
  if (!saltPart || !hashPart || extra.length) return false;
  try {
    return Buffer.from(saltPart, 'base64url').length >= 16 &&
      Buffer.from(hashPart, 'base64url').length === PASSWORD_HASH_BYTES;
  } catch {
    return false;
  }
}

function resolveAdminAccounts(): AdminCredentialAccount[] {
  const accounts: AdminCredentialAccount[] = [];
  const primaryEmail = process.env.ADMIN_LOGIN_EMAIL?.trim().toLowerCase() || '';
  const primaryHash = process.env.ADMIN_LOGIN_PASSWORD_HASH || '';

  if (Boolean(primaryEmail) !== Boolean(primaryHash)) {
    throw new AdminSessionAuthError('The primary administrator credentials are not configured correctly.', 503);
  }
  if (primaryEmail) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(primaryEmail) || !validPasswordHash(primaryHash)) {
      throw new AdminSessionAuthError('The primary administrator credentials are not configured correctly.', 503);
    }
    accounts.push({
      email: primaryEmail,
      name: primaryEmail.split('@')[0],
      role: 'super_admin',
      department: 'Mahdev Administration',
      passwordHash: primaryHash,
      divisionAccess: ['all'],
      isActive: true,
    });
  }

  const configuredAccounts = process.env.ADMIN_LOGIN_ACCOUNTS_JSON?.trim();
  if (configuredAccounts) {
    let parsed: unknown;
    try {
      parsed = JSON.parse(configuredAccounts);
    } catch {
      throw new AdminSessionAuthError('ADMIN_LOGIN_ACCOUNTS_JSON must contain a valid JSON array.', 503);
    }
    if (!Array.isArray(parsed)) {
      throw new AdminSessionAuthError('ADMIN_LOGIN_ACCOUNTS_JSON must contain a valid JSON array.', 503);
    }

    for (const candidate of parsed) {
      if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
        throw new AdminSessionAuthError('An administrator account entry is invalid.', 503);
      }
      const account = candidate as Record<string, unknown>;
      const email = typeof account.email === 'string' ? account.email.trim().toLowerCase() : '';
      const role = account.role;
      const divisionAccess = account.divisionAccess;
      if (
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
        typeof role !== 'string' ||
        !VALID_ADMIN_ROLES.includes(role as AdminRole) ||
        !validPasswordHash(account.passwordHash) ||
        !Array.isArray(divisionAccess) ||
        divisionAccess.length === 0 ||
        new Set(divisionAccess).size !== divisionAccess.length ||
        divisionAccess.some((division) =>
          typeof division !== 'string' ||
          !(VALID_DIVISIONS as readonly string[]).includes(division)
        ) ||
        (role === 'super_admin' && divisionAccess.length !== VALID_DIVISIONS.length) ||
        (role !== 'super_admin' && divisionAccess.includes('all'))
      ) {
        throw new AdminSessionAuthError('An administrator account entry is invalid or has an invalid division scope.', 503);
      }
      if (accounts.some((existing) => existing.email === email)) {
        throw new AdminSessionAuthError('Administrator account emails must be unique.', 503);
      }
      accounts.push({
        email,
        name: typeof account.name === 'string' && account.name.trim()
          ? account.name.trim().slice(0, 100)
          : email.split('@')[0],
        role: role as AdminRole,
        department: typeof account.department === 'string' && account.department.trim()
          ? account.department.trim().slice(0, 100)
          : 'Mahdev Administration',
        passwordHash: account.passwordHash,
        divisionAccess: [...divisionAccess] as string[],
        isActive: account.isActive !== false,
      });
    }
  }

  if (!accounts.length || !accounts.some((account) => account.role === 'super_admin' && account.isActive)) {
    throw new AdminSessionAuthError('A bootstrap super administrator is not configured on the server.', 503);
  }
  return accounts;
}

function sign(payload: string): string {
  return createHmac('sha256', getSessionSecret()).update(payload).digest('base64url');
}

function getCookieValue(cookieHeader: string | undefined, name: string): string | null {
  if (!cookieHeader) return null;
  for (const item of cookieHeader.split(';')) {
    const separator = item.indexOf('=');
    if (separator < 0) continue;
    if (item.slice(0, separator).trim() === name) {
      return item.slice(separator + 1).trim();
    }
  }
  return null;
}

function makeAdminUser(account: AdminCredentialAccount): AdminUser {
  return {
    id: account.email,
    name: account.name,
    email: account.email,
    role: account.role,
    department: account.department,
    divisionAccess: [...account.divisionAccess],
    divisionScope: account.divisionAccess.length === 1 ? account.divisionAccess[0] : 'all',
    isActive: account.isActive,
    createdAt: new Date().toISOString(),
  };
}

function issueSession(account: AdminCredentialAccount): { user: AdminUser; expiresAt: string; cookie: string } {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAtSeconds = issuedAt + SESSION_LIFETIME_SECONDS;
  const user = makeAdminUser(account);
  const payload = Buffer.from(JSON.stringify({
    email: account.email,
    role: account.role,
    divisionAccess: account.divisionAccess,
    exp: expiresAtSeconds,
    iat: issuedAt,
    // Milliseconds, so a sign-in straight after signing out is not caught by that sign-out.
    iatMs: Date.now(),
    nonce: randomBytes(16).toString('base64url'),
  })).toString('base64url');
  const token = `${payload}.${sign(payload)}`;
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return {
    user,
    expiresAt: new Date(expiresAtSeconds * 1000).toISOString(),
    cookie: `${SESSION_COOKIE}=${token}; HttpOnly; SameSite=Strict; Path=/api; Max-Age=${SESSION_LIFETIME_SECONDS}${secure}`,
  };
}

export function clearAdminSessionCookie(): string {
  const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
  return `${SESSION_COOKIE}=; HttpOnly; SameSite=Strict; Path=/api; Max-Age=0${secure}`;
}

/**
 * Checks the cookie's signature, expiry and admin email (no database access).
 * Not exported: callers use requireAdminSession(), which also honours sign-outs.
 */
function readAdminSessionCookie(cookieHeader: string | undefined): {
  user: AdminUser;
  expiresAt: string;
  issuedAtMs: number;
  sessionNonce: string;
} {
  const token = getCookieValue(cookieHeader, SESSION_COOKIE);
  if (!token) throw new AdminSessionAuthError('An admin session is required.', 401);

  const [payload, signature, ...extra] = token.split('.');
  if (!payload || !signature || extra.length) {
    throw new AdminSessionAuthError('The admin session is invalid.', 401);
  }

  let suppliedSignature: Buffer;
  let expectedSignature: Buffer;
  try {
    suppliedSignature = Buffer.from(signature, 'base64url');
    expectedSignature = Buffer.from(sign(payload), 'base64url');
  } catch (error) {
    if (error instanceof AdminSessionAuthError) throw error;
    throw new AdminSessionAuthError('The admin session is invalid.', 401);
  }
  if (
    suppliedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(suppliedSignature, expectedSignature)
  ) {
    throw new AdminSessionAuthError('The admin session is invalid.', 401);
  }

  try {
    const session = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: unknown;
      role?: unknown;
      divisionAccess?: unknown;
      exp?: unknown;
      iat?: unknown;
      iatMs?: unknown;
      nonce?: unknown;
    };
    const email = typeof session.email === 'string' ? session.email.toLowerCase() : '';
    const expiresAt = typeof session.exp === 'number' ? session.exp : 0;
    const account = resolveAdminAccounts().find((configured) => configured.email === email);
    const tokenScope = Array.isArray(session.divisionAccess)
      ? session.divisionAccess.filter((value): value is string => typeof value === 'string')
      : [];
    if (
      !account ||
      !account.isActive ||
      session.role !== account.role ||
      tokenScope.length !== account.divisionAccess.length ||
      account.divisionAccess.some((division) => !tokenScope.includes(division)) ||
      expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      throw new AdminSessionAuthError('The admin session has expired or is no longer authorized.', 401);
    }
    return {
      user: makeAdminUser(account),
      expiresAt: new Date(expiresAt * 1000).toISOString(),
      issuedAtMs: typeof session.iatMs === 'number'
        ? session.iatMs
        : typeof session.iat === 'number' ? session.iat * 1000 : 0,
      sessionNonce: typeof session.nonce === 'string' ? session.nonce : '',
    };
  } catch (error) {
    if (error instanceof AdminSessionAuthError) throw error;
    throw new AdminSessionAuthError('The admin session is invalid.', 401);
  }
}

function authenticateAdminCredentialsWithAccounts(
  emailInput: unknown,
  passwordInput: unknown,
  clientKey: string,
  accounts: AdminCredentialAccount[]
): { user: AdminUser; expiresAt: string; cookie: string } {
  const email = typeof emailInput === 'string' ? emailInput.trim().toLowerCase() : '';
  const password = typeof passwordInput === 'string' ? passwordInput : '';

  const now = Date.now();
  for (const [key, record] of loginAttempts) {
    if (record.resetAt <= now) loginAttempts.delete(key);
  }
  const attempts = loginAttempts.get(clientKey);
  if (attempts && attempts.resetAt > now && attempts.count >= RATE_LIMIT_MAX_ATTEMPTS) {
    throw new AdminSessionAuthError('Too many login attempts. Please wait and try again.', 429);
  }
  if (!attempts || attempts.resetAt <= now) {
    loginAttempts.set(clientKey, { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS });
  }

  if (!email || email.length > 320 || !password || password.length > 1024) {
    loginAttempts.get(clientKey)!.count += 1;
    throw new AdminSessionAuthError('Invalid admin email or password.', 401);
  }

  const account = accounts.find((configured) => configured.email === email);
  let validPassword = false;
  try {
    const [saltPart, hashPart] = (account?.passwordHash || accounts[0].passwordHash).split('.');
    const salt = Buffer.from(saltPart, 'base64url');
    const expectedHash = Buffer.from(hashPart, 'base64url');
    if (!validPasswordHash(account?.passwordHash || accounts[0].passwordHash)) {
      throw new Error('Invalid configured password hash.');
    }
    const suppliedHash = scryptSync(password, salt, PASSWORD_HASH_BYTES);
    validPassword = timingSafeEqual(expectedHash, suppliedHash);
  } catch (error) {
    console.error('[Admin Auth] Password hash validation failed:', error);
    throw new AdminSessionAuthError('Admin login is not configured correctly.', 503);
  }

  if (!account || !account.isActive || !password || !validPassword) {
    const current = loginAttempts.get(clientKey)!;
    current.count += 1;
    throw new AdminSessionAuthError('Invalid admin email or password.', 401);
  }

  loginAttempts.delete(clientKey);
  return issueSession(account);
}

export function authenticateAdminCredentials(
  emailInput: unknown,
  passwordInput: unknown,
  clientKey: string
): { user: AdminUser; expiresAt: string; cookie: string } {
  getSessionSecret();
  return authenticateAdminCredentialsWithAccounts(
    emailInput,
    passwordInput,
    clientKey,
    resolveAdminAccounts()
  );
}

export function hashAdminPassword(password: string): string {
  if (password.length < 12) throw new Error('Admin passwords must be at least 12 characters long.');
  const salt = randomBytes(16);
  return `${salt.toString('base64url')}.${scryptSync(password, salt, PASSWORD_HASH_BYTES).toString('base64url')}`;
}

// ---------------------------------------------------------------------------
// Sign-out: sessions issued before the last sign-out are refused everywhere.
// ---------------------------------------------------------------------------

const SESSION_REVOCATION_ID = 'admin_sessions';
const SESSION_USER_REVOCATION_PREFIX = 'admin_session_user_';
const REVOCATION_CACHE_MS = 15_000;
let revocationCache: { revokedBeforeMs: number; readAt: number } | null = null;
const userRevocationCache = new Map<string, { revokedBeforeMs: number; readAt: number }>();
let databaseReady: Promise<void> | undefined;

// Admin checks can run before a handler has prepared the database (cold start).
function ensureDatabaseReady(): Promise<void> {
  databaseReady ??= initializeTursoDatabase().catch((error: unknown) => {
    databaseReady = undefined;
    throw error;
  });
  return databaseReady;
}

async function sessionsRevokedBeforeMs(): Promise<number> {
  if (revocationCache && Date.now() - revocationCache.readAt < REVOCATION_CACHE_MS) {
    return revocationCache.revokedBeforeMs;
  }
  try {
    await ensureDatabaseReady();
    const record = await getTursoDocument('system_metadata', '', SESSION_REVOCATION_ID);
    const revokedBeforeMs = typeof record?.data.revokedBeforeMs === 'number' ? record.data.revokedBeforeMs : 0;
    revocationCache = { revokedBeforeMs, readAt: Date.now() };
    return revokedBeforeMs;
  } catch (error) {
    // Fail closed: without the sign-out record a stolen session could not be ruled out.
    console.error('[Admin Auth] Could not read the admin sign-out record:', error);
    throw new AdminSessionAuthError('The admin session could not be checked. Please try again.', 503);
  }
}

async function userSessionRevokedBeforeMs(email: string): Promise<number> {
  const key = email.toLowerCase();
  const cached = userRevocationCache.get(key);
  if (cached && Date.now() - cached.readAt < REVOCATION_CACHE_MS) return cached.revokedBeforeMs;

  try {
    await ensureDatabaseReady();
    const id = `${SESSION_USER_REVOCATION_PREFIX}${createHash('sha256').update(key).digest('hex')}`;
    const record = await getTursoDocument('system_metadata', '', id);
    const revokedBeforeMs = typeof record?.data.revokedBeforeMs === 'number' ? record.data.revokedBeforeMs : 0;
    userRevocationCache.set(key, { revokedBeforeMs, readAt: Date.now() });
    return revokedBeforeMs;
  } catch (error) {
    console.error('[Admin Auth] Could not read the administrator sign-out record:', error);
    throw new AdminSessionAuthError('The admin session could not be checked. Please try again.', 503);
  }
}

/**
 * The signed-in admin, or an AdminSessionAuthError. Checks the cookie and that
 * the session was not ended by a later sign-out.
 */
export async function requireAuthenticatedAdminSession(cookieHeader: string | string[] | undefined): Promise<{
  user: AdminUser;
  expiresAt: string;
}> {
  const header = Array.isArray(cookieHeader) ? cookieHeader[0] : cookieHeader;
  const { user, expiresAt, issuedAtMs, sessionNonce } = readAdminSessionCookie(header);
  if (!sessionNonce || issuedAtMs < await sessionsRevokedBeforeMs() ||
      issuedAtMs < await userSessionRevokedBeforeMs(user.email)) {
    throw new AdminSessionAuthError('You have been signed out. Please sign in again.', 401);
  }
  return { user, expiresAt };
}

/** Requires global administrator authority for endpoints that are not division-scoped. */
export async function requireAdminSession(cookieHeader: string | string[] | undefined): Promise<{
  user: AdminUser;
  expiresAt: string;
}> {
  const session = await requireAuthenticatedAdminSession(cookieHeader);
  if (session.user.role !== 'super_admin') {
    throw new AdminSessionAuthError('Super administrator access is required for this action.', 403);
  }
  return session;
}

/** Ends every session for one administrator without signing out other admins. */
export async function revokeAdminSessionForUser(email: string): Promise<void> {
  await ensureDatabaseReady();
  const normalizedEmail = email.trim().toLowerCase();
  const revokedBeforeMs = Date.now();
  const id = `${SESSION_USER_REVOCATION_PREFIX}${createHash('sha256').update(normalizedEmail).digest('hex')}`;
  await writeTursoDocument({
    type: 'set',
    collection: 'system_metadata',
    parentPath: '',
    id,
    merge: true,
    data: { revokedBeforeMs, updatedAt: new Date(revokedBeforeMs).toISOString() },
  });
  userRevocationCache.set(normalizedEmail, { revokedBeforeMs, readAt: Date.now() });
}

/** Ends every admin session issued until now. */
export async function revokeAdminSessions(): Promise<void> {
  await ensureDatabaseReady();
  const revokedBeforeMs = Date.now();
  await writeTursoDocument({
    type: 'set',
    collection: 'system_metadata',
    parentPath: '',
    id: SESSION_REVOCATION_ID,
    merge: true,
    data: { revokedBeforeMs, updatedAt: new Date(revokedBeforeMs).toISOString() },
  });
  revocationCache = { revokedBeforeMs, readAt: Date.now() };
}
