/** Tab-scoped admin key. Never write this to localStorage. */
export const ADMIN_KEY_STORAGE = 'realelite-admin-key';

export function readSessionAdminKey(): string | null {
  if (typeof window === 'undefined') return null;
  // Idempotent. Two reads in one render return the same string, which is
  // what useSyncExternalStore requires of getSnapshot.
  retireLocalAdminKey();
  stripAdminKeyFromLocation();
  try {
    return window.sessionStorage.getItem(ADMIN_KEY_STORAGE);
  } catch {
    return null;
  }
}

/**
 * Deletes any persistent copy. When this tab has no session key yet, the
 * legacy value is moved into sessionStorage so the current tab can finish
 * its work, then the localStorage entry is gone.
 */
export function retireLocalAdminKey(): void {
  if (typeof window === 'undefined') return;
  let legacy: string | null = null;
  try {
    legacy = window.localStorage.getItem(ADMIN_KEY_STORAGE);
    window.localStorage.removeItem(ADMIN_KEY_STORAGE);
  } catch {
    legacy = null;
  }
  if (!legacy) return;
  try {
    if (!window.sessionStorage.getItem(ADMIN_KEY_STORAGE)) {
      window.sessionStorage.setItem(ADMIN_KEY_STORAGE, legacy);
    }
  } catch {
    // sessionStorage unavailable; the persistent copy is already removed
  }
}

export function rememberSessionAdminKey(key: string): void {
  const trimmed = key.trim();
  if (!trimmed || typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(ADMIN_KEY_STORAGE, trimmed);
  } catch {
    // private mode
  }
  try {
    window.localStorage.removeItem(ADMIN_KEY_STORAGE);
  } catch {
    // already absent
  }
}

/** Drops `?key=` from the address bar without sending it anywhere. */
export function stripAdminKeyFromLocation(): void {
  if (typeof window === 'undefined') return;
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has('key')) return;
    url.searchParams.delete('key');
    const next = `${url.pathname}${url.search}${url.hash}`;
    window.history.replaceState(window.history.state, '', next);
  } catch {
    // non-HTTP locations (tests)
  }
}
