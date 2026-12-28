'use client';
import { useRef } from 'react';
import {
  Badge,
  Button,
  buttonClass,
  EmptyState,
  panelClass,
  Skeleton,
  Switch,
  TextField,
} from '@/components/ds/core';
import { AgentCard, CallOutcome, KnowledgeItem, Transcript } from '@/components/ds/product';
import { Table } from '@/components/ui';
import { Gallery } from '@/components/ds/gallery';

const colors = [
  'bg-canvas',
  'bg-surface',
  'bg-sunken',
  'bg-line',
  'bg-control',
  'bg-track',
  'bg-muted',
  'bg-ink',
  'bg-accent',
];

export default function DesignSystem() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="space-y-10">
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Design system</h1>
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {colors.map((c) => (
          <div key={c} className="text-xs text-muted">
            <div className={`mb-1 h-14 rounded-control border border-line ${c}`} />
            {c.slice(3)}
          </div>
        ))}
      </section>
      <section className="space-y-2 text-ink">
        <p className="text-3xl font-semibold tracking-tight">Page figure, 30px</p>
        <p className="text-2xl font-semibold tracking-tight">Page title, 24px</p>
        <p className="font-semibold">Section title, 16px</p>
        <p className="text-sm text-muted">Body and supporting text, 14px</p>
      </section>
      <section className="flex flex-wrap items-center gap-3">
        <Button>Publish agent</Button>
        <Button variant="secondary">Test agent</Button>
        <Button variant="quiet">Cancel</Button>
        <Button loading>Saving</Button>
        <Button disabled>Disabled</Button>
        <Button variant="secondary" onClick={() => dialog.current?.showModal()}>
          Open dialog
        </Button>
        <dialog
          ref={dialog}
          aria-labelledby="dialog-title"
          className={`${panelClass} m-auto max-w-sm text-ink shadow-overlay backdrop:bg-black/40`}
        >
          <h2 id="dialog-title" className="font-semibold">
            Publish Front desk?
          </h2>
          <p className="my-3 text-sm text-muted">This is a preview. Nothing will be published.</p>
          <form method="dialog">
            <button className={buttonClass('secondary')}>Close</button>
          </form>
        </dialog>
      </section>
      <section className="grid max-w-xl gap-4">
        <TextField label="Agent name" placeholder="Front desk" />
        <TextField
          label="Phone number"
          defaultValue="0803"
          error="Include the country code, for example +234."
        />
        <Switch label="Take calls after hours" defaultChecked />
      </section>
      <section className="flex flex-wrap gap-2">
        <Badge tone="active">Connected</Badge>
        <Badge tone="pending">Processing</Badge>
        <Badge>Draft</Badge>
        <CallOutcome outcome="Unresolved" />
      </section>
      <section className="grid gap-4 md:grid-cols-2">
        <AgentCard name="Front desk" purpose="Enquiries and booking requests" status="Published" />
        <div className={panelClass}>
          <KnowledgeItem name="Room rates" progress={60} />
        </div>
        <div className={panelClass}>
          <Transcript
            turns={[
              { speaker: 'Caller', text: 'Do you have a room on Friday?' },
              {
                speaker: 'Agent',
                text: 'I can record a request. It is not confirmed until the team checks.',
              },
            ]}
          />
        </div>
        <div className={`${panelClass} space-y-3`}>
          <Skeleton className="h-6 w-1/2" />
          <Skeleton />
          <Skeleton />
        </div>
      </section>
      <Table
        columns={['Caller', 'Outcome']}
        rows={[[ 'Sample caller', 'Lead captured' ]]}
        empty="No calls yet."
      />
      <EmptyState title="No numbers connected">Connect a number to receive calls.</EmptyState>
      <Gallery />
    </div>
  );
}
