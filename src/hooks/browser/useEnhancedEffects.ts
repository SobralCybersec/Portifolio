'use client';

import { useSyncExternalStore } from 'react';

const effectsQuery = '(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

type NavigatorWithDeviceHints = Navigator & {
  connection?: EventTarget & { saveData?: boolean };
  deviceMemory?: number;
};

export function isResourceConstrained() {
  const { connection, deviceMemory, hardwareConcurrency } = navigator as NavigatorWithDeviceHints;
  return connection?.saveData === true ||
    (deviceMemory !== undefined && deviceMemory <= 4) ||
    (hardwareConcurrency > 0 && hardwareConcurrency <= 4);
}

function canAnimate() {
  return document.visibilityState === 'visible' &&
    window.matchMedia?.(effectsQuery).matches === true &&
    !isResourceConstrained();
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia?.(effectsQuery);
  const { connection } = navigator as NavigatorWithDeviceHints;
  media?.addEventListener?.('change', onChange);
  connection?.addEventListener?.('change', onChange);
  document.addEventListener('visibilitychange', onChange);

  return () => {
    media?.removeEventListener?.('change', onChange);
    connection?.removeEventListener?.('change', onChange);
    document.removeEventListener('visibilitychange', onChange);
  };
}

export function useEnhancedEffects() {
  return useSyncExternalStore(subscribe, canAnimate, () => false);
}
