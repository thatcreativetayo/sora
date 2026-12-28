import { Badge, type Tone, panelClass } from './core';

export function AgentCard({
  name,
  purpose,
  status,
}: {
  name: string;
  purpose: string;
  status: 'Published' | 'Draft';
}) {
  return (
    <article className={panelClass}>
      <div className="flex items-center justify-between gap-3">
        <h3 className="font-semibold text-ink">{name}</h3>
        <Badge tone={status === 'Published' ? 'active' : 'idle'}>{status}</Badge>
      </div>
      <p className="mt-2 text-sm text-muted">{purpose}</p>
    </article>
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
  return (
    <div className="text-sm">
      <div className="flex justify-between gap-3">
        <span className="font-medium text-ink">{name}</span>
        <span className="text-muted">{progress < 100 ? 'Processing' : 'Indexed'}</span>
      </div>
      <progress
        value={progress}
        max={100}
        aria-label={`${name} indexing`}
        className="mt-2 h-1.5 w-full appearance-none overflow-hidden rounded-full bg-sunken [&::-webkit-progress-bar]:rounded-full [&::-webkit-progress-bar]:bg-sunken [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-accent [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-accent"
      />
    </div>
  );
}
