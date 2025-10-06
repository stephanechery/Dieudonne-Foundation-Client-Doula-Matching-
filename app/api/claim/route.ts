import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../../lib/auth';
import { claimClient } from '../../../lib/claim-service';
import { prisma } from '../../../lib/prisma';

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id || session.user.role !== 'doula') {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json();
  const clientId = body.clientId as string | undefined;
  const action = (body.action as 'claim' | 'release') ?? 'claim';
  if (!clientId) {
    return NextResponse.json({ error: 'clientId required' }, { status: 400 });
  }

  try {
    const match = await claimClient(prisma, { clientId, userId: session.user.id, action });
    return NextResponse.json({ match });
  } catch (error) {
    return NextResponse.json({ error: 'Unable to claim client' }, { status: 400 });
  }
}
