'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useReportWebVitals } from 'next/web-vitals';
import { Button } from '@sft/design-system';
import { useLanguage } from '../context/LanguageContext';
import { analyticsEnabled, clearLegacyAnalytics, currentConsent, mapsEnabled, saveSiteConsent, useSiteConsent } from '../lib/site-consent';

declare global {
  interface Window {
    umami?: { track: (transform: (payload: Record<string, unknown>) => Record<string, unknown>) => void };
  }
}

function trackable(path: string | null): path is string {
  return Boolean(path && !/^\/(?:admin|login|api|sft-day|team-day)(?:\/|$)/.test(path));
}

function origin(referrer: string) {
  try {
    const url = new URL(referrer);
    return /^https?:$/.test(url.protocol) && url.origin !== location.origin ? url.origin : '';
  } catch {
    return '';
  }
}

function send(path: string, referrer: string, metric?: { name: string; value: number }) {
  if (!currentConsent().analytics || !trackable(location.pathname) || navigator.doNotTrack === '1') return;
  window.umami?.track(payload => ({
    ...payload, url: path, title: '', referrer, ...(metric ? { name: 'web-vital', data: metric } : {}),
  }));
}

function reportWebVital(metric: { name: string; value: number }) {
  send(location.pathname, '', { name: metric.name, value: metric.value });
}

function ConsentedWebVitals() {
  useReportWebVitals(reportWebVital);
  return null;
}

export default function CookieBanner() {
  const { language } = useLanguage();
  const it = language === 'it';
  const pathname = usePathname();
  const consent = useSiteConsent();
  const hasOptionalServices = analyticsEnabled || mapsEnabled;
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [custom, setCustom] = useState(false);
  const [draft, setDraft] = useState({ analytics: false, maps: false });
  const lastPage = useRef<string | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    clearLegacyAnalytics();
    function openPreferences() {
      setDraft(currentConsent());
      setCustom(!analyticsEnabled && mapsEnabled);
      setOpen(true);
    }
    window.addEventListener('open-cookie-preferences', openPreferences);
    return () => window.removeEventListener('open-cookie-preferences', openPreferences);
  }, []);

  useEffect(() => {
    if (open) heading.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!consent.analytics || !trackable(pathname)) {
      lastPage.current = null;
      return;
    }
    if (!ready || pathname === lastPage.current) return;
    send(pathname, lastPage.current === null ? origin(document.referrer) : '');
    lastPage.current = pathname;
  }, [consent.analytics, pathname, ready]);


  function save(analytics: boolean, maps: boolean) {
    saveSiteConsent({ analytics, maps });
    setOpen(false);
    setCustom(false);
  }

  return <>
    {ready && <ConsentedWebVitals />}
    {consent.analytics && trackable(pathname) && <Script
      src="https://cloud.umami.is/script.js"
      referrerPolicy="no-referrer"
      data-website-id={process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || '8e192a5d-4d99-4f60-98eb-b89d5a77bdf0'}
      data-domains="sapienzafoilingteam.com,www.sapienzafoilingteam.com"
      data-auto-track="false"
      data-do-not-track="true"
      onReady={() => setReady(true)}
    />}
    {(open || (analyticsEnabled && !consent.decided)) && <section
      className="sft-root sft-site-cookie"
      aria-labelledby="cookie-preferences-title"
      onKeyDown={event => {
        if (event.key === 'Escape') {
          if (open) setOpen(false);
          else save(false, false);
          setCustom(false);
        }
      }}
    >
      <button type="button" className="sft-site-cookie-close" aria-label={it ? 'Chiudi preferenze' : 'Close preferences'} onClick={() => {
        if (open) setOpen(false);
        else save(false, false);
        setCustom(false);
      }}>×</button>
      <h2 id="cookie-preferences-title" tabIndex={-1} ref={heading}>
        {analyticsEnabled && !custom
          ? (it ? 'Statistiche per migliorare il sito' : 'Analytics to improve the site')
          : (it ? 'Preferenze cookie' : 'Cookie preferences')}
      </h2>
      <p className="sft-site-cookie-description">
        {!hasOptionalServices
          ? (it ? 'I servizi facoltativi sono disattivati.' : 'Optional services are disabled.')
          : analyticsEnabled && !custom
            ? (it ? 'Con il tuo consenso, Umami ci aiuta a capire da dove arrivano le visite e quali pagine rendere più veloci.' : 'With your consent, Umami helps us understand where visits come from and which pages could be faster.')
            : (it ? 'Scegli quali servizi facoltativi attivare.' : 'Choose which optional services to enable.')}
      </p>
      {!open && <p className="sft-site-cookie-default">
        {it ? 'Chiudere equivale a rifiutare.' : 'Closing is the same as rejecting.'}
      </p>}
      {hasOptionalServices && custom && <fieldset className="sft-site-cookie-options">
        <legend>{it ? 'Servizi facoltativi' : 'Optional services'}</legend>
        {analyticsEnabled && <label><input type="checkbox" checked={draft.analytics} onChange={event => setDraft({ ...draft, analytics: event.target.checked })} /> {it ? 'Statistiche e prestazioni (Umami)' : 'Analytics and performance (Umami)'}</label>}
        {mapsEnabled && <label><input type="checkbox" checked={draft.maps} onChange={event => setDraft({ ...draft, maps: event.target.checked })} /> Google Maps</label>}
      </fieldset>}
      {hasOptionalServices && <div className="sft-site-cookie-actions">
        <Button type="button" variant="outline" onClick={() => save(false, false)}>{it ? 'Rifiuta' : 'Reject'}</Button>
        {analyticsEnabled && !custom && <Button type="button" variant="outline" onClick={() => save(true, consent.maps)}>{it ? 'Accetta statistiche' : 'Accept analytics'}</Button>}
        {custom && <Button type="button" variant="outline" onClick={() => save(draft.analytics, draft.maps)}>{it ? 'Salva preferenze' : 'Save preferences'}</Button>}
      </div>}
      <div className="sft-site-cookie-links">
        {hasOptionalServices && !custom && (
          <Button type="button" variant="link" onClick={() => {
            setDraft(currentConsent());
            setCustom(true);
          }}>
            {it ? 'Scegli per servizio' : 'Choose by service'}
          </Button>
        )}
        <Link href="/privacy-policy">{it ? 'Informativa privacy' : 'Privacy notice'}</Link>
      </div>
    </section>}
  </>;
}
