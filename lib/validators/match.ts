import { z } from 'zod';

export const claimSchema = z.object({
  matchId: z.string().min(1)
});

export const recomputeSchema = z.object({
  clientId: z.string().optional(),
  weights: z
    .object({
      distanceWeight: z.number().min(0).max(1),
      languageWeight: z.number().min(0).max(1),
      experienceWeight: z.number().min(0).max(1),
      capacityWeight: z.number().min(0).max(1)
    })
    .partial()
});
