'use client';
import { motion, useReducedMotion } from 'framer-motion';
import { Badge, type Tone, panelClass } from './core';
import { QUICK, SPRING_SOFT, useFinePointer } from '../motion';

export function AgentCard({
  name,
  purpose,
  status,
}: {
  name: string;
  purpose: string;
  status: 'Published' | 'Draft';
}) {
  const fine = useFinePointer();
  return (
    <motion.article
      whileHover={fine ? { y: -2 } : undefined}
      transition={SPRING_SOFT}
      className={panelClass}
    >
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-ink">{name}</h3>
        <Badge tone={status === 'Published' ? 'active' : 'idle'}>{status}</Badge>
      </div>
      <p className="mt-2 text-sm text-muted">{purpose}</p>
    </motion.article>
  );
}

const outcomes: Record<string, Tone> = {
  'Lead captured': 'active',
  'Booking requested': 'pending',
  Escalated: 'pending',
  Unresolved: 'problem',
};

export function CallOutcome({ outcome }: { outcome: string }) {
  return <Badge tone={outcomes[outcome] ?? 'idle'}>{outcome}</Badge>;
}

export function Transcript({ turns }: { turns: { speaker: 'Agent' | 'Caller'; text: string }[] }) {
  return (
    <ol className="space-y-3 text-sm text-ink">
      {turns.map((turn, i) => (
        <li
          key={i}
          className={`max-w-[85%] rounded-panel p-3 ${turn.speaker === 'Agent' ? 'bg-sunken' : 'ml-auto border border-line bg-surface'}`}
        >
          <span className="block text-xs text-muted">{turn.speaker}</span>
          {turn.text}
        </li>
      ))}
    </ol>
  );
}

export function KnowledgeItem({ name, progress }: { name: string; progress: number }) {
  const reduce = useReducedMotion();
  const value = Math.min(100, Math.max(0, progress));
  return (
    <div className="text-sm">
      <div className="flex justify-between gap-3">
        <span className="font-medium text-ink">{name}</span>
        <span className="text-muted">{progress < 100 ? 'Processing' : 'Indexed'}</span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-label={`${name} indexing`}
        className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sunken"
      >
        <motion.span
          className="block h-full origin-left rounded-full bg-accent"
          initial={reduce ? false : { scaleX: 0 }}
          animate={{ scaleX: value / 100 }}
          transition={QUICK}
        />
      </div>
    </div>
  );
}
