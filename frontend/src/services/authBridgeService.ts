import { signInWithCustomToken } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { CANONICAL_SITE_ORIGIN } from '../config/site';
import { DIVISION_SITE_BRANDING, getDivisionSiteForHost, type DivisionSiteId } from '../config/divisionSites';

export type MahdevSiteId = DivisionSiteId | 'mahdev';

export function getMahdevSiteId(url: URL): MahdevSiteId | null {
  const division = getDivisionSiteForHost(url.hostname);
  if (division) return division;
  return url.origin === CANONICAL_SITE_ORIGIN ? 'mahdev' : null;
}

export function getMahdevSiteUrl(siteId: MahdevSiteId): string {
  return siteId === 'mahdev' ? CANONICAL_SITE_ORIGIN : DIVISION_SITE_BRANDING[siteId].domain;
}

/** Gets a server-minted, single-use redirect URL. Credentials never enter the URL. */
export async function createAuthBridgeUrl(targetSite: MahdevSiteId, returnPath: string): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Sign in before opening another Mahdev division.');
  const idToken = await user.getIdToken();
  const response = await fetch('/api/auth/bridge', {
    method: 'POST',
    headers: { Authorization: `Bearer ${idToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'start', targetSite, returnPath }),
    cache: 'no-store',
  });
  const result = await response.json() as { success?: boolean; redirectUrl?: string; error?: string };
  if (!response.ok || !result.success || !result.redirectUrl) {
    throw new Error(result.error || 'Could not securely continue your Mahdev sign-in.');
  }
  const redirectUrl = new URL(result.redirectUrl);
  const expected = getMahdevSiteUrl(targetSite);
  if (redirectUrl.origin !== new URL(expected).origin || redirectUrl.pathname !== '/auth/bridge') {
    throw new Error('The sign-in handoff destination did not match this Mahdev site.');
  }
  return redirectUrl.toString();
}

export interface RedeemedAuthBridge {
  customToken: string;
  uid: string;
  accountLabel: string;
}

export async function redeemAuthBridgeTicket(ticket: string): Promise<RedeemedAuthBridge> {
  const response = await fetch('/api/auth/bridge', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ action: 'redeem', ticket }),
    cache: 'no-store',
  });
  const result = await response.json() as { success?: boolean; customToken?: string; uid?: string; accountLabel?: string; error?: string };
  if (!response.ok || !result.success || !result.customToken || !result.uid) {
    throw new Error(result.error || 'This sign-in link is invalid or expired. Please sign in again.');
  }
  return { customToken: result.customToken, uid: result.uid, accountLabel: result.accountLabel || 'your Mahdev account' };
}

export async function completeAuthBridgeSignIn(customToken: string): Promise<void> {
  await signInWithCustomToken(auth, customToken);
}

