import { describe, expect, it, vi } from 'vitest';
import { processIntake } from '../lib/intake-service';
import type { IntakeFormValues } from '../lib/validators/intake';

describe('processIntake', () => {
  it('creates client and proposed matches', async () => {
    const input: IntakeFormValues = {
      firstName: 'Alex',
      lastName: 'Jean',
      email: 'alex@example.com',
      phone: '3175550000',
      preferredLanguage: 'English',
      zip: '46205',
      stage: 'prenatal',
      dueDate: '2024-12-01',
      riskFlags: [],
      supportNeeds: ['Birth planning'],
      consentShare: true,
      notes: 'Prefers virtual visits'
    };

    const prisma = {
      client: {
        create: vi.fn().mockResolvedValue({ id: 'client-1', ...input })
      },
      doula: {
        findMany: vi.fn().mockResolvedValue([
          {
            id: 'doula-1',
            zip: '46205',
            languages: ['English'],
            specialties: ['Birth planning'],
            yearsExperience: 5,
            certifications: ['CD'],
            maxRadiusMiles: 25,
            currentCaseload: 1,
            capacity: 4
          }
        ])
      },
      match: {
        create: vi.fn().mockResolvedValue({ id: 'match-1' })
      },
      $transaction: vi.fn(async (operations: Promise<any>[]) => {
        for (const op of operations) {
          await op;
        }
      })
    } as any;

    const result = await processIntake({ prisma, input });
    expect(prisma.client.create).toHaveBeenCalled();
    expect(prisma.$transaction).toHaveBeenCalled();
    expect(result.ranked[0].doulaId).toBe('doula-1');
  });
});
