'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Button, panelClass, TextField } from '@/components/ds/core';
import { Select, Textarea } from '@/components/ds/forms';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
const initial = {
  name: '', purpose: '', instructions: '', greeting: 'Thanks for calling. How can I help you today?',
  tone: 'friendly', fallbackMessage: 'I’m not certain about that. I can ask a team member to follow up.',
  voice: 'default', language: 'en-US', timezone: 'UTC',
  businessHours: [] as { day: number; start: string; end: string }[],
  afterHoursBehavior: 'message', afterHoursMessage: 'We are currently closed. Please leave your details and our team will follow up.',
};
const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export default function NewAgentPage() {
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  function set<K extends keyof typeof initial>(key: K, value: (typeof initial)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const workspaceId = window.localStorage.getItem('sora:workspace');
    if (!workspaceId) { setError('Create or select a workspace first.'); return; }
    setLoading(true); setError('');
    try {
      const response = await fetch(`${apiUrl}/v1/workspaces/${workspaceId}/agents`, {
        method: 'POST', credentials: 'include',
        headers: { 'content-type': 'application/json' }, body: JSON.stringify(form),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error?.message ?? 'Could not save this agent.');
      router.push(`/agents/${result.agent.id}`);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not save this agent.');
    } finally { setLoading(false); }
  }

  return (
    <form onSubmit={save} className="max-w-3xl space-y-6">
      <div>
        <p className="text-sm text-muted">Agent builder · New agent</p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-ink">Create an agent</h1>
        <p className="mt-2 text-sm text-muted">Define what this agent handles, how it speaks, and when it is available.</p>
      </div>
      <section className={`${panelClass} space-y-4`}>
        <div><h2 className="font-semibold text-ink">Identity</h2><p className="mt-1 text-sm text-muted">Give the agent a clear job and opening line.</p></div>
        <TextField label="Agent name" value={form.name} onChange={(e) => set('name', e.target.value)} placeholder="Front desk" required minLength={2} maxLength={80} />
        <TextField label="Purpose" value={form.purpose} onChange={(e) => set('purpose', e.target.value)} placeholder="Handle enquiries and capture booking requests" required maxLength={500} />
        <TextField label="Greeting" value={form.greeting} onChange={(e) => set('greeting', e.target.value)} required maxLength={1000} />
      </section>
      <section className={`${panelClass} space-y-4`}>
        <div><h2 className="font-semibold text-ink">Behaviour</h2><p className="mt-1 text-sm text-muted">Instructions are operational guidance, not a place to grant tools or permissions.</p></div>
        <Textarea label="Instructions" value={form.instructions} onChange={(e) => set('instructions', e.target.value)} placeholder="Explain the tasks this agent should handle, the information it may use, when it should ask follow-up questions, and when it must hand off." required />
        <Select label="Tone" options={['friendly', 'professional', 'warm', 'concise', 'upbeat']} value={form.tone} onChange={(e) => set('tone', e.target.value)} />
        <Textarea label="Fallback message" value={form.fallbackMessage} onChange={(e) => set('fallbackMessage', e.target.value)} required />
      </section>
      <section className={`${panelClass} space-y-4`}>
        <div><h2 className="font-semibold text-ink">Voice and language</h2><p className="mt-1 text-sm text-muted">These values are saved with the agent configuration. Provider-specific voice availability will be validated when a voice integration is connected.</p></div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Select label="Voice" options={['default', 'alloy', 'aria', 'verse', 'sage']} value={form.voice} onChange={(e) => set('voice', e.target.value)} />
          <Select label="Language" options={['en-US', 'en-GB', 'en-NG', 'fr-FR', 'es-ES']} value={form.language} onChange={(e) => set('language', e.target.value)} />
          <TextField label="Timezone" value={form.timezone} onChange={(e) => set('timezone', e.target.value)} placeholder="Africa/Lagos" required />
        </div>
      </section>
      <section className={`${panelClass} space-y-4`}>
        <div><h2 className="font-semibold text-ink">Business hours</h2><p className="mt-1 text-sm text-muted">Add a window for each day the agent should be available.</p></div>
        {days.map((day, index) => {
          const window = form.businessHours.find((item) => item.day === index);
          return <div key={day} className="grid grid-cols-[1fr_1fr_1fr] items-center gap-3 text-sm">
            <label className="text-ink">{day}</label>
            <TextField label={`${day} opens`} aria-label={`${day} opens`} type="time" value={window?.start ?? ''} onChange={(e) => setForm((current) => ({ ...current, businessHours: e.target.value ? [...current.businessHours.filter((item) => item.day !== index), { day: index, start: e.target.value, end: window?.end ?? '17:00' }] : current.businessHours.filter((item) => item.day !== index) }))} />
            <TextField label={`${day} closes`} aria-label={`${day} closes`} type="time" value={window?.end ?? ''} disabled={!window} onChange={(e) => setForm((current) => ({ ...current, businessHours: current.businessHours.map((item) => item.day === index ? { ...item, end: e.target.value } : item) }))} />
          </div>;
        })}
      </section>
      <section className={`${panelClass} space-y-4`}>
        <div><h2 className="font-semibold text-ink">Outside business hours</h2><p className="mt-1 text-sm text-muted">Choose what the agent should do when the business is closed.</p></div>
        <Select label="After-hours behaviour" options={['message', 'handoff', 'voicemail']} value={form.afterHoursBehavior} onChange={(e) => set('afterHoursBehavior', e.target.value)} />
        <Textarea label="After-hours message" value={form.afterHoursMessage} onChange={(e) => set('afterHoursMessage', e.target.value)} />
      </section>
      <section className={`${panelClass} space-y-3`}>
        <div><h2 className="font-semibold text-ink">Configuration preview</h2><p className="mt-1 text-sm text-muted">A text preview of the opening experience. Live audio preview becomes available with the voice connection.</p></div>
        <div className="rounded-control bg-sunken p-4">
          <p className="text-xs text-muted">AGENT GREETING</p>
          <p className="mt-2 text-sm leading-6 text-ink">{form.greeting || 'Your greeting will appear here.'}</p>
          <p className="mt-4 text-xs text-muted">{form.tone} tone · {form.language} · {form.voice} voice</p>
        </div>
        <p className="text-sm text-muted">Fallback: {form.fallbackMessage || 'Add a fallback message.'}</p>
      </section>
      {error && <p role="alert" className="rounded-control border border-control bg-sunken p-3 text-sm text-ink">{error}</p>}
      <div className="flex items-center justify-between gap-4">
        <p className="text-xs text-muted">Saved as a draft. Publishing is a separate step.</p>
        <Button type="submit" loading={loading} disabled={!form.name.trim() || !form.purpose.trim() || form.instructions.trim().length < 10}>Save draft</Button>
      </div>
    </form>
  );
}
