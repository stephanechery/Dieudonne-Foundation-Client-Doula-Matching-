import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '../../../lib/auth';
import { prisma } from '../../../lib/prisma';
import ClaimButton from '../../../components/claim-button';

export default async function SuggestedMatchesPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.role || !['doula', 'admin'].includes(session.user.role)) {
    redirect('/signin');
  }

  const matches = await prisma.match.findMany({
    where: {
      doulaId: session.user.id ?? undefined,
      status: 'proposed'
    },
    include: {
      client: true
    },
    orderBy: {
      score: 'desc'
    }
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-brand">Suggested matches</h1>
      <p className="mt-2 text-slate-600">These families align with your skills, languages, and availability.</p>
      <section className="mt-6 space-y-4">
        {matches.length === 0 && <p className="text-slate-600">No suggestions now. Keep your availability updated.</p>}
        {matches.map((match) => (
          <article key={match.id} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <header className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-brand-dark">{match.client.firstName} {match.client.lastName}</h2>
                <p className="text-sm text-slate-600">Score: {match.score?.toFixed(2)} · Stage: {match.client.stage}</p>
              </div>
              <ClaimButton clientId={match.clientId} />
            </header>
            <p className="mt-3 text-sm text-slate-600">Preferred language: {match.client.preferredLanguage}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
