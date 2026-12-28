import type { ReactNode } from 'react';
import { Header } from '@/components/header';
import { Nav } from '@/components/nav';
import { fieldClass } from '@/components/ds/core';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh p-3 md:grid md:grid-cols-[240px_1fr]">
      <aside className="hidden p-4 md:block">
        <label className="mb-4 block text-sm font-semibold text-ink">
          Sora
          <select className={fieldClass} aria-label="Workspace">
            <option>Sample workspace</option>
          </select>
        </label>
        <Nav />
      </aside>
      <div className="min-w-0 bg-white/2 rounded-2xl border border-white/3">
        <Header />
        <main className="mx-auto max-w-5xl px-5 py-8 md:px-10">
          <p className="mb-6 text-sm text-muted">
            Showing sample data. Nothing here is connected to live calls yet.
          </p>
          {children}
        </main>
      </div>
    </div>
  );
}
