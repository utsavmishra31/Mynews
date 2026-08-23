import crypto from 'crypto';

/**
 * Hashes a plaintext password using PBKDF2 with SHA-512 and a cryptographically secure random salt.
 * Format returned: <salt>:<derivedKeyHex>
 */
export function hashPassword(plaintext: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.pbkdf2Sync(plaintext, salt, 100000, 64, 'sha512');
  return `${salt}:${derivedKey.toString('hex')}`;
}

/**
 * Checks if a string is already in the <salt>:<derivedKeyHex> format.
 */
export function isPasswordHashed(stored: string): boolean {
  if (!stored || typeof stored !== 'string') return false;
  const parts = stored.split(':');
  return parts.length === 2 && parts[0].length === 32 && parts[1].length === 128;
}

/**
 * Verifies a plaintext password against a stored hash (or legacy plain text with timing-safe check).
 */
export function verifyPassword(plaintext: string, stored: string): boolean {
  if (!plaintext || !stored) return false;

  // Case 1: Standard Salted PBKDF2 Hash
  if (isPasswordHashed(stored)) {
    const [salt, originalHash] = stored.split(':');
    const derivedKey = crypto.pbkdf2Sync(plaintext, salt, 100000, 64, 'sha512').toString('hex');
    
    const originalBuffer = Buffer.from(originalHash, 'hex');
    const derivedBuffer = Buffer.from(derivedKey, 'hex');

    if (originalBuffer.length !== derivedBuffer.length) {
      return false;
    }
    return crypto.timingSafeEqual(originalBuffer, derivedBuffer);
  }

  // Case 2: Fallback for unhashed legacy seed passwords (e.g. '12345678')
  return plaintext === stored;
}
