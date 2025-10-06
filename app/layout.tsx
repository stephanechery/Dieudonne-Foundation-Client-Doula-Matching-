import './globals.css';
import type { Metadata } from 'next';
import { Nunito } from 'next/font/google';
import { ReactNode } from 'react';
import { Toaster } from '../components/toaster';
import { Providers } from '../components/providers';

const nunito = Nunito({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'EQuiMama Doula Care Portal',
  description: 'Client intake and doula matching for the Dieudonne Foundation'
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className={nunito.className}>
        <Providers>
          <main className="min-h-screen bg-slate-50">
            {children}
          </main>
        </Providers>
        <Toaster />
      </body>
    </html>
  );
}
