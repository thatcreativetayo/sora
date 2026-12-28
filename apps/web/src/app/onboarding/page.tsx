'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button, panelClass, TextField } from '@/components/ds/core';
import { Select } from '@/components/ds/forms';

type BusinessType = 'store' | 'hospitality';

const industries: Record<BusinessType, string[]> = {
  store: ['Retail', 'Grocery', 'Fashion', 'Electronics', 'Home goods', 'Other'],
  hospitality: [
    'Hotel',
    'Restaurant',
    'Airport',
    'Event venue',
    'Coworking',
    'Travel',
    'Other',
  ],
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function OnboardingPage() {
  const router = useRouter();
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
        throw new Error(\n          result.error?.message ?? 'We could not create your workspace.',\n        );
      }

      window.localStorage.setItem('sora:workspace', result.workspace.id);
      router.replace('/overview');
    } catch (caught) {
      setError(
        caught instanceof Error
          ? caught.message
          : 'Something went wrong. Please try again.',
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col justify-center px-5 py-12">
      <a href="/" className="mb-10 text-sm font-semibold text-ink">
        Sora
      </a>
      <div className="max-w-xl">
        <p className="text-sm text-muted">Workspace setup · 1 of 1</p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-ink">
          What kind of business are we setting up?
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Sora adapts its tools and call workflows to how your business operates. You can
          configure the details later.
        </p>
      </div>

      <form onSubmit={createWorkspace} className="mt-8 space-y-6">
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={businessType === 'store'}
            onClick={() => chooseBusinessType('store')}
            className={`${panelClass} text-left transition-colors ${
              businessType === 'store'
                ? 'border-accent/50 bg-accent/5'
                : 'hover:bg-sunken'
            }`}
          >
            <span className="text-sm font-semibold text-ink">Store</span>
            <span className="mt-2 block text-sm leading-5 text-muted">
              Products, orders, delivery and pickup.
            </span>
          </button>
          <button
            type="button"
            aria-pressed={businessType === 'hospitality'}
            onClick={() => chooseBusinessType('hospitality')}
            className={`${panelClass} text-left transition-colors ${
              businessType === 'hospitality'
                ? 'border-accent/50 bg-accent/5'
                : 'hover:bg-sunken'
            }`}
          >
            <span className="text-sm font-semibold text-ink">Hospitality</span>
            <span className="mt-2 block text-sm leading-5 text-muted">
              Rooms, tables, services and reservations.
            </span>
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Business name"
            placeholder="Northstar"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            minLength={2}
            maxLength={120}
          />
          <Select
            label="Industry"
            options={industries[businessType]}
            value={industry}
            onChange={(event) => setIndustry(event.target.value)}
          />
          <TextField
            label="Timezone"
            value={timezone}
            onChange={(event) => setTimezone(event.target.value)}
            required
          />
          <TextField
            label="Contact email"
            type="email"
            placeholder="hello@business.com"
            value={contactEmail}
            onChange={(event) => setContactEmail(event.target.value)}
          />
          <TextField
            label="Phone number"
            type="tel"
            placeholder="+1 555 000 0000"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
          <TextField
            label="Business address"
            placeholder="Street, city"
            value={address}
            onChange={(event) => setAddress(event.target.value)}
          />
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-control border border-control bg-sunken p-3 text-sm text-ink"
          >
            {error}
          </p>
        )}

        <div className="flex items-center justify-between gap-4">
          <p className="max-w-sm text-xs leading-5 text-muted">
            You can add products, resource tiers, availability and call-handling rules next.
          </p>
          <Button
            type="submit"
            loading={loading}
            disabled={!name.trim() || !timezone.trim()}
          >
            Create workspace
          </Button>
        </div>
      </form>
    </main>
  );
}
