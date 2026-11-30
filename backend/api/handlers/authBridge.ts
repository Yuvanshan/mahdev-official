import { randomBytes, createHash } from 'node:crypto';
import { getAuth } from 'firebase-admin/auth';
import type { IncomingMessage, ServerResponse } from 'node:http';
import { verifyFirebaseIdToken, FirebaseTokenError } from '../../auth/firebaseIdToken.js';
import { getFirebaseAdminApp } from '../../services/media/adminMediaUpload.js';
import { consumeAuthBridgeTicket, getTursoDocument, pruneAuthBridgeTickets, writeTursoDocument } from '../../db/tursoDatabase.js';
import { consumeRateLimit, getClientIp, RateLimitError } from '../../security/rateLimit.js';

type SiteId = 'mahdev' | 'sws' | 'u1' | 'it' | 'travels' | 'mart';
interface BridgeRequest extends IncomingMessage {
  method?: string;
  body?: unknown;
}

const SITE_ENV: Record<SiteId, string> = {
  mahdev: 'VITE_SITE_URL',
  sws: 'VITE_SWS_SITE_URL',
  u1: 'VITE_U1_SITE_URL',
  it: 'VITE_IT_SITE_URL',
  travels: 'VITE_TRAVELS_SITE_URL',
  mart: 'VITE_MART_SITE_URL',
};
const SITE_DEFAULTS: Record<SiteId, string> = {
  mahdev: 'https://mahdev-official.vercel.app',
  sws: 'https://sws-events.vercel.app',
  u1: 'https://u1-studio.vercel.app',
  it: 'https://mahdev-it.vercel.app',
  travels: 'https://mahdev-travels.vercel.app',
  mart: 'https://mahdev-mart.vercel.app',
};
const TICKET_LIFETIME_MS = 2 * 60_000;
const AUTH_BRIDGE_PATH = '/auth/bridge';

function originFor(site: SiteId): string {
  const raw = process.env[SITE_ENV[site]] || SITE_DEFAULTS[site];
  const parsed = new URL(raw);
  if (!['https:', ...(process.env.NODE_ENV === 'production' ? [] : ['http:'])].includes(parsed.protocol)
    || parsed.username || parsed.password || parsed.pathname !== '/' || parsed.search || parsed.hash) {
    throw new Error(`Invalid configured origin for ${site}.`);
  }
  return parsed.origin;
}

function siteId(value: unknown): SiteId | null {
  return typeof value === 'string' && ['mahdev', 'sws', 'u1', 'it', 'travels', 'mart'].includes(value)
    ? value as SiteId
    : null;
}

function safeReturnPath(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.includes('\\')) return '/';
  try {
    const parsed = new URL(value, 'https://bridge.invalid');
    if (parsed.origin !== 'https://bridge.invalid' || parsed.pathname === AUTH_BRIDGE_PATH) return '/';
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return '/';
  }
}

function json(res: ServerResponse, status: number, value: Record<string, unknown>): void {
  res.statusCode = status;
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(value));
}

function requestOrigin(req: BridgeRequest): string | null {
  const raw = req.headers.origin;
  if (typeof raw !== 'string') return null;
  try {
    const parsed = new URL(raw);
    return parsed.origin === raw ? parsed.origin : null;
  } catch {
    return null;
  }
}

async function startBridge(req: BridgeRequest, res: ServerResponse, body: Record<string, unknown>): Promise<void> {
  const sourceOrigin = requestOrigin(req);
  const sourceSite = (['mahdev', 'sws', 'u1', 'it', 'travels', 'mart'] as const)
    .find((id) => originFor(id) === sourceOrigin);
  const destinationSite = siteId(body.targetSite);
  if (!sourceSite || !destinationSite || sourceSite === destinationSite) {
    json(res, 400, { success: false, error: 'Choose a valid Mahdev destination.' });
    return;
  }

  const identity = await verifyFirebaseIdToken(req.headers.authorization);
  await consumeRateLimit(`auth-bridge:start:${identity.uid}`, 20, 10 * 60_000);
  await consumeRateLimit(`auth-bridge:start:ip:${getClientIp(req)}`, 60, 10 * 60_000);

  const ticket = randomBytes(32).toString('base64url');
  const ticketId = createHash('sha256').update(ticket).digest('hex');
  const targetOrigin = originFor(destinationSite);
  const expiresAt = new Date(Date.now() + TICKET_LIFETIME_MS).toISOString();
  await pruneAuthBridgeTickets(new Date().toISOString());
  await writeTursoDocument({
    type: 'set', collection: 'authBridgeTickets', parentPath: '', id: ticketId,
    data: { uid: identity.uid, sourceOrigin, targetOrigin, expiresAt, used: false },
  });

  const returnPath = safeReturnPath(body.returnPath);
  const destination = new URL(AUTH_BRIDGE_PATH, targetOrigin);
  destination.searchParams.set('ticket', ticket);
  destination.searchParams.set('returnTo', returnPath);
  json(res, 200, { success: true, redirectUrl: destination.toString() });
}

async function redeemBridge(req: BridgeRequest, res: ServerResponse, body: Record<string, unknown>): Promise<void> {
  const targetOrigin = requestOrigin(req);
  const targetSite = (['mahdev', 'sws', 'u1', 'it', 'travels', 'mart'] as const)
    .find((id) => originFor(id) === targetOrigin);
  const ticket = typeof body.ticket === 'string' ? body.ticket : '';
  if (!targetSite || !/^[A-Za-z0-9_-]{40,60}$/.test(ticket)) {
    json(res, 400, { success: false, error: 'This sign-in link is invalid or expired. Please sign in again.' });
    return;
  }
  await consumeRateLimit(`auth-bridge:redeem:ip:${getClientIp(req)}`, 30, 10 * 60_000);
  const ticketId = createHash('sha256').update(ticket).digest('hex');
  const record = await consumeAuthBridgeTicket(ticketId, new Date().toISOString(), targetOrigin);
  const uid = record?.data.uid;
  if (typeof uid !== 'string' || !uid || uid.length > 128) {
    json(res, 400, { success: false, error: 'This sign-in link is invalid or expired. Please sign in again.' });
    return;
  }
  const adminApp = getFirebaseAdminApp();
  const configuredProject = process.env.FIREBASE_PROJECT_ID || process.env.VITE_FIREBASE_PROJECT_ID;
  if (configuredProject && adminApp.options.projectId && adminApp.options.projectId !== configuredProject) {
    throw new Error('Firebase Admin and browser projects do not match.');
  }
  const customToken = await getAuth(adminApp).createCustomToken(uid);
  const profile = await getTursoDocument('users', '', uid);
  const label = typeof profile?.data.name === 'string' && profile.data.name.trim()
    ? profile.data.name.trim()
    : typeof profile?.data.email === 'string' && profile.data.email.trim()
      ? profile.data.email.trim()
      : `Mahdev account · ${uid.slice(-6)}`;
  json(res, 200, { success: true, customToken, uid, accountLabel: label });
}

export default async function authBridgeHandler(req: BridgeRequest, res: ServerResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Referrer-Policy', 'no-referrer');
  if (req.method !== 'POST') {
    json(res, 405, { success: false, error: 'Only POST requests are supported.' });
    return;
  }
  const body = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
    ? req.body as Record<string, unknown>
    : {};
  try {
    if (body.action === 'start') await startBridge(req, res, body);
    else if (body.action === 'redeem') await redeemBridge(req, res, body);
    else json(res, 400, { success: false, error: 'Choose a valid sign-in handoff action.' });
  } catch (error) {
    if (error instanceof FirebaseTokenError) {
      json(res, error.statusCode, { success: false, error: error.message });
      return;
    }
    if (error instanceof RateLimitError) {
      res.setHeader('Retry-After', '600');
      json(res, 429, { success: false, error: error.message });
      return;
    }
    console.error('[Auth Bridge] Request failed:', error);
    json(res, 503, { success: false, error: 'Mahdev sign-in handoff is temporarily unavailable.' });
  }
}
