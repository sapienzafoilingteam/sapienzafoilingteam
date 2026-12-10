import type { Metadata } from 'next';
import Image from 'next/image';

export const metadata: Metadata = {
  title: 'SFT Day — 8 novembre 2026',
  description: 'Archivio dell’SFT Day dell’8 novembre 2026 all’Aeroporto dell’Urbe, Roma.',
  alternates: { canonical: '/sft-day' },
};

export default function SftDayPage() {
  return (
    <main className="sft-root sft-content-page">
      <div className="sft-page-container">
        <header className="sft-page-intro">
          <h1 className="sft-display">SFT Day</h1>
          <p>8 novembre 2026 · Aeroporto dell’Urbe, Roma</p>
          <p>Evento concluso. Le iscrizioni sono chiuse.</p>
        </header>
        <Image src="/events/sft-team-day-2026-11-08-v2.png" alt="Locandina dell’SFT Day" width={540} height={675} className="h-auto max-w-full rounded-2xl" />
      </div>
    </main>
  );
}
