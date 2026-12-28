'use client';
import { useEffect, useRef, useState, type FocusEvent, type FormEvent } from 'react';
import { buttonClass, panelClass, TextField } from '@/components/ds/core';
import { BusinessHours } from '@/components/ds/extras';
import { Choice, Select, Textarea } from '@/components/ds/forms';
import { Toast } from '@/components/ds/toast';

const required: Record<string, string> = {
  name: 'Enter a name, such as Front desk.',
  greeting: 'Enter what the agent says first.',
  instructions: 'Describe what the agent should do.',
};

export default function NewAgent() {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState('');
  const summary = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener('beforeunload', warn);
    return () => removeEventListener('beforeunload', warn);
  }, [dirty]);
  useEffect(() => {
    if (Object.keys(errors).length > 1) summary.current?.focus();
  }, [errors]);

  const check = (name: string, value: string) => (value.trim() ? '' : (required[name] ?? ''));
  function blur(e: FocusEvent<HTMLFormElement>) {
    const { name, value } = e.target as unknown as HTMLInputElement;
    if (required[name])
      setErrors(({ [name]: _, ...rest }) =>
        check(name, value) ? { ...rest, [name]: check(name, value) } : rest,
      );
  }
  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const found = Object.fromEntries(
      Object.keys(required)
        .map((n) => [n, check(n, String(data.get(n) ?? ''))])
        .filter(([, m]) => m),
    );
    setErrors(found);
    if (Object.keys(found).length) return;
    try {
      localStorage.setItem('sora:agent-draft', JSON.stringify(Object.fromEntries(data)));
      setDirty(false);
      setMessage('Draft saved in this browser.');
    } catch {
      setMessage('Draft not saved. Allow browser storage and try again.');
    }
  }
  return (
    <form
      noValidate
      onSubmit={save}
      onBlur={blur}
      onChange={() => setDirty(true)}
      className="max-w-xl space-y-6"
    >
      <h1 className="text-2xl font-semibold tracking-tight text-ink">Create agent</h1>
      {Object.keys(errors).length > 0 && (
        <div
          ref={summary}
          tabIndex={-1}
          role="alert"
          className={`${panelClass} border-2 border-ink/50 text-sm`}
        >
          {Object.entries(errors).map(([n, m]) => (
            <a key={n} href={`#${n}`} className="block underline">
              {m}
            </a>
          ))}
        </div>
      )}
      <section className={`${panelClass} space-y-4`}>
        <h2 className="font-semibold text-ink">Identity</h2>
        <TextField id="name" name="name" label="Agent name" error={errors.name} />
        <TextField id="greeting" name="greeting" label="Greeting" error={errors.greeting} />
        <Select name="language" label="Language" options={['English']} />
      </section>
      <section className={`${panelClass} space-y-4`}>
        <h2 className="font-semibold text-ink">Behaviour</h2>
        <div id="instructions">
          <Textarea
            name="instructions"
            label="Instructions"
            aria-invalid={Boolean(errors.instructions)}
          />
          {errors.instructions && <p className="mt-1 text-sm text-ink">! {errors.instructions}</p>}
        </div>
        <Choice name="interruptions" label="Let callers interrupt" defaultChecked />
      </section>
      <section className={panelClass}>
        <BusinessHours />
      </section>
      <button className={buttonClass('primary')}>Save draft</button>
      <p className="text-sm text-muted">{dirty ? 'Unsaved changes' : ''}</p>
      <Toast message={message} onClose={() => setMessage('')} />
    </form>
  );
}
