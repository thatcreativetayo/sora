'use client';
import { useState, type FormEvent } from 'react';

const fields = [
  ['name', 'Agent name', 'Front desk'],
  ['purpose', 'Purpose', 'Answer enquiries and take booking requests'],
  ['greeting', 'Greeting', 'Thanks for calling. How can I help?'],
];

export default function NewAgent() {
  const [message, setMessage] = useState('');
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    try {
      localStorage.setItem(
        'sora:agent-draft',
        JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))),
      );
      setMessage('Draft saved in this browser.');
    } catch {
      setMessage('Draft not saved. Allow browser storage and try again.');
    }
  }
  return (
    <form onSubmit={save} className="max-w-xl space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">Create agent</h1>
      {fields.map(([name, label, hint]) => (
        <label key={name} className="block text-sm font-medium">
          {label}
          <input name={name} required placeholder={hint} className="field" />
        </label>
      ))}
      <label className="block text-sm font-medium">
        Instructions
        <textarea
          name="instructions"
          rows={5}
          required
          className="field"
          placeholder="What should the agent do, and when should it hand over to a person?"
        />
      </label>
      <button className="btn">Save draft</button>
      <p role="status" className="text-sm text-neutral-600">
        {message}
      </p>
    </form>
  );
}
