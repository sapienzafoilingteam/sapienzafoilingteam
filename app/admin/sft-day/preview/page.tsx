import { requireAdmin } from '@/app/lib/supabase-server';
import { getTeamDayPaymentOptions, TEAM_DAY_DATE, TEAM_DAY_PRICE_EUR } from '@/app/lib/team-day-config';
import TeamDayClientPage from '@/app/team-day/TeamDayClientPage';
import '@/app/team-day/team-day.css';

export default async function TeamDayPreviewPage() {
  await requireAdmin();

  return (
    <>
      <p className="mx-auto max-w-4xl p-4 text-sm">
        Anteprima riservata agli amministratori. Le iscrizioni sono chiuse.
      </p>
      <TeamDayClientPage
        paymentOptions={getTeamDayPaymentOptions()}
        eventDate={TEAM_DAY_DATE}
        priceEur={TEAM_DAY_PRICE_EUR}
      />
    </>
  );
}
