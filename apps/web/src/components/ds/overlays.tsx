'use client';
import { useId, useRef, type ReactNode } from 'react';
import { buttonClass, panelClass } from './core';

export function Menu({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  return (
    <>
      <button type="button" popoverTarget={id} className={buttonClass('quiet')}>
        {label}
      </button>
      <div
        id={id}
        popover="auto"
        className={`${panelClass} fixed top-14 right-4 left-auto m-0 w-64 text-sm text-ink shadow-overlay`}
      >
        {children}
      </div>
    </>
  );
}

export function Drawer({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        className={buttonClass('quiet')}
        onClick={() => ref.current?.showModal()}
      >
        {label}
      </button>
      <dialog
        ref={ref}
        aria-label={label}
        onClick={(e) => (e.target as Element).closest('a') && ref.current?.close()}
        className="m-0 h-dvh max-h-dvh w-72 border-0 bg-surface p-4 text-ink shadow-overlay backdrop:bg-black/40"
      >
        <form method="dialog">
          <button className={`${buttonClass('quiet')} mb-3`}>Close</button>
        </form>
        {children}
      </dialog>
    </>
  );
}

export function Tooltip({ text, children }: { text: string; children: ReactNode }) {
  const id = useId();
  return (
    <span className="group relative inline-block">
      <button type="button" aria-describedby={id} className={buttonClass('secondary')}>
        {children}
      </button>
      <span
        id={id}
        role="tooltip"
        className="invisible absolute bottom-full left-0 mb-1 w-48 rounded-control bg-ink p-2 text-xs text-canvas group-focus-within:visible group-hover:visible"
      >
        {text}
      </span>
    </span>
  );
}
