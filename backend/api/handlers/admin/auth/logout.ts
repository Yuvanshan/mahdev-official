import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  clearAdminSessionCookie,
  requireAuthenticatedAdminSession,
  revokeAdminSessionForUser,
} from '../../../../auth/adminCredentialAuth.js';

/**
 * Signs the current administrator out and revokes their earlier sessions.
 */
export default async function handler(req: IncomingMessage & { method?: string }, res: ServerResponse): Promise<void> {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json');
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.end(JSON.stringify({ success: false, error: 'Only POST requests are supported.' }));
    return;
  }
  try {
    const session = await requireAuthenticatedAdminSession(req.headers.cookie);
    await revokeAdminSessionForUser(session.user.email);
  } catch (error) {
    console.warn('[Admin Auth] Sign-out without a valid session:', error instanceof Error ? error.message : error);
  }
  res.setHeader('Set-Cookie', clearAdminSessionCookie());
  res.statusCode = 200;
  res.end(JSON.stringify({ success: true }));
}
