import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { prisma } from '../../../lib/prisma';
import { authOptions } from '../../../lib/auth';
import ClaimButton from '../../../components/claim-button';

export default async function UnmatchedQueuePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.role || !['doula', 'admin'].includes(session.user.role)) {
    redirect('/signin');
  }

  const clients = await prisma.client.findMany({
    where: {
      matches: {
        none: {
          status: 'claimed'
        }
      }
    },
    include: {
      matches: {
        include: {
          doula: true
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-brand">Unmatched queue</h1>
      <p className="mt-2 text-slate-600">
        Offer support to families who are still waiting. Claiming a client notifies the coordinator and removes them from the
        queue.
      </p>
      <section className="mt-6 space-y-4">
        {clients.length === 0 && <p className="text-slate-600">All families are matched. Thank you!</p>}
        {clients.map((client) => (
          <article key={client.id} className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
            <header className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-brand-dark">{client.firstName} {client.lastName}</h2>
                <p className="text-sm text-slate-600">{client.stage} · {client.zip} · {client.preferredLanguage}</p>
              </div>
              <ClaimButton clientId={client.id} />
            </header>
            <p className="mt-3 text-sm text-slate-600">Needs: {client.supportNeeds.join(', ') || 'General support'}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
