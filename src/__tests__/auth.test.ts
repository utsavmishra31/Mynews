import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, isPasswordHashed } from '@/lib/auth/passwordHash';
import { createSignedToken, verifySignedToken } from '@/lib/auth/sessionCrypto';

describe('CMS Auth & Cryptographic Security Suite', () => {
  it('correctly hashes password with unique salt', () => {
    const rawPass = 'secretPassword123';
    const hash1 = hashPassword(rawPass);
    const hash2 = hashPassword(rawPass);

    expect(isPasswordHashed(hash1)).toBe(true);
    expect(isPasswordHashed(hash2)).toBe(true);
    // Because salts are random, hash1 and hash2 must differ
    expect(hash1).not.toBe(hash2);
  });

  it('verifies correct password against salted hash', () => {
    const rawPass = '12345678';
    const hash = hashPassword(rawPass);

    expect(verifyPassword(rawPass, hash)).toBe(true);
    expect(verifyPassword('wrongpassword', hash)).toBe(false);
  });

  it('supports legacy fallback verification seamlessly', () => {
    const legacyPass = '12345678';
    expect(verifyPassword('12345678', legacyPass)).toBe(true);
    expect(verifyPassword('wrong', legacyPass)).toBe(false);
  });

  it('creates and verifies cryptographically signed session token', () => {
    const token = createSignedToken({
      id: 'user-1',
      name: 'Utsav Mishra',
      email: 'utsav@gmail.com',
      role: 'admin',
      timestamp: Date.now(),
    });

    const verified = verifySignedToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.email).toBe('utsav@gmail.com');
    expect(verified?.role).toBe('admin');
  });

  it('rejects tampered session tokens', () => {
    const token = createSignedToken({
      id: 'user-1',
      name: 'Utsav Mishra',
      email: 'utsav@gmail.com',
      role: 'author',
      timestamp: Date.now(),
    });

    const [dataString, sig] = token.split('.');
    const payload = JSON.parse(Buffer.from(dataString, 'base64url').toString('utf-8'));
    payload.role = 'admin';
    const tamperedData = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const tamperedToken = `${tamperedData}.${sig}`;

    const verified = verifySignedToken(tamperedToken);
    expect(verified).toBeNull();
  });
});
