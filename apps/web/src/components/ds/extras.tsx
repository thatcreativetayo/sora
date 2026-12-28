import type { ReactNode } from 'react';
import { Badge, Switch, panelClass } from './core';

export function Avatars({ names }: { names: string[] }) {
  return (
    <div className="flex -space-x-2">
      {names.map((n) => (
        <span
          key={n}
          role="img"
          aria-label={n}
          title={n}
          className="grid size-9 place-items-center rounded-full border-2 border-surface bg-sunken text-xs font-semibold text-ink"
        >
          {n
            .split(' ')
            .map((w) => w[0])
            .join('')}
        </span>
      ))}
    </div>
  );
}

export function Alert({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      role="status"
      className="rounded-control border border-control bg-sunken p-3 text-sm text-ink"
    >
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  );
}

export function Metrics({ items }: { items: [string, string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="text-3xl font-semibold tabular-nums text-ink">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function BarChart({ title, data }: { title: string; data: [string, number][] }) {
  const max = Math.max(1, ...data.map(([, v]) => v));
  return (
    <figure className="text-sm">
      <figcaption className="mb-3 font-semibold text-ink">{title}</figcaption>
      {data.map(([label, v]) => (
        <div key={label} className="mb-2 flex items-center gap-3">
          <span className="w-10 text-muted">{label}</span>
          <span className="flex-1">
            <span
              className="block h-3 rounded-full bg-accent"
              style={{ width: `${(v / max) * 100}%` }}
            />
          </span>
          <span className="w-6 text-right tabular-nums text-ink">{v}</span>
        </div>
      ))}
    </figure>
  );
}

export function AudioPlayer({ label, src }: { label: string; src?: string }) {
  return (
    <div className="text-sm">
      <p className="mb-2 font-medium text-ink">{label}</p>
      {src ? (
        <audio controls preload="none" src={src} className="w-full" />
      ) : (
        <p className="text-muted">No audio available yet.</p>
      )}
    </div>
  );
}

export function BusinessHours() {
  return (
    <fieldset className="text-sm text-ink">
      <legend className="font-semibold">Business hours</legend>
      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(
        (day, i) => (
          <div key={day} className="mt-2 grid grid-cols-[6rem_1fr_1fr] items-center gap-2">
            <span>{day}</span>
            <input
              type="time"
              name={`${day}-opens`}
              aria-label={`${day} opens`}
              defaultValue={i < 5 ? '09:00' : ''}
              className="mt-0 min-h-11 w-full rounded-control border border-control bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50"
            />
            <input
              type="time"
              name={`${day}-closes`}
              aria-label={`${day} closes`}
              defaultValue={i < 5 ? '17:00' : ''}
              className="mt-0 min-h-11 w-full rounded-control border border-control bg-surface px-3 py-2 text-sm text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50"
            />
          </div>
        ),
      )}
      <p className="mt-2 text-muted">Leave both empty for closed days.</p>
    </fieldset>
  );
}

export function PhoneNumber({ number, connected }: { number: string; connected: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span className="font-medium tabular-nums text-ink">{number}</span>
      <Badge tone={connected ? 'active' : 'idle'}>
        {connected ? 'Connected' : 'Not connected'}
      </Badge>
    </div>
  );
}

export function Handoff({ to }: { to: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-ink">
      <Badge tone="pending">Handoff</Badge>Passed to {to}
    </div>
  );
}

export function RequestSummary({
  name,
  request,
  kind,
}: {
  name: string;
  request: string;
  kind: 'Lead' | 'Booking request';
}) {
  return (
    <article className={`${panelClass} text-sm`}>
      <h3 className="font-semibold text-ink">{name}</h3>
      <p className="my-2 text-muted">{request}</p>
      <Badge tone="pending">{kind === 'Lead' ? 'Follow-up needed' : 'Booking not confirmed'}</Badge>
    </article>
  );
}

export function VoicePreview() {
  return (
    <div className="space-y-3">
      <Switch label="Allow caller interruptions" defaultChecked />
      <AudioPlayer label="Voice preview" />
    </div>
  );
}
