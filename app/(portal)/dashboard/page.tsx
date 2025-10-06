import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '../../../lib/auth';
import { prisma } from '../../../lib/prisma';
import Link from 'next/link';
import ClaimButton from '../../../components/claim-button';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.role || !['doula', 'admin'].includes(session.user.role)) {
    redirect('/signin');
  }

  const claimed = await prisma.match.findMany({
    where: {
      doulaId: session.user.id ?? undefined,
      status: 'claimed'
    },
    include: {
      client: true
    },
    orderBy: {
      updatedAt: 'desc'
    }
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-wide text-brand-dark">Welcome back</p>
          <h1 className="text-3xl font-semibold text-brand">Your current families</h1>
        </div>
        <Link href="/portal/unmatched" className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white">
          View unmatched queue
        </Link>
      </header>
      <section className="mt-8 grid gap-4">
        {claimed.length === 0 && <p className="text-slate-600">No claimed clients yet. Check the unmatched queue to offer support.</p>}
        {claimed.map((match) => (
          <article key={match.id} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <h2 className="text-xl font-semibold text-brand-dark">{match.client.firstName} {match.client.lastName}</h2>
            <dl className="mt-2 grid gap-2 text-sm text-slate-600 md:grid-cols-2">
              <div>
                <dt className="font-semibold text-slate-700">Stage</dt>
                <dd className="capitalize">{match.client.stage}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-700">ZIP</dt>
                <dd>{match.client.zip}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-700">Language</dt>
                <dd>{match.client.preferredLanguage}</dd>
              </div>
              <div>
                <dt className="font-semibold text-slate-700">Updated</dt>
                <dd>{match.updatedAt.toLocaleDateString()}</dd>
              </div>
            </dl>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Link href={`/portal/clients/${match.clientId}`} className="inline-flex rounded-full border border-brand px-4 py-2 text-sm font-semibold text-brand">
                View client details
              </Link>
              <ClaimButton clientId={match.clientId} action="release" label="Release client" />
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
