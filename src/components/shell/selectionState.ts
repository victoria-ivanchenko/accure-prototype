import { useSyncExternalStore } from 'react';
import { initialSelection } from '../../data/power';

// The containers ticked in the Navigation tree. Shared by every page's selector, so a choice made on one
// screen is still there on the next.
let selected: Set<string> = new Set(initialSelection);
const listeners = new Set<() => void>();

export function setSelection(next: Set<string>) {
  selected = new Set(next);
  listeners.forEach((listener) => listener());
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export const useSelection = () => useSyncExternalStore(subscribe, () => selected);
