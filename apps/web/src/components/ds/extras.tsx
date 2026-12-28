'use client';
import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Badge, Switch, panelClass } from './core';
import { FAST, QUICK, SPRING_SOFT, useFinePointer } from '../motion';

export function Avatars({ names }: { names: string[] }) {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  return (
    <motion.div
      className="flex -space-x-2"
      initial="rest"
      animate="rest"
      whileHover={fine ? 'hover' : undefined}
    >
      {names.map((n) => (
        <motion.span
          key={n}
          role="img"
          aria-label={n}
          title={n}
          variants={{
            rest: { y: 0, scale: 1 },
            hover: { y: reduce ? 0 : -3, scale: reduce ? 1 : 1.05 },
          }}
          transition={SPRING_SOFT}
          className="grid size-9 place-items-center rounded-full border-2 border-surface bg-sunken text-xs font-semibold text-ink"
        >
          {n
            .split(' ')
            .map((w) => w[0])
            .join('')}
        </motion.span>
      ))}
    </motion.div>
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
  const reduce = useReducedMotion();
  return (
    <figure className="text-sm">
      <figcaption className="mb-3 font-semibold text-ink">{title}</figcaption>
      {data.map(([label, v], i) => (
        <div key={label} className="mb-2 flex items-center gap-3">
          <span className="w-10 text-muted">{label}</span>
          <span className="flex-1">
            <motion.span
              className="block h-3 origin-left rounded-full bg-accent"
              style={{ width: `${(v / max) * 100}%` }}
              initial={reduce ? false : { scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ ...QUICK, delay: reduce ? 0 : i * 0.05 }}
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
  const fine = useFinePointer();
  const timeClass =
    'mt-0 min-h-11 w-full rounded-control border border-control bg-surface px-3 py-2 text-sm text-ink transition-[border-color,background-color] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50';
  return (
    <fieldset className="text-sm text-ink">
      <legend className="font-semibold">Business hours</legend>
      {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(
        (day, i) => (
          <div key={day} className="mt-2 grid grid-cols-[6rem_1fr_1fr] items-center gap-2">
            <span>{day}</span>
            {(['opens', 'closes'] as const).map((kind) => (
              <motion.input
                key={kind}
                type="time"
                name={`${day}-${kind}`}
                aria-label={`${day} ${kind}`}
                defaultValue={i < 5 ? '09:00' : ''}
                className={timeClass}
                whileHover={fine ? { y: -0.5 } : undefined}
                whileFocus={{ y: -1 }}
                transition={FAST}
              />
            ))}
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
  const fine = useFinePointer();
  return (
    <motion.article
      whileHover={fine ? { y: -2 } : undefined}
      transition={SPRING_SOFT}
      className={`${panelClass} text-sm`}
    >
      <h3 className="font-semibold text-ink">{name}</h3>
      <p className="my-2 text-muted">{request}</p>
      <Badge tone="pending">{kind === 'Lead' ? 'Follow-up needed' : 'Booking not confirmed'}</Badge>
    </motion.article>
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
