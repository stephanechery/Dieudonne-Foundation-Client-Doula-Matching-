import Link from 'next/link';
import { ReactNode } from 'react';
import clsx from 'clsx';

type ActionVariant = 'primary' | 'secondary' | 'ghost';

const variantClasses: Record<ActionVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'bg-white text-brand border border-brand hover:bg-brand/10',
  ghost: 'bg-transparent text-brand hover:bg-brand/10 border border-transparent'
};

interface SectionCardProps {
  title: string;
  subtitle: string;
  actions: Array<{ href: string; label: string; variant: ActionVariant }>;
  children: ReactNode;
}

export function SectionCard({ title, subtitle, actions, children }: SectionCardProps) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-brand-dark">{title}</h2>
          <p className="text-sm text-supportive">{subtitle}</p>
        </div>
        <div className="flex gap-2">
          {actions.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className={clsx(
                'rounded-full px-4 py-2 text-sm font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand',
                variantClasses[action.variant]
              )}
            >
              {action.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="mt-4 text-slate-700">{children}</div>
    </section>
  );
}
