import { getServerSession } from 'next-auth';
import { redirect } from 'next/navigation';
import { authOptions } from '../../../lib/auth';
import { prisma } from '../../../lib/prisma';
import SettingsForm from '../../../components/settings-form';

export default async function AdminSettingsPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.role || session.user.role !== 'admin') {
    redirect('/signin');
  }

  const config = await prisma.systemSetting.findMany();

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <h1 className="text-3xl font-semibold text-brand">Matching settings</h1>
      <p className="mt-2 text-slate-600">Adjust weights and options to keep the algorithm fair and responsive.</p>
      <SettingsForm initialSettings={config} />
    </div>
  );
}
