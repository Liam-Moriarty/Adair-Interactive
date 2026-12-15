'use client';

import { useSyncExternalStore } from 'react';

const KEY = 'sidebar-collapsed';
const CHANGED = 'sidebar-collapsed-changed';

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}

// Where storage is blocked (some private windows) the choice lasts until
// reload.
let fallback = false;

function read(): boolean {
  try {
    return window.localStorage.getItem(KEY) === 'true';
  } catch {
    return fallback;
  }
}

function write(collapsed: boolean) {
  fallback = collapsed;
  try {
    window.localStorage.setItem(KEY, String(collapsed));
  } catch {
    // read() uses the fallback.
  }
  window.dispatchEvent(new Event(CHANGED));
}

/** Whether the person collapsed the sidebar, remembered on this computer. */
export function useCollapsed(): [boolean, (collapsed: boolean) => void] {
  return [useSyncExternalStore(subscribe, read, () => false), write];
}
