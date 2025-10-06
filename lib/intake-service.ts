import { PrismaClient } from '@prisma/client';
import { IntakeFormValues } from './validators/intake';
import { defaultMatcherConfig, rankDoulas } from './matcher';

interface ProcessIntakeParams {
  prisma: PrismaClient;
  input: IntakeFormValues;
  config?: Record<string, number>;
}

export async function processIntake({ prisma, input, config }: ProcessIntakeParams) {
  const client = await prisma.client.create({
    data: {
      firstName: input.firstName,
      lastName: input.lastName,
      email: input.email,
      phone: input.phone,
      preferredLanguage: input.preferredLanguage,
      zip: input.zip,
      stage: input.stage,
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      riskFlags: input.riskFlags,
      supportNeeds: input.supportNeeds,
      consentShare: input.consentShare,
      notes: input.notes
    }
  });

  const doulas = await prisma.doula.findMany();
  const weights = { ...defaultMatcherConfig, ...(config ?? {}) } as Record<string, number>;

  const ranked = rankDoulas(
    {
      id: client.id,
      zip: client.zip,
      preferredLanguage: client.preferredLanguage,
      stage: client.stage as any,
      specialties: input.supportNeeds
    },
    doulas.map((doula) => ({
      id: doula.id,
      zip: doula.zip,
      languages: doula.languages,
      specialties: doula.specialties,
      yearsExperience: doula.yearsExperience,
      certifications: doula.certifications,
      maxRadiusMiles: doula.maxRadiusMiles,
      currentCaseload: doula.currentCaseload,
      capacity: doula.capacity
    })),
    weights as any
  ).slice(0, 3);

  if (ranked.length) {
    await prisma.$transaction(
      ranked.map((match) =>
        prisma.match.create({
          data: {
            clientId: client.id,
            doulaId: match.doulaId,
            status: 'proposed',
            score: match.score,
            signals: match.signals
          }
        })
      )
    );
  }

  return { client, ranked };
}
