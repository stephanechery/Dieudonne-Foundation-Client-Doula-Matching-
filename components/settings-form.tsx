'use client';

import { useState } from 'react';

interface SystemSetting {
  id: string;
  key: string;
  value: string;
}

interface SettingsFormProps {
  initialSettings: SystemSetting[];
}

export default function SettingsForm({ initialSettings }: SettingsFormProps) {
  const weightKeys = ['distanceWeight', 'languageWeight', 'experienceWeight', 'capacityWeight'];
  const initial = Object.fromEntries(initialSettings.map((setting) => [setting.key, setting.value]));
  const [form, setForm] = useState<Record<string, string>>(initial);
  const [message, setMessage] = useState('');

  function update(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage('');
    const response = await fetch('/api/match/recompute', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ weights: Object.fromEntries(Object.entries(form).map(([key, value]) => [key, Number(value)])) })
    });
    if (response.ok) {
      setMessage('Weights updated. Matches will refresh shortly.');
    } else {
      setMessage('We could not save the changes. Please try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mt-6 space-y-6">
      <fieldset className="space-y-4">
        <legend className="text-lg font-semibold text-brand-dark">Weight configuration</legend>
        {weightKeys.map((key) => (
          <label key={key} className="flex flex-col gap-1 text-sm">
            <span className="capitalize">{key}</span>
            <input
              type="number"
              min={0}
              max={1}
              step="0.05"
              value={form[key] ?? ''}
              onChange={(event) => update(key, event.target.value)}
              className="rounded-md border border-slate-300 px-3 py-2"
            />
          </label>
        ))}
      </fieldset>
      <button type="submit" className="rounded-full bg-brand px-4 py-2 font-semibold text-white">
        Save changes
      </button>
      {message && <p className="text-sm text-supportive">{message}</p>}
    </form>
  );
}
