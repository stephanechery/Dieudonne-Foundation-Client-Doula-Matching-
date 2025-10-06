import { describe, expect, it, vi } from 'vitest';
import { claimClient } from '../lib/claim-service';

describe('claimClient', () => {
  it('creates a claim and updates caseload', async () => {
    const matchRecord = { id: 'match-1' };
    const doulaRecord = { id: 'doula-1', currentCaseload: 1 };

    const tx = {
      match: {
        update: vi.fn().mockResolvedValue(matchRecord),
        create: vi.fn().mockResolvedValue(matchRecord)
      },
      claim: {
        create: vi.fn().mockResolvedValue({ id: 'claim-1' })
      },
      doula: {
        update: vi.fn().mockResolvedValue(doulaRecord)
      }
    } as any;

    const prisma = {
      doula: {
        findUnique: vi.fn().mockResolvedValue(doulaRecord)
      },
      match: {
        findFirst: vi.fn().mockResolvedValue(null)
      },
      $transaction: vi.fn(async (callback: (tx: any) => Promise<any>) => callback(tx))
    } as any;

    const result = await claimClient(prisma, { clientId: 'client-1', userId: 'user-1', action: 'claim' });
    expect(prisma.doula.findUnique).toHaveBeenCalled();
    expect(tx.match.create).toHaveBeenCalled();
    expect(tx.claim.create).toHaveBeenCalled();
    expect(tx.doula.update).toHaveBeenCalledWith({
      where: { id: doulaRecord.id },
      data: { currentCaseload: { increment: 1 } }
    });
    expect(result).toEqual(matchRecord);
  });
});
