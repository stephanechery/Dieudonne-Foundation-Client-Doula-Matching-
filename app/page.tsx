import Link from 'next/link';
import { LanguageSwitcher } from '../components/language-switcher';
import { SectionCard } from '../components/section-card';

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12">
      <header className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-wide text-brand-dark">Dieudonne Foundation</p>
          <h1 className="text-3xl font-bold text-brand">EQuiMama Doula Care</h1>
        </div>
        <LanguageSwitcher />
      </header>
      <SectionCard
        title="Request doula support"
        subtitle="Nou isit pou ede w pandan gwosès ou."
        actions={[
          { href: '/intake', label: 'Start intake', variant: 'primary' }
        ]}
      >
        <p className="text-lg text-slate-700">
          Complete the intake to help us match you with a doula who speaks your language and is close to your home.
        </p>
      </SectionCard>
      <SectionCard
        title="Doula secure login"
        subtitle="Konekte pou wè kliyan yo."
        actions={[
          { href: '/signin', label: 'Sign in', variant: 'secondary' }
        ]}
      >
        <p className="text-lg text-slate-700">
          Approved doulas can sign in with a magic link to review new clients, claim cases, and update availability.
        </p>
      </SectionCard>
      <SectionCard
        title="Admin console"
        subtitle="Ajiste kritè matche yo."
        actions={[
          { href: '/admin/settings', label: 'Open settings', variant: 'ghost' }
        ]}
      >
        <p className="text-lg text-slate-700">
          Program staff can tune matching weights, specialties, and service coverage from one central place.
        </p>
      </SectionCard>
    </div>
  );
}
