/** @jest-environment node */

import { verifySession } from '@/app/lib/supabase-server';
import { getTicketByCode } from '@/app/lib/team-day-tickets';
import { GET as html } from '@/app/sft-day/tickets/[code]/route';
import { GET as pdf } from '@/app/sft-day/tickets/[code]/pdf/route';

jest.mock('@/app/lib/supabase-server', () => ({ verifySession: jest.fn() }));
jest.mock('@/app/lib/team-day-tickets', () => ({ getTicketByCode: jest.fn(), ticketView: jest.fn() }));
jest.mock('@/app/lib/team-day-pdf', () => ({ createTeamDayTicketPdf: jest.fn() }));

const code = 'b58fb537-c994-43c7-98ed-2fa9a3351374';
const request = new Request(`https://example.test/sft-day/tickets/${code}`);

beforeEach(() => jest.clearAllMocks());

it.each([html, pdf])('denies access before loading ticket data for anonymous and non-admin users', async handler => {
  jest.mocked(verifySession).mockResolvedValueOnce(null).mockResolvedValueOnce({ app_metadata: { role: 'member' } } as never);
  for (const _ of [null, 'member']) {
    const response = await handler(request, { params: Promise.resolve({ code }) });
    expect(response.status).toBe(404);
    expect(response.headers.get('Cache-Control')).toBe('private, no-store');
  }
  expect(getTicketByCode).not.toHaveBeenCalled();
});

it.each([html, pdf])('looks up the ticket for an authenticated admin', async handler => {
  jest.mocked(verifySession).mockResolvedValueOnce({ app_metadata: { role: 'admin' } } as never);
  jest.mocked(getTicketByCode).mockResolvedValueOnce(null);
  await handler(request, { params: Promise.resolve({ code }) });
  expect(getTicketByCode).toHaveBeenCalledWith(code);
});
