# UX Wireframe Notes

## Public Intake Flow
1. **Step indicator header** – progress bubbles labeled 1–3 for About You, Pregnancy Journey, Consents.
2. **Card-style sections** – each step uses vertically stacked cards with large labels, 16px minimum touch targets, bilingual microcopy.
3. **Action row** – Back/Next or Submit buttons pinned below the form, full-width on mobile.

### Tailwind Snippet
```tsx
<div className="mx-auto max-w-3xl px-4 py-10">
  <ol className="flex items-center gap-2" aria-label="Intake steps">
    {steps.map((step) => (
      <li key={step.id} className="flex flex-1 items-center gap-2">
        <span className={clsx('flex h-8 w-8 items-center justify-center rounded-full', current >= step.id ? 'bg-brand text-white' : 'bg-slate-200 text-slate-600')}>
          {step.id}
        </span>
        <span className="text-sm text-slate-700">{step.title}</span>
      </li>
    ))}
  </ol>
</div>
```

## Doula Portal Dashboard
- **Hero header** summarizing active families with CTA to unmatched queue.
- **Client cards** containing Stage, ZIP, Language, Last Update with “View details” button.

### Tailwind Snippet
```tsx
<article className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-slate-200">
  <header className="flex items-center justify-between">
    <div>
      <h2 className="text-xl font-semibold text-brand-dark">{clientName}</h2>
      <p className="text-sm text-slate-600">{stage} · {zip} · {language}</p>
    </div>
    <ClaimButton clientId={clientId} matches={matches} />
  </header>
</article>
```

## Admin Settings
- Single-column form with weight sliders/numbers and success toast.
- Summary text reminding admin of fairness guardrails.

### Tailwind Snippet
```tsx
<form className="mt-6 space-y-6">
  <label className="flex flex-col gap-1 text-sm">
    <span className="capitalize">distanceWeight</span>
    <input type="number" min={0} max={1} step="0.05" className="rounded-md border border-slate-300 px-3 py-2" />
  </label>
  <button className="rounded-full bg-brand px-4 py-2 font-semibold text-white">Save changes</button>
</form>
```
