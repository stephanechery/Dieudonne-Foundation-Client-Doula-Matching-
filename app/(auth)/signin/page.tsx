'use client';

import { signIn } from 'next-auth/react';
import { FormEvent, useState } from 'react';

export default function SignInPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    setError('');
    try {
      const result = await signIn('email', { email, redirect: false });
      if (result?.ok) {
        setMessage('Check your email for a secure sign-in link.');
      } else {
        setError('We could not send the link. Please try again.');
      }
    } catch (err) {
      setError('We could not send the link. Please try again.');
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-3xl font-semibold text-brand">Doula portal sign in</h1>
      <p className="mt-2 text-slate-600">Enter the email connected to your EQuiMama account. We will send a one-time link.</p>
      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <label className="flex flex-col gap-1 text-sm">
          <span>Email</span>
          <input
            type="email"
            required
            className="rounded-md border border-slate-300 px-3 py-2"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </label>
        <button type="submit" className="w-full rounded-full bg-brand px-4 py-2 font-semibold text-white">
          Send magic link
        </button>
        {message && <p className="text-sm text-supportive">{message}</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}
      </form>
    </div>
  );
}
