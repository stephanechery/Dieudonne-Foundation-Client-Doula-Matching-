'use client';

import { FormEvent, useState } from 'react';
import { intakeSchema, IntakeFormValues } from '../../../lib/validators/intake';
import { useRouter } from 'next/navigation';
import { useI18n } from '../../../lib/i18n-context';

const steps: Array<{ id: number; title: string }> = [
  { id: 1, title: 'About you' },
  { id: 2, title: 'Pregnancy journey' },
  { id: 3, title: 'Consents' }
];

const defaultValues: IntakeFormValues = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  preferredLanguage: 'English',
  zip: '',
  stage: 'prenatal',
  dueDate: '',
  riskFlags: [],
  supportNeeds: [],
  consentShare: false,
  notes: ''
};

export default function IntakePage() {
  const router = useRouter();
  const { t, locale } = useI18n();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState<IntakeFormValues>(defaultValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  function updateField<K extends keyof IntakeFormValues>(key: K, value: IntakeFormValues[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  const handleNext = () => setStep((prev) => Math.min(prev + 1, steps.length));
  const handleBack = () => setStep((prev) => Math.max(prev - 1, 1));

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = intakeSchema.safeParse(form);
    if (!parsed.success) {
      const formErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const path = issue.path.join('.') ?? 'form';
        formErrors[path] = issue.message;
      });
      setErrors(formErrors);
      setStep(1);
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/intake', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(parsed.data)
      });
      if (!response.ok) {
        throw new Error('Failed to submit intake');
      }
      router.push('/success');
    } catch (error) {
      setErrors({ form: 'We could not save your information. Please try again or call us.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-10">
      <div>
        <p className="text-sm uppercase tracking-wide text-brand-dark">EQuiMama intake</p>
        <h1 className="text-3xl font-semibold text-brand">{t('intake_title')[locale]}</h1>
        <p className="mt-2 text-slate-600">{t('intake_subtitle')[locale]}</p>
      </div>
      <ol className="flex items-center justify-between gap-2" aria-label="Intake steps">
        {steps.map((item) => (
          <li key={item.id} className="flex flex-1 items-center gap-2">
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
                step >= item.id ? 'bg-brand text-white' : 'bg-slate-200 text-slate-600'
              }`}
            >
              {item.id}
            </span>
            <span className="text-sm text-slate-700">{item.title}</span>
          </li>
        ))}
      </ol>
      <form onSubmit={handleSubmit} className="space-y-6" noValidate>
        {errors.form && <p className="rounded-md bg-red-100 p-3 text-sm text-red-700">{errors.form}</p>}
        {step === 1 && (
          <fieldset className="space-y-4">
            <legend className="text-lg font-semibold text-brand-dark">Contact</legend>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm">
                <span>First name *</span>
                <input
                  required
                  type="text"
                  className="rounded-md border border-slate-300 px-3 py-2"
                  value={form.firstName}
                  onChange={(event) => updateField('firstName', event.target.value)}
                />
                {errors.firstName && <span className="text-xs text-red-600">{errors.firstName}</span>}
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span>Last name *</span>
                <input
                  required
                  type="text"
                  className="rounded-md border border-slate-300 px-3 py-2"
                  value={form.lastName}
                  onChange={(event) => updateField('lastName', event.target.value)}
                />
                {errors.lastName && <span className="text-xs text-red-600">{errors.lastName}</span>}
              </label>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="flex flex-col gap-1 text-sm">
                <span>Email *</span>
                <input
                  required
                  type="email"
                  className="rounded-md border border-slate-300 px-3 py-2"
                  value={form.email}
                  onChange={(event) => updateField('email', event.target.value)}
                />
                {errors.email && <span className="text-xs text-red-600">{errors.email}</span>}
              </label>
              <label className="flex flex-col gap-1 text-sm">
                <span>Phone *</span>
                <input
                  required
                  type="tel"
                  className="rounded-md border border-slate-300 px-3 py-2"
                  value={form.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                />
                {errors.phone && <span className="text-xs text-red-600">{errors.phone}</span>}
              </label>
            </div>
            <label className="flex flex-col gap-1 text-sm">
              <span>Preferred language *</span>
              <select
                className="rounded-md border border-slate-300 px-3 py-2"
                value={form.preferredLanguage}
                onChange={(event) => updateField('preferredLanguage', event.target.value as IntakeFormValues['preferredLanguage'])}
              >
                <option>English</option>
                <option>Haitian Creole</option>
                <option>Spanish</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span>ZIP code *</span>
              <input
                required
                inputMode="numeric"
                pattern="[0-9]{5}"
                className="rounded-md border border-slate-300 px-3 py-2"
                value={form.zip}
                onChange={(event) => updateField('zip', event.target.value)}
              />
              {errors.zip && <span className="text-xs text-red-600">{errors.zip}</span>}
            </label>
          </fieldset>
        )}

        {step === 2 && (
          <fieldset className="space-y-4">
            <legend className="text-lg font-semibold text-brand-dark">Pregnancy journey</legend>
            <label className="flex flex-col gap-1 text-sm">
              <span>What stage are you in? *</span>
              <select
                className="rounded-md border border-slate-300 px-3 py-2"
                value={form.stage}
                onChange={(event) => updateField('stage', event.target.value as IntakeFormValues['stage'])}
              >
                <option value="prenatal">Prenatal</option>
                <option value="labor">Labor and birth</option>
                <option value="postpartum">Postpartum</option>
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm">
              <span>Estimated due date</span>
              <input
                type="date"
                className="rounded-md border border-slate-300 px-3 py-2"
                value={form.dueDate}
                onChange={(event) => updateField('dueDate', event.target.value)}
              />
            </label>
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-brand-dark">Support priorities</legend>
              <div className="grid gap-2 md:grid-cols-2">
                {['Birth planning', 'Lactation', 'Postpartum care', 'Advocacy', 'Loss support'].map((need) => (
                  <label key={need} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.supportNeeds.includes(need)}
                      onChange={(event) => {
                        if (event.target.checked) {
                          updateField('supportNeeds', [...form.supportNeeds, need]);
                        } else {
                          updateField(
                            'supportNeeds',
                            form.supportNeeds.filter((value) => value !== need)
                          );
                        }
                      }}
                    />
                    <span>{need}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="space-y-2">
              <legend className="text-sm font-semibold text-brand-dark">Any risk considerations?</legend>
              <div className="grid gap-2 md:grid-cols-2">
                {['High blood pressure', 'Diabetes', 'Teen parent', 'First birth', 'Previous cesarean'].map((flag) => (
                  <label key={flag} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={form.riskFlags.includes(flag)}
                      onChange={(event) => {
                        if (event.target.checked) {
                          updateField('riskFlags', [...form.riskFlags, flag]);
                        } else {
                          updateField(
                            'riskFlags',
                            form.riskFlags.filter((value) => value !== flag)
                          );
                        }
                      }}
                    />
                    <span>{flag}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <label className="flex flex-col gap-1 text-sm">
              <span>Anything else you would like us to know?</span>
              <textarea
                className="min-h-[120px] rounded-md border border-slate-300 px-3 py-2"
                value={form.notes}
                onChange={(event) => updateField('notes', event.target.value)}
              />
            </label>
          </fieldset>
        )}

        {step === 3 && (
          <fieldset className="space-y-4">
            <legend className="text-lg font-semibold text-brand-dark">Consent and privacy</legend>
            <p className="text-sm text-slate-600">
              We keep your information private and share only with doulas who may support you. Please confirm you consent to
              us storing these details.
            </p>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={form.consentShare}
                onChange={(event) => updateField('consentShare', event.target.checked)}
                required
              />
              <span>{t('intake_consent')[locale]}</span>
            </label>
          </fieldset>
        )}

        <div className="flex items-center justify-between border-t border-slate-200 pt-6">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 1}
            className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 disabled:opacity-50"
          >
            Back
          </button>
          {step < steps.length ? (
            <button
              type="button"
              onClick={handleNext}
              className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white"
            >
              Next
            </button>
          ) : (
            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-brand px-6 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              {submitting ? 'Submitting…' : 'Submit intake'}
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
