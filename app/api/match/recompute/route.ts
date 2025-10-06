import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../lib/auth';
import { prisma } from '../../../../lib/prisma';
import { MatcherConfigSchema, rankDoulas } from '../../../../lib/matcher';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.role || session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const weightsInput = body.weights ?? {};
  const clientId = body.clientId as string | undefined;

  const parsedWeights = MatcherConfigSchema.partial().safeParse(weightsInput);
  if (!parsedWeights.success) {
    return NextResponse.json({ error: parsedWeights.error.flatten() }, { status: 400 });
  }

  const config = { ...parsedWeights.data } as Record<string, number>;

  await Promise.all(
    Object.entries(config).map(([key, value]) =>
      prisma.systemSetting.upsert({
        where: { key },
        update: { value: value.toString() },
        create: { key, value: value.toString() }
      })
    )
  );

  const clients = await prisma.client.findMany({
    where: clientId ? { id: clientId } : {},
    include: {
      matches: true
    }
  });

  const doulas = await prisma.doula.findMany();

  for (const client of clients) {
    const ranked = rankDoulas(
      {
        id: client.id,
        zip: client.zip,
        preferredLanguage: client.preferredLanguage,
        stage: client.stage as any,
        specialties: client.supportNeeds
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
      config as any
    ).slice(0, 3);

    await prisma.match.deleteMany({
      where: {
        clientId: client.id,
        status: 'proposed'
      }
    });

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
  }

  return NextResponse.json({ ok: true });
}
