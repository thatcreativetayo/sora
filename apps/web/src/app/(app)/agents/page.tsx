'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { ButtonLink, Badge, EmptyState, Skeleton } from '@/components/ds/core';

type Agent = {
  id: string;
  config: { name: string; purpose: string; language: string; voice: string };
  status: 'draft' | 'published';
  version: number;
  updatedAt: string;
};

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';

export default function AgentsPage() {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const workspaceId = window.localStorage.getItem('sora:workspace');
    if (!workspaceId) {
      setError('Choose or create a workspace before managing agents.');
      setLoading(false);
      return;
    }
    fetch(`${apiUrl}/v1/workspaces/${workspaceId}/agents`, { credentials: 'include' })
      .then(async (response) => {
        const result = await response.json();
        if (!response.ok) throw new Error(result.error?.message ?? 'Could not load agents.');
        setAgents(result.agents);
      })
      .catch((caught) => setError(caught instanceof Error ? caught.message : 'Could not load agents.'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-muted">Your phone workforce</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Agents</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">Create focused agents for the calls your business needs to handle.</p>
        </div>
        <ButtonLink href="/agents/new">Create agent</ButtonLink>
      </div>
      {loading ? (
        <div className="space-y-3">{[1, 2].map((n) => <Skeleton key={n} className="h-24 w-full" />)}</div>
      ) : error ? (
        <p role="alert" className="rounded-panel border border-control bg-sunken p-4 text-sm text-ink">{error}</p>
      ) : agents.length === 0 ? (
        <EmptyState title="Your first agent starts here.">
          Create an agent, define how it handles calls, then publish a version when it is ready.
        </EmptyState>
      ) : (
        <div className="grid gap-3">
          {agents.map((agent) => (
            <Link key={agent.id} href={`/agents/${agent.id}`} className="group rounded-panel border border-line bg-surface p-5 transition-colors hover:bg-sunken focus-visible:outline-2 focus-visible:outline-accent">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-semibold text-ink group-hover:underline">{agent.config.name}</h2>
                  <p className="mt-1 max-w-2xl text-sm text-muted">{agent.config.purpose}</p>
                </div>
                <Badge tone={agent.status === 'published' ? 'active' : 'pending'}>{agent.status === 'published' ? `Published · v${agent.version}` : 'Draft'}</Badge>
              </div>
              <p className="mt-4 text-xs text-muted">{agent.config.language} · {agent.config.voice} voice</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
