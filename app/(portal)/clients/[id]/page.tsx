import { getServerSession } from 'next-auth';
import { notFound, redirect } from 'next/navigation';
import { prisma } from '../../../../lib/prisma';
import { authOptions } from '../../../../lib/auth';
import ClaimButton from '../../../../components/claim-button';

interface ClientPageProps {
  params: { id: string };
}

export default async function ClientDetailsPage({ params }: ClientPageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.role || !['doula', 'admin'].includes(session.user.role)) {
    redirect('/signin');
  }

  const client = await prisma.client.findUnique({
    where: { id: params.id },
    include: {
      matches: {
        include: {
          doula: true
        }
      }
    }
  });

  if (!client) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-semibold text-brand">{client.firstName} {client.lastName}</h1>
      <dl className="mt-6 grid gap-4 text-sm text-slate-700 md:grid-cols-2">
        <div>
          <dt className="font-semibold text-slate-800">Stage</dt>
          <dd className="capitalize">{client.stage}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-800">Preferred language</dt>
          <dd>{client.preferredLanguage}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-800">ZIP</dt>
          <dd>{client.zip}</dd>
        </div>
        <div>
          <dt className="font-semibold text-slate-800">Support needs</dt>
          <dd>{client.supportNeeds.join(', ') || 'General support'}</dd>
        </div>
      </dl>
      <section className="mt-8">
        <h2 className="text-xl font-semibold text-brand-dark">Notes</h2>
        <p className="mt-2 rounded-md bg-slate-100 p-4 text-sm text-slate-700">
          {client.notes ? client.notes : 'No additional notes provided.'}
        </p>
      </section>
      <section className="mt-8">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold text-brand-dark">Match history</h2>
          <ClaimButton clientId={client.id} action="release" label="Release client" />
        </div>
        <ul className="mt-3 space-y-2 text-sm text-slate-700">
          {client.matches.map((match) => (
            <li key={match.id} className="rounded-md bg-white p-3 shadow-sm ring-1 ring-slate-200">
              <div className="flex items-center justify-between">
                <span>Status: {match.status}</span>
                <span>{match.doula ? match.doula.firstName + ' ' + match.doula.lastName : 'Not assigned'}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
