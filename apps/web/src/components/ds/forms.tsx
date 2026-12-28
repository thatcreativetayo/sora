'use client';
import {
  useEffect,
  useId,
  useState,
  type InputHTMLAttributes,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { buttonClass, fieldClass } from './core';

type Labelled = { label: string };

export function Select({
  label,
  options,
  ...p
}: SelectHTMLAttributes<HTMLSelectElement> & Labelled & { options: string[] }) {
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <select {...p} className={fieldClass}>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

export function Textarea({ label, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & Labelled) {
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <textarea rows={4} {...p} className={`${fieldClass} min-h-28 resize-y`} />
    </label>
  );
}

export function Combobox({
  label,
  options,
  ...p
}: InputHTMLAttributes<HTMLInputElement> & Labelled & { options: string[] }) {
  const id = useId();
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <input {...p} list={id} className={fieldClass} />
      <datalist id={id}>
        {options.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
    </label>
  );
}

export function Choice({
  label,
  type = 'checkbox',
  ...p
}: InputHTMLAttributes<HTMLInputElement> & Labelled) {
  return (
    <label className="flex min-h-11 items-center gap-2 text-sm text-ink">
      <input {...p} type={type} className="size-4 accent-accent" />
      {label}
    </label>
  );
}

export function Tabs({ tabs }: { tabs: { name: string; content: React.ReactNode }[] }) {
  const [active, set] = useState(0);
  useEffect(
    () =>
      set(
        Math.max(
          0,
          tabs.findIndex((t) => `#${encodeURI(t.name)}` === location.hash),
        ),
      ),
    [],
  );
  const setActive = (i: number) => {
    set(i);
    history.replaceState(null, '', `#${encodeURI(tabs[i]!.name)}`);
  };
  const id = useId();
  return (
    <div>
      <div role="tablist" className="flex gap-4 overflow-x-auto border-b border-line">
        {tabs.map((t, i) => (
          <button
            key={t.name}
            id={`${id}t${i}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`${id}p${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === 'Home' || e.key === 'End') {
                e.preventDefault();
                setActive(e.key === 'Home' ? 0 : tabs.length - 1);
              }
              const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
              if (!step) return;
              const next = (i + step + tabs.length) % tabs.length;
              setActive(next);
              document.getElementById(`${id}t${next}`)?.focus();
            }}
            className={`min-h-11 border-b-2 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50 ${i === active ? 'border-accent/50 font-medium text-ink' : 'border-transparent text-muted'}`}
          >
            {t.name}
          </button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <div
          key={t.name}
          id={`${id}p${i}`}
          role="tabpanel"
          aria-labelledby={`${id}t${i}`}
          hidden={i !== active}
          className="pt-4"
        >
          {t.content}
        </div>
      ))}
    </div>
  );
}

export function Pagination({ total, size = 25 }: { total: number; size?: number }) {
  const [page, setPage] = useState(0);
  const end = Math.min(total, (page + 1) * size);
  return (
    <nav aria-label="Pagination" className="flex items-center gap-3 text-sm text-muted">
      <button
        type="button"
        className={buttonClass('secondary')}
        disabled={!page}
        onClick={() => setPage(page - 1)}
      >
        Previous
      </button>
      {page * size + 1}–{end} of {total}
      <button
        type="button"
        className={buttonClass('secondary')}
        disabled={end >= total}
        onClick={() => setPage(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}
