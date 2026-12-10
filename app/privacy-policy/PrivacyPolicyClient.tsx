'use client';

import { Button } from '@sft/design-system';
import { useLanguage } from '../context/LanguageContext';
import { analyticsEnabled, mapsEnabled } from '../lib/site-consent';

const email = 'sapienzafoilingteam@gmail.com';

export default function PrivacyPolicyClient() {
  const { language } = useLanguage();
  const it = language === 'it';

  return (
    <main className="sft-root sft-content-page">
      <div className="sft-page-container">
        <article className="prose max-w-3xl">
          <h1 className="sft-display">{it ? 'Privacy e preferenze cookie' : 'Privacy and cookie preferences'}</h1>
          <p>{it ? 'Questo sito presenta il progetto studentesco senza scopo di lucro Sapienza Foiling Team.' : 'This website presents the non-profit Sapienza Foiling Team student project.'}</p>
          <h2>{it ? 'Titolare e contatti' : 'Controller and contact'}</h2>
          <p>{it ? 'Il titolare del trattamento è Giovanni Battista Pernazza. Per informazioni sul trattamento o per esercitare i tuoi diritti, scrivi a' : 'The data controller is Giovanni Battista Pernazza. For information about data processing or to exercise your rights, email'} <a href={`mailto:${email}`}>{email}</a>.</p>

          <h2>{it ? 'Funzionamento del sito e contatti' : 'Website operation and contact'}</h2>
          <p>{it ? 'L’hosting Vercel riceve dati di connessione, come indirizzo IP e informazioni del browser, per servire le pagine e proteggere il sito. Se ci scrivi, il team usa Gmail per leggere l’indirizzo del mittente, il messaggio e gli eventuali allegati e rispondere alla richiesta.' : 'Our hosting provider, Vercel, receives connection data such as IP address and browser information to serve pages and protect the website. If you email us, the team uses Gmail to read your address, message, and any attachments and respond to your request.'}</p>

          <h2>{it ? 'Area riservata e archivio SFT Day' : 'Admin area and SFT Day archive'}</h2>
          <p>{it ? 'Supabase gestisce l’autenticazione degli amministratori e il database. Le iscrizioni SFT Day sono chiuse. L’archivio operativo, accessibile agli amministratori autorizzati, contiene prenotazioni, recapiti, biglietti e stato dei pagamenti e degli ingressi. I dati dei partecipanti sono stati forniti da loro o dalla persona che ha prenotato per il gruppo. Resend ha gestito le email dei biglietti.' : 'Supabase provides admin authentication and the database. SFT Day registration is closed. The operational archive is restricted to authorised administrators and contains bookings, contact details, tickets, and payment and admission status. Attendee information was provided by the attendees themselves or by the person booking on behalf of the group. Resend handled ticket emails.'}</p>
          <p>{it ? 'Le note su allergie e intolleranze sono state rimosse dal database operativo. Il riesame dell’archivio è previsto per il 9 gennaio 2027, per eliminare i dati che non servono più e individuare quelli ancora necessari per richieste aperte, contestazioni o obblighi di conservazione applicabili.' : 'Allergy and intolerance notes have been removed from the live database. The archive is due for review on 9 January 2027 to delete data that is no longer needed and identify any records still required for open requests, disputes, or applicable record-keeping obligations.'}</p>

          <h2>{it ? 'Preferenze e memoria del browser' : 'Preferences and browser storage'}</h2>
          <p>{it ? 'Il sito può ricordare la lingua nel browser (chiave language) fino alla cancellazione dello storage. La chiave sftPrivacyPreferences registra le tue scelte per 180 giorni. I cookie di sessione Supabase servono per accedere all’area riservata.' : 'The site can remember your language in your browser (language key) until storage is cleared. The sftPrivacyPreferences key records your choices for 180 days. Supabase session cookies enable access to the admin area.'}</p>
          {analyticsEnabled && <p>{it ? 'Se accetti le statistiche, Umami Cloud riceve il percorso delle pagine pubbliche, il dominio di provenienza quando disponibile, informazioni sul browser e sul dispositivo e misure di prestazione. Query, titoli e pagine riservate sono esclusi.' : 'If you accept analytics, Umami Cloud receives public page paths, referring domains when available, browser and device information, and performance measurements. Query strings, page titles, and private pages are excluded.'}</p>}
          {mapsEnabled && <p>{it ? 'Se attivi la mappa, il browser si collega a Google Maps per mostrarla e comunica a Google i dati necessari alla connessione, tra cui l’indirizzo IP.' : 'If you enable the map, your browser connects to Google Maps to display it and sends Google connection data including your IP address.'}</p>}
          <Button type="button" variant="outline" onClick={() => window.dispatchEvent(new Event('open-cookie-preferences'))}>
            {it ? 'Preferenze cookie' : 'Cookie preferences'}
          </Button>

          <h2>{it ? 'I tuoi diritti' : 'Your rights'}</h2>
          <p>{it ? 'Puoi chiedere accesso, rettifica, cancellazione, limitazione o portabilità dei dati e opporti al trattamento, ove applicabile. Puoi revocare il consenso dalle preferenze e presentare un reclamo al Garante per la protezione dei dati personali.' : 'You can request access, rectification, erasure, restriction or portability of your data and object to processing where applicable. You can withdraw consent in your preferences and lodge a complaint with the Italian Data Protection Authority.'} <a href="https://www.garanteprivacy.it/">{it ? 'Sito del Garante' : 'Italian Data Protection Authority'}</a>.</p>
        </article>
      </div>
    </main>
  );
}
