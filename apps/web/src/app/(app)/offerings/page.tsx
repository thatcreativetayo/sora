'use client';

import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { Button, EmptyState, panelClass, TextField } from '@/components/ds/core';
import { Select, Textarea } from '@/components/ds/forms';

type Offering = {
  _id: string;
  kind: 'product' | 'resource' | 'service';
  name: string;
  category?: string;
  description?: string;
  price?: { amount: number; currency: string; unit: string };
  tiers: {
    _id?: string;
    name: string;
    capacity?: number;
    quantity?: number;
    price?: { amount: number; currency: string; unit: string };
    features?: string[];
    rules?: string[];
  }[];
};

type TierDraft = {
  name: string;
  price: string;
  capacity: string;
  features: string;
  rules: string;
};

const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function OfferingsPage() {
  const [workspaceId, setWorkspaceId] = useState('');
  const [items, setItems] = useState<Offering[]>([]);
  const [kind, setKind] = useState('product');
  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [currency, setCurrency] = useState('USD');
  const [quantity, setQuantity] = useState('');
  const [capacity, setCapacity] = useState('');
  const [fulfillment, setFulfillment] = useState('delivery');
  const [tiers, setTiers] = useState<TierDraft[]>([]);
  const [scheduleEnabled, setScheduleEnabled] = useState(false);
  const [scheduleDay, setScheduleDay] = useState('Monday');
  const [scheduleStart, setScheduleStart] = useState('09:00');
  const [scheduleEnd, setScheduleEnd] = useState('17:00');
  const [blackoutDates, setBlackoutDates] = useState('');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async (id: string) => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/v1/workspaces/${id}/offerings`, {
        credentials: 'include',
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'Could not load catalogue.');
      setItems(result.offerings);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not load catalogue.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const id = window.localStorage.getItem('sora:workspace') ?? '';
    setWorkspaceId(id);
    if (id) void load(id);
  }, [load]);

  function addTier() {
    setTiers((current) => [
      ...current,
      { name: '', price: '', capacity: '', features: '', rules: '' },
    ]);
  }

  function updateTier(index: number, field: keyof TierDraft, value: string) {
    setTiers((current) =>
      current.map((tier, i) => (i === index ? { ...tier, [field]: value } : tier)),
    );
  }

  async function createOffering(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!workspaceId) return;
    setError('');
    setSaving(true);
    try {
      const body = {
        kind,
        name,
        category: category || undefined,
        description: description || undefined,
        price: price ? { amount: Number(price), currency, unit: 'each' } : undefined,
        quantity: quantity ? Number(quantity) : undefined,
        capacity: capacity ? Number(capacity) : undefined,
        fulfillmentMethods: kind === 'product' ? [fulfillment] : [],
        availability: scheduleEnabled
          ? {
              timezone: 'UTC',
              windows: [
                {
                  day: days.indexOf(scheduleDay),
                  start: scheduleStart,
                  end: scheduleEnd,
                },
              ],
              blackoutDates: blackoutDates
                .split(',')
                .map((date) => date.trim())
                .filter(Boolean),
            }
          : undefined,
        tiers: tiers
          .filter((tier) => tier.name.trim())
          .map((tier) => ({
            name: tier.name,
            capacity: tier.capacity ? Number(tier.capacity) : undefined,
            price: tier.price
              ? { amount: Number(tier.price), currency, unit: 'each' }
              : undefined,
            features: tier.features
              .split(',')
              .map((feature) => feature.trim())
              .filter(Boolean),
            rules: tier.rules
              .split(',')
              .map((rule) => rule.trim())
              .filter(Boolean),
          })),
      };
      const response = await fetch(`${apiUrl}/v1/workspaces/${workspaceId}/offerings`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'Could not save offering.');
      setItems((current) => [result.offering, ...current]);
      setName('');
      setCategory('');
      setDescription('');
      setPrice('');
      setQuantity('');
      setCapacity('');
      setTiers([]);
      setScheduleEnabled(false);
      setBlackoutDates('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save offering.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <div className="mb-8">
        <p className="text-sm text-muted">Business configuration</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-ink">Catalogue</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Configure what customers can buy, reserve or request. Use products for stores, and
          resources or services for hospitality. Tier names, features and rules are yours to define.
        </p>
      </div>

      {!workspaceId ? (
        <EmptyState title="Set up your business first">
          <a href="/onboarding" className="underline underline-offset-4">
            Complete business setup
          </a>
        </EmptyState>
      ) : (
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,0.85fr)]">
          <form onSubmit={createOffering} className={`${panelClass} space-y-4`}>
            <div>
              <h2 className="font-semibold text-ink">Add an offering</h2>
              <p className="mt-1 text-sm text-muted">Start with a product, resource or service.</p>
            </div>
            <Select
              label="Offering type"
              options={['product', 'resource', 'service']}
              value={kind}
              onChange={(event) => setKind(event.target.value)}
            />
            <TextField
              label="Name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <TextField
              label="Category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              placeholder="e.g. rooms, tables, electronics, transfers"
            />
            <Textarea
              label="Description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="What should the AI know about it?"
            />
            <div className="grid gap-3 sm:grid-cols-2">
              <TextField
                label="Base price"
                type="number"
                min="0"
                value={price}
                onChange={(event) => setPrice(event.target.value)}
              />
              <TextField
                label="Currency"
                value={currency}
                onChange={(event) => setCurrency(event.target.value.toUpperCase())}
                maxLength={3}
              />
              {kind === 'product' ? (
                <TextField
                  label="Quantity in stock"
                  type="number"
                  min="0"
                  value={quantity}
                  onChange={(event) => setQuantity(event.target.value)}
                />
              ) : (
                <TextField
                  label="Capacity"
                  type="number"
                  min="1"
                  value={capacity}
                  onChange={(event) => setCapacity(event.target.value)}
                />
              )}
              {kind === 'product' && (
                <Select
                  label="Fulfilment"
                  options={['delivery', 'pickup']}
                  value={fulfillment}
                  onChange={(event) => setFulfillment(event.target.value)}
                />
              )}
            </div>

            <div className="space-y-3 border-t border-line pt-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h3 className="text-sm font-medium text-ink">
                    {kind === 'product' ? 'Delivery / pickup schedule' : 'Availability schedule'}
                  </h3>
                  <p className="text-xs text-muted">
                    Optional recurring window for fulfilment, bookings or services.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setScheduleEnabled((enabled) => !enabled)}
                >
                  {scheduleEnabled ? 'Remove schedule' : 'Add schedule'}
                </Button>
              </div>
              {scheduleEnabled && (
                <div className="grid gap-3 sm:grid-cols-2">
                  <Select
                    label="Day"
                    options={days}
                    value={scheduleDay}
                    onChange={(event) => setScheduleDay(event.target.value)}
                  />
                  <TextField
                    label="Blackout dates (YYYY-MM-DD, comma-separated)"
                    value={blackoutDates}
                    onChange={(event) => setBlackoutDates(event.target.value)}
                    placeholder="2027-01-01, 2027-12-25"
                  />
                  <TextField
                    label="Available from"
                    type="time"
                    value={scheduleStart}
                    onChange={(event) => setScheduleStart(event.target.value)}
                  />
                  <TextField
                    label="Available until"
                    type="time"
                    value={scheduleEnd}
                    onChange={(event) => setScheduleEnd(event.target.value)}
                  />
                </div>
              )}
            </div>

            {kind !== 'product' && (
              <div className="space-y-3 border-t border-line pt-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h3 className="text-sm font-medium text-ink">Custom tiers</h3>
                    <p className="text-xs text-muted">
                      Set your own tier names, prices, capacities, features and rules.
                    </p>
                  </div>
                  <Button type="button" variant="secondary" onClick={addTier}>
                    Add tier
                  </Button>
                </div>
                {tiers.map((tier, index) => (
                  <div key={index} className="space-y-3 rounded-control bg-sunken p-3">
                    <div className="grid gap-2 sm:grid-cols-3">
                      <TextField
                        label="Tier name"
                        value={tier.name}
                        onChange={(event) => updateTier(index, 'name', event.target.value)}
                        placeholder="e.g. Premium"
                      />
                      <TextField
                        label="Price"
                        type="number"
                        min="0"
                        value={tier.price}
                        onChange={(event) => updateTier(index, 'price', event.target.value)}
                      />
                      <TextField
                        label="Capacity"
                        type="number"
                        min="1"
                        value={tier.capacity}
                        onChange={(event) => updateTier(index, 'capacity', event.target.value)}
                      />
                    </div>
                    <TextField
                      label="Features (comma-separated)"
                      value={tier.features}
                      onChange={(event) => updateTier(index, 'features', event.target.value)}
                      placeholder="Private lounge, Wi-Fi, priority service"
                    />
                    <TextField
                      label="Rules (comma-separated)"
                      value={tier.rules}
                      onChange={(event) => updateTier(index, 'rules', event.target.value)}
                      placeholder="Maximum 2 guests, non-refundable"
                    />
                  </div>
                ))}
              </div>
            )}
            {error && (
              <p
                role="alert"
                className="rounded-control border border-control bg-sunken p-3 text-sm text-ink"
              >
                {error}
              </p>
            )}
            <Button type="submit" loading={saving} disabled={!name.trim()} className="w-full">
              Save offering
            </Button>
          </form>

          <section>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-ink">Your offerings</h2>
              <span className="text-xs text-muted">{items.length} total</span>
            </div>
            {loading ? (
              <p className="text-sm text-muted">Loading catalogue…</p>
            ) : items.length ? (
              <div className="space-y-2">
                {items.map((item) => (
                  <article key={item._id} className={panelClass}>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-ink">{item.name}</p>
                        <p className="mt-1 text-xs capitalize text-muted">
                          {item.kind}
                          {item.category ? ` · ${item.category}` : ''}
                        </p>
                      </div>
                      <span className="text-sm tabular-nums text-ink">
                        {item.price
                          ? `${item.price.currency} ${item.price.amount}`
                          : 'Custom pricing'}
                      </span>
                    </div>
                    {item.description && (
                      <p className="mt-3 text-sm leading-5 text-muted">{item.description}</p>
                    )}
                    {item.tiers?.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.tiers.map((tier) => (
                          <span
                            key={tier._id ?? tier.name}
                            className="rounded-full bg-sunken px-2.5 py-1 text-xs text-muted"
                          >
                            {tier.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState title="Nothing here yet">
                Add your first product, resource or service.
              </EmptyState>
            )}
          </section>
        </div>
      )}
    </>
  );
}
