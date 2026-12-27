import type { ReactNode } from 'react';
import { Nav } from '@/components/nav';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh md:grid md:grid-cols-[220px_1fr]">
      <aside className="border-b border-neutral-200 bg-neutral-50 p-4 md:border-r md:border-b-0">
        <p className="mb-4 px-3 font-semibold">Sora</p>
        <Nav />
      </aside>
      <main className="min-w-0 px-5 py-8 md:px-10">
        <div className="mx-auto max-w-5xl">
          <p className="mb-6 text-sm text-neutral-500">
            Showing sample data. Nothing here is connected to live calls yet.
          </p>
          {children}
        </div>
      </main>
    </div>
  );
}
