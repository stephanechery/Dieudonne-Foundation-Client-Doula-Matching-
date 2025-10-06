'use client';

import { useTransition, useState } from 'react';

type ClaimAction = 'claim' | 'release';

interface ClaimButtonProps {
  clientId: string;
  action?: ClaimAction;
  label?: string;
}

export default function ClaimButton({ clientId, action = 'claim', label }: ClaimButtonProps) {
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState('');

  async function handleAction() {
    setFeedback('');
    const promptMessage =
      action === 'claim'
        ? 'Claim this client and notify the coordinator?'
        : 'Release this client back to the queue?';
    if (!window.confirm(promptMessage)) {
      return;
    }

    startTransition(async () => {
      const response = await fetch('/api/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId, action })
      });
      if (response.ok) {
        setFeedback(action === 'claim' ? 'Client claimed. Thank you!' : 'Client released.');
        window.location.reload();
      } else {
        setFeedback('We could not update this client. Please try again.');
      }
    });
  }

  return (
    <div className="text-right">
      <button
        onClick={handleAction}
        className={`rounded-full px-4 py-2 text-sm font-semibold text-white disabled:opacity-50 ${
          action === 'claim' ? 'bg-brand' : 'bg-slate-500'
        }`}
        disabled={isPending}
      >
        {isPending ? (action === 'claim' ? 'Claiming…' : 'Releasing…') : label ?? (action === 'claim' ? 'Claim client' : 'Release client')}
      </button>
      {feedback && <p className="mt-1 text-xs text-supportive">{feedback}</p>}
    </div>
  );
}
