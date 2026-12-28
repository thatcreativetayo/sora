'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { ThemeSwitch } from '@/components/theme-toggle';
import { Button, EmptyState, panelClass, TextField } from '@/components/ds/core';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

type Business = {
  id: string;
  name: string;
  businessType: 'store' | 'hospitality';
  industry: string;
  timezone: string;
  contactEmail: string;
  phone: string;
  address: string;
};

export default function Settings() {
  const [workspaceId, setWorkspaceId] = useState('');
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const id = window.localStorage.getItem('sora:workspace') ?? '';
    setWorkspaceId(id);
    if (!id) {
      setLoading(false);
      return;
    }

    void (async () => {
      try {
        const response = await fetch(`${apiUrl}/v1/workspaces/${id}`, {
          credentials: 'include',
        });
        const result = await response.json();
        if (!response.ok) {
          throw new Error(result.error?.message ?? 'Could not load business settings.');
        }
        setBusiness(result.workspace);
      } catch (caught) {
        setError(caught instanceof Error ? caught.message : 'Could not load settings.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function saveBusiness(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!workspaceId || !business) return;
    setSaving(true);
    setError('');
    setSaved(false);

    try {
      const response = await fetch(`${apiUrl}/v1/workspaces/${workspaceId}`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: business.name,
          industry: business.industry,
          timezone: business.timezone,
          contactEmail: business.contactEmail || null,
          phone: business.phone || null,
          address: business.address || null,
        }),
      });
      const result = await response.json();
      if (!response.ok) {
        throw new Error(result.error?.message ?? 'Could not save business settings.');
      }
      setBusiness(result.workspace);
      setSaved(true);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save settings.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Settings</h1>
      <section className={`${panelClass} mt-6 max-w-xl`}>
        <h2 className="font-semibold text-ink">Appearance</h2>
        <p className="mt-1 mb-3 text-sm text-muted">Choose how Sora looks in this browser.</p>
        <ThemeSwitch />
      </section>

      <section className="mt-10 max-w-2xl">
        <div className="mb-4">
          <h2 className="font-semibold text-ink">Business profile</h2>
          <p className="mt-1 text-sm text-muted">
            Your business details and local operating context.
          </p>
        </div>
        {loading ? (
          <p className="text-sm text-muted">Loading business profile…</p>
        ) : !business ? (
          <EmptyState title="No business workspace selected">
            <a href="/onboarding" className="underline underline-offset-4">
              Set up your business
            </a>
          </EmptyState>
        ) : (
          <form onSubmit={saveBusiness} className={`${panelClass} space-y-4`}>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span className="rounded-full bg-sunken px-2.5 py-1 capitalize">
                {business.businessType}
              </span>
              <span>·</span>
              <span>{business.industry}</span>
            </div>
            <TextField
              label="Business name"
              value={business.name}
              onChange={(event) => setBusiness({ ...business, name: event.target.value })}
              required
            />
            <TextField
              label="Industry"
              value={business.industry}
              onChange={(event) => setBusiness({ ...business, industry: event.target.value })}
              required
            />
            <TextField
              label="Timezone"
              value={business.timezone}
              onChange={(event) => setBusiness({ ...business, timezone: event.target.value })}
              required
            />
            <TextField
              label="Contact email"
              type="email"
              value={business.contactEmail}
              onChange={(event) => setBusiness({ ...business, contactEmail: event.target.value })}
            />
            <TextField
              label="Phone number"
              type="tel"
              value={business.phone}
              onChange={(event) => setBusiness({ ...business, phone: event.target.value })}
            />
            <TextField
              label="Business address"
              value={business.address}
              onChange={(event) => setBusiness({ ...business, address: event.target.value })}
            />
            {error && (
              <p
                role="alert"
                className="rounded-control border border-control bg-sunken p-3 text-sm text-ink"
              >
                {error}
              </p>
            )}
            {saved && (
              <p role="status" className="text-sm text-muted">
                Business profile saved.
              </p>
            )}
            <div className="flex justify-end">
              <Button type="submit" loading={saving}>
                Save changes
              </Button>
            </div>
          </form>
        )}
      </section>
    </>
  );
}
