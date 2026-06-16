import { getApiUrl } from './config';

const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

let csrfCookieRequest: Promise<void> | null = null;

export function getXsrfToken(cookieHeader?: string | null): string | null {
  const rawCookie = cookieHeader ?? (typeof document !== 'undefined' ? document.cookie : '');

  if (!rawCookie) {
    return null;
  }

  const match = rawCookie.match(/XSRF-TOKEN=([^;]+)/);
  if (!match) {
    return null;
  }

  return decodeURIComponent(match[1]);
}

/** Fetches Laravel Sanctum CSRF cookie (`GET /sanctum/csrf-cookie`). */
export async function fetchCsrfCookie(): Promise<void> {
  if (!csrfCookieRequest) {
    csrfCookieRequest = fetch(`${getApiUrl()}/sanctum/csrf-cookie`, {
      credentials: 'include',
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to fetch CSRF cookie');
        }
      })
      .finally(() => {
        csrfCookieRequest = null;
      });
  }

  await csrfCookieRequest;
}

/** Ensures a CSRF token is available, fetching the cookie first when needed. */
export async function ensureCsrfToken(cookieHeader?: string | null): Promise<string> {
  let token = getXsrfToken(cookieHeader);

  if (!token) {
    await fetchCsrfCookie();
    token = getXsrfToken();
  }

  if (!token) {
    throw new Error('CSRF token unavailable');
  }

  return token;
}

export function isMutatingMethod(method: string): boolean {
  return MUTATING_METHODS.has(method.toUpperCase());
}
