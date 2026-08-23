import crypto from 'crypto';

const SECRET_KEY = process.env.CMS_SESSION_SECRET || 'mynews-editorial-cms-secret-key-2026-super-secure';

export interface SessionData {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'editor' | 'author';
  timestamp: number;
}

export function createSignedToken(payload: SessionData): string {
  const dataString = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = crypto
    .createHmac('sha256', SECRET_KEY)
    .update(dataString)
    .digest('base64url');
  return `${dataString}.${signature}`;
}

export function verifySignedToken(token: string): SessionData | null {
  try {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 2) return null;

    const [dataString, signature] = parts;
    const expectedSignature = crypto
      .createHmac('sha256', SECRET_KEY)
      .update(dataString)
      .digest('base64url');

    // Timing-safe equal comparison against timing attacks
    const sigBuffer = Buffer.from(signature);
    const expBuffer = Buffer.from(expectedSignature);
    if (sigBuffer.length !== expBuffer.length || !crypto.timingSafeEqual(sigBuffer, expBuffer)) {
      return null;
    }

    const json = Buffer.from(dataString, 'base64url').toString('utf-8');
    const parsed = JSON.parse(json) as SessionData;

    // Check expiration (e.g. 7 days = 604800000 ms)
    const maxAgeMs = 7 * 24 * 60 * 60 * 1000;
    if (Date.now() - parsed.timestamp > maxAgeMs) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
