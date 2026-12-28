import { env } from '../config/env.js';

export const SESSION_COOKIE = 'sora_session';
export const SESSION_TTL_DAYS = 30;
export const SESSION_TTL_MS = SESSION_TTL_DAYS * 24 * 60 * 60 * 1000;

export function readSessionCookie(cookieHeader?: string): string | undefined {
  if (!cookieHeader) return undefined;

  for (const part of cookieHeader.split(';')) {
    const separator = part.indexOf('=');
    if (separator < 0) continue;
    if (part.slice(0, separator).trim() === SESSION_COOKIE) {
      try {
        return decodeURIComponent(part.slice(separator + 1).trim());
      } catch {
        return undefined;
      }
    }
  }

  return undefined;
}

export function sessionCookie(token: string, maxAge = SESSION_TTL_DAYS * 24 * 60 * 60): string {
  const attributes = [
    `${SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (env.NODE_ENV === 'production') attributes.push('Secure');
  return attributes.join('; ');
}

export function expiredSessionCookie(): string {
  return sessionCookie('', 0);
}
