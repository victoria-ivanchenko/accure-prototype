import { useSyncExternalStore } from 'react';

// Whether the left navigation is open. It lives outside the pages so it survives switching screens,
// and in sessionStorage so it survives a reload; only the user's own open/close changes it.
const KEY = 'accure.navOpen';
const listeners = new Set<() => void>();

// Storage can be unavailable (private mode, sandboxed frames): then the state lasts until reload.
const read = () => {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
};
const stored = read();
// First visit: open on the Portfolio Overview (as in its design), closed elsewhere.
let open = stored === null ? window.location.hash.startsWith('#/dashboard') : stored === 'true';

export function setNavOpen(next: boolean) {
  if (next === open) return;
  open = next;
  try {
    sessionStorage.setItem(KEY, String(next));
  } catch {
    // Not persisted; the open state still holds across screens.
  }
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useNavOpen = () => useSyncExternalStore(subscribe, () => open);
