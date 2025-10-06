import { NextRequest, NextResponse } from 'next/server';
import { intakeSchema } from '../../../lib/validators/intake';
import { prisma } from '../../../lib/prisma';
import { rateLimit } from '../../../lib/rate-limit';
import { processIntake } from '../../../lib/intake-service';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';
  if (!rateLimit(ip)) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const parsed = intakeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const settings = await prisma.systemSetting.findMany();
  const config = settings.reduce<Record<string, number>>((acc, setting) => {
    const numeric = Number(setting.value);
    if (!Number.isNaN(numeric)) {
      acc[setting.key] = numeric;
    }
    return acc;
  }, {});

  const { client, ranked } = await processIntake({ prisma, input: parsed.data, config });

  return NextResponse.json({ clientId: client.id, matches: ranked }, { status: 201 });
}
