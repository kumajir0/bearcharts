import { z } from 'zod';

export function makeLeagueSchema(ranges) {
  return z
    .object({
      name: z.string().trim().min(1, 'Name your league.').max(60, 'Use 60 characters or fewer.'),
      symbol: z.string(),
      startDate: z.string().min(1, 'Pick a start date.'),
      endDate: z.string().min(1, 'Pick an end date.'),
    })
    .superRefine((v, ctx) => {
      const range = ranges[v.symbol];
      if (range?.from) {
        const msg = `Pick a date from ${range.from} to ${range.to}.`;
        if (v.startDate < range.from || v.startDate > range.to) ctx.addIssue({ code: 'custom', path: ['startDate'], message: msg });
        if (v.endDate < range.from || v.endDate > range.to) ctx.addIssue({ code: 'custom', path: ['endDate'], message: msg });
      }
      if (v.endDate <= v.startDate) ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'The end date must be after the start date.' });
    });
}

export const joinSchema = z.object({
  inviteCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9]{8}$/, 'Invite codes have 8 letters and numbers.'),
});
