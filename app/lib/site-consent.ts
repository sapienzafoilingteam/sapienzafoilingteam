'use client';

import { useSyncExternalStore } from 'react';

// Enable only the providers covered by the verified production privacy notice.
export const analyticsEnabled = process.env.NEXT_PUBLIC_SFT_ANALYTICS_ENABLED === 'true';
export const mapsEnabled = process.env.NEXT_PUBLIC_SFT_MAPS_ENABLED === 'true';

const storageKey = 'sftPrivacyPreferences';
const changeEvent = 'sft-privacy-change';
const duration = 180 * 24 * 60 * 60 * 1000;
const unset = 'unset';
let temporaryChoice: string | null = null;

type Consent = { analytics: boolean; maps: boolean };

function read() {
  if (temporaryChoice) return temporaryChoice;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? 'null');
    if (typeof saved?.expiresAt === 'number' && saved.expiresAt > Date.now()) {
      return (saved.analytics === true ? 'yes' : 'no') + ':' + (saved.maps === true ? 'yes' : 'no');
    }
  } catch {
    // Invalid or unavailable storage leaves optional services off.
  }
  return unset;
}

function subscribe(listener: () => void) {
  function sync(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) {
      temporaryChoice = null;
      listener();
    }
  }
  window.addEventListener(changeEvent, listener);
  window.addEventListener('storage', sync);
  return () => {
    window.removeEventListener(changeEvent, listener);
    window.removeEventListener('storage', sync);
  };
}

export function currentConsent() {
  const [analytics, maps] = read().split(':');
  return { analytics: analyticsEnabled && analytics === 'yes', maps: mapsEnabled && maps === 'yes' };
}

export function useSiteConsent() {
  const snapshot = useSyncExternalStore(subscribe, read, () => 'loading');
  const [analytics, maps] = snapshot.split(':');
  return {
    decided: snapshot !== unset,
    analytics: analyticsEnabled && analytics === 'yes',
    maps: mapsEnabled && maps === 'yes',
  };
}

export function saveSiteConsent({ analytics, maps }: Consent) {
  temporaryChoice = null;
  try {
    localStorage.setItem(storageKey, JSON.stringify({ analytics, maps, expiresAt: Date.now() + duration }));
  } catch {
    temporaryChoice = (analytics ? 'yes' : 'no') + ':' + (maps ? 'yes' : 'no');
  }
  window.dispatchEvent(new Event(changeEvent));
}

export function clearLegacyAnalytics() {
  const isPostHog = (key: string) => /^(?:ph_phc_|__ph_opt_in_out_phc_)/.test(key);
  for (const storageName of ['localStorage', 'sessionStorage'] as const) {
    try {
      const storage = window[storageName];
      Object.keys(storage).filter(isPostHog).forEach(key => storage.removeItem(key));
      storage.removeItem('cookieConsent');
    } catch {
      // Storage can be disabled by the browser.
    }
  }
  const domain = location.hostname.endsWith('.sapienzafoilingteam.com') ? 'sapienzafoilingteam.com' : location.hostname;
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.trim().split('=')[0];
    if (!isPostHog(name) || !/^[\w-]+$/.test(name)) continue;
    document.cookie = `${name}=; Max-Age=0; Path=/`;
    document.cookie = `${name}=; Max-Age=0; Path=/; Domain=${domain}`;
  }
}
