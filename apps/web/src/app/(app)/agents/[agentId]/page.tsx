'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Badge, Button, panelClass, TextField } from '@/components/ds/core';
import { Select, Textarea } from '@/components/ds/forms';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
type Config = {
  name: string; purpose: string; instructions: string; greeting: string; tone: string;
  fallbackMessage: string; voice: string; language: string; timezone: string;
  businessHours: { day: number; start: string; end: string }[];
  afterHoursBehavior: string; afterHoursMessage: string;
};
type Agent = { id: string; status: 'draft' | 'published'; version: number; config: Config; versionHistory: { version: number; publishedAt: string }[] };
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function AgentDetailPage() {
  const params = useParams<{ agentId: string }>();
  const router = useRouter();
  const [agent, setAgent] = useState<Agent | null>(null);
  const [form, setForm] = useState<Config | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const workspaceId = typeof window !== 'undefined' ? window.localStorage.getItem('sora:workspace') : null;

  async function request(path: string, method = 'GET', body?: unknown) {
    const response = await fetch(`${apiUrl}/v1/workspaces/${workspaceId}/agents/${params.agentId}${path}`, {
      method, credentials: 'include',
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error?.message ?? 'Request failed.');
    return result;
  }

  useEffect(() => {
    if (!workspaceId) { setError('Create or select a workspace first.'); setLoading(false); return; }
    request('').then((result) => { setAgent(result.agent); setForm(result.agent.config); })
      .catch((caught) => setError(caught instanceof Error ? caught.message : 'Could not load agent.'))
      .finally(() => setLoading(false));
  // workspaceId and agent id are stable for this page.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.agentId]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!form) return;
    setSaving(true); setError(''); setNotice('');
    try {
      const result = await request('', 'PATCH', form);
      setAgent(result.agent); setForm(result.agent.config); setNotice('Draft saved. Publish it when it is ready.');
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not save changes.'); }
    finally { setSaving(false); }
  }

  async function publish() {
    setSaving(true); setError(''); setNotice('');
    try {
      if (!form) return;
      await request('', 'PATCH', form);
      const result = await request('/publish', 'POST');
      setAgent(result.agent); setForm(result.agent.config); setNotice(`Published version ${result.agent.version}.`);
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not publish agent.'); }
    finally { setSaving(false); }
  }

  async function unpublish() {
    setSaving(true); setError(''); setNotice('');
    try {
      const result = await request('/unpublish', 'POST');
      setAgent(result.agent); setNotice('Agent unpublished. Its previous version remains in history.');
    } catch (caught) { setError(caught instanceof Error ? caught.message : 'Could not unpublish agent.'); }
    finally { setSaving(false); }
  }

  if (loading) return <p className="text-sm text-muted">Loading agent…</p>;
  if (!agent || !form) return <p role="alert" className="text-sm text-ink">{error || 'Agent not found.'}</p>;
  function set(key: Exclude<keyof Config, 'businessHours'>, value: string) {
    setForm((current) => (current ? { ...current, [key]: value } : current));
  }

  return <form onSubmit={save} className="max-w-3xl space-y-6">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div><p className="text-sm text-muted">Agent builder</p><h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">{form.name}</h1><p className="mt-2 text-sm text-muted">{form.purpose}</p></div>
      <Badge tone={agent.status === 'published' ? 'active' : 'pending'}>{agent.status === 'published' ? `Published · v${agent.version}` : 'Draft'}</Badge>
    </div>
    <section className={`${panelClass} space-y-4`}>
      <h2 className="font-semibold text-ink">Identity and behaviour</h2>
      <TextField label="Agent name" value={form.name} onChange={(e) => set('name', e.target.value)} required />
      <TextField label="Purpose" value={form.purpose} onChange={(e) => set('purpose', e.target.value)} required />
      <TextField label="Greeting" value={form.greeting} onChange={(e) => set('greeting', e.target.value)} required />
      <Textarea label="Instructions" value={form.instructions} onChange={(e) => set('instructions', e.target.value)} required />
      <Select label="Tone" options={['friendly', 'professional', 'warm', 'concise', 'upbeat']} value={form.tone} onChange={(e) => set('tone', e.target.value)} />
      <Textarea label="Fallback message" value={form.fallbackMessage} onChange={(e) => set('fallbackMessage', e.target.value)} required />
    </section>
    <section className={`${panelClass} space-y-4`}>
      <h2 className="font-semibold text-ink">Voice and availability</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <Select label="Voice" options={['default', 'alloy', 'aria', 'verse', 'sage']} value={form.voice} onChange={(e) => set('voice', e.target.value)} />
        <Select label="Language" options={['en-US', 'en-GB', 'en-NG', 'fr-FR', 'es-ES']} value={form.language} onChange={(e) => set('language', e.target.value)} />
        <TextField label="Timezone" value={form.timezone} onChange={(e) => set('timezone', e.target.value)} required />
      </div>
      <h3 className="text-sm font-medium text-ink">Business hours</h3>
      {days.map((day, index) => {
        const window = form.businessHours.find((item) => item.day === index);
        return <div key={day} className="grid grid-cols-[1fr_1fr_1fr] items-center gap-3">
          <span className="text-sm text-ink">{day}</span>
          <TextField label={`${day} opens`} type="time" value={window?.start ?? ''} onChange={(e) => setForm((current) => current ? ({ ...current, businessHours: e.target.value ? [...current.businessHours.filter((item) => item.day !== index), { day: index, start: e.target.value, end: window?.end ?? '17:00' }] : current.businessHours.filter((item) => item.day !== index) }) : current)} />
          <TextField label={`${day} closes`} type="time" value={window?.end ?? ''} disabled={!window} onChange={(e) => setForm((current) => current ? ({ ...current, businessHours: current.businessHours.map((item) => item.day === index ? { ...item, end: e.target.value } : item) }) : current)} />
        </div>;
      })}
      <Select label="After-hours behaviour" options={['message', 'handoff', 'voicemail']} value={form.afterHoursBehavior} onChange={(e) => set('afterHoursBehavior', e.target.value)} />
      <Textarea label="After-hours message" value={form.afterHoursMessage} onChange={(e) => set('afterHoursMessage', e.target.value)} />
    </section>
    <section className={`${panelClass} space-y-3`}>
      <div><h2 className="font-semibold text-ink">Configuration preview</h2><p className="mt-1 text-sm text-muted">Text preview of the current greeting and voice settings. Live audio preview will be available with the voice connection.</p></div>
      <div className="rounded-control bg-sunken p-4">
        <p className="text-xs text-muted">AGENT GREETING</p>
        <p className="mt-2 text-sm leading-6 text-ink">{form.greeting}</p>
        <p className="mt-4 text-xs text-muted">{form.tone} tone · {form.language} · {form.voice} voice</p>
      </div>
      <p className="text-sm text-muted">Fallback: {form.fallbackMessage}</p>
    </section>
    {error && <p role="alert" className="rounded-control border border-control bg-sunken p-3 text-sm text-ink">{error}</p>}
    {notice && <p role="status" className="text-sm text-muted">{notice}</p>}
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Button type="submit" variant="secondary" loading={saving}>Save draft</Button>
      <div className="flex gap-2">
        {agent.status === 'published' && <Button type="button" variant="secondary" disabled={saving} onClick={unpublish}>Unpublish</Button>}
        <Button type="button" disabled={saving || !form.name.trim() || !form.purpose.trim() || form.instructions.trim().length < 10} onClick={publish}>Publish version</Button>
      </div>
    </div>
    <section className={panelClass}>
      <h2 className="font-semibold text-ink">Published version history</h2>
      {agent.versionHistory.length ? <ol className="mt-3 space-y-2">{[...agent.versionHistory].reverse().map((version) => <li key={version.version} className="flex justify-between gap-3 text-sm"><span className="text-ink">Version {version.version}</span><span className="text-muted">{new Date(version.publishedAt).toLocaleString()}</span></li>)}</ol> : <p className="mt-2 text-sm text-muted">No published versions yet.</p>}
    </section>
  </form>;
}
