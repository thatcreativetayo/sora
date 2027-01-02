'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button, TextField } from '@/components/ds/core';
import { Select } from '@/components/ds/forms';
import { api, AuthShell, apiUrl, FormError } from '@/components/auth-shell';

type BusinessType = 'store' | 'hospitality';

const industries: Record<BusinessType, string[]> = {
  store: ['Retail', 'Grocery', 'Fashion', 'Electronics', 'Home goods', 'Other'],
  hospitality: ['Hotel', 'Restaurant', 'Airport', 'Event venue', 'Coworking', 'Travel', 'Other'],
};

const steps = ['Choose your business type', 'Name your business', 'Add contact details'];
const types: [BusinessType, string, string][] = [
  ['store', 'Store', 'Products, orders, delivery and pickup.'],
  ['hospitality', 'Hospitality', 'Rooms, tables and reservations.'],
];

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  useEffect(() => {
    api('/v1/auth/me').catch((e) => e.status === 401 && router.replace('/login'));
  }, [router]);
  const [businessType, setBusinessType] = useState<BusinessType>('store');
  const [name, setName] = useState('');
  const [industry, setIndustry] = useState('Retail');
  const [timezone, setTimezone] = useState(
    () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
  );
  const [contactEmail, setContactEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  function chooseBusinessType(type: BusinessType) {
    setBusinessType(type);
    setIndustry(industries[type][0]!);
  }

  async function createWorkspace(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${apiUrl}/v1/workspaces`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name,
          businessType,
          industry: industry.toLowerCase(),
          timezone,
          contactEmail: contactEmail || undefined,
          phone: phone || undefined,
          address: address || undefined,
        }),
      });
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error?.message ?? 'We could not create your workspace.');
      }

      window.localStorage.setItem('sora:workspace', result.workspace.id);
      router.replace('/overview');
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : 'Something went wrong. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    if (step === steps.length - 1) return void createWorkspace(event);
    event.preventDefault();
    setStep(step + 1);
  }

  return (
    <AuthShell title={steps[step]!}>
      <p role="status" className="-mt-6 mb-6 text-sm text-muted">
        Step {step + 1} of {steps.length}
      </p>
      <form onSubmit={submit} className="space-y-4">
        {step === 0 && (
          <fieldset className="divide-y divide-line">
            <legend className="sr-only">Business type</legend>
            {types.map(([value, label, detail]) => (
              <label key={value} className="flex cursor-pointer gap-3 py-4">
                <input
                  type="radio"
                  name="type"
                  className="mt-1 size-4 accent-accent"
                  checked={businessType === value}
                  onChange={() => chooseBusinessType(value)}
                />
                <span>
                  <span className="block font-medium">{label}</span>
                  <span className="text-sm text-muted">{detail}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
        {step === 1 && (
          <>
            <TextField
              key="name"
              label="Business name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              minLength={2}
              maxLength={120}
            />
            <Select
              label="Industry"
              options={industries[businessType]}
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
            />
            <TextField
              key="timezone"
              label="Timezone"
              value={timezone}
              onChange={(e) => setTimezone(e.target.value)}
              required
            />
          </>
        )}
        {step === 2 && (
          <>
            <p className="text-sm text-muted">Optional. Your agent can share these with callers.</p>
            <TextField
              key="email"
              label="Contact email"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
            />
            <TextField
              key="phone"
              label="Phone number"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            <TextField
              key="address"
              label="Business address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
          </>
        )}
        <FormError>{error}</FormError>
        <div className="flex justify-between gap-3 pt-4">
          {step > 0 ? (
            <Button variant="secondary" onClick={() => setStep(step - 1)}>
              Back
            </Button>
          ) : (
            <span />
          )}
          <Button type="submit" loading={loading}>
            {step === steps.length - 1 ? 'Create workspace' : 'Continue'}
          </Button>
        </div>
      </form>
    </AuthShell>
  );
}
