import { PrismaClient } from '@prisma/client';

type ClaimAction = 'claim' | 'release';

interface ClaimParams {
  clientId: string;
  userId: string;
  action: ClaimAction;
}

export async function claimClient(prisma: PrismaClient, { clientId, userId, action }: ClaimParams) {
  const doula = await prisma.doula.findUnique({ where: { userId } });
  if (!doula) {
    throw new Error('Profile missing');
  }

  const existing = await prisma.match.findFirst({
    where: {
      clientId,
      doulaId: doula.id
    }
  });

  if (action === 'release' && !existing) {
    throw new Error('No existing match');
  }
  if (action === 'release' && doula.currentCaseload <= 0) {
    throw new Error('No caseload to release');
  }

  return prisma.$transaction(async (tx) => {
    let match;
    if (action === 'claim') {
      match = existing
        ? await tx.match.update({
            where: { id: existing.id },
            data: {
              status: 'claimed'
            }
          })
        : await tx.match.create({
            data: {
              clientId,
              doulaId: doula.id,
              status: 'claimed'
            }
          });

      await tx.doula.update({
        where: { id: doula.id },
        data: {
          currentCaseload: {
            increment: 1
          }
        }
      });
    } else {
      match = await tx.match.update({
        where: { id: existing!.id },
        data: {
          status: 'declined'
        }
      });

      await tx.doula.update({
        where: { id: doula.id },
        data: {
          currentCaseload: {
            decrement: 1
          }
        }
      });
    }

    await tx.claim.create({
      data: {
        matchId: match.id,
        actorId: userId,
        action
      }
    });

    return match;
  });
}
