import type { ReactNode } from 'react';
import { Header } from '@/components/header';
import { Sidebar } from '@/components/sidebar';

export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="h-dvh p-3 md:grid md:grid-cols-[auto_1fr] md:gap-3">
      <Sidebar />
      <div className="min-w-0 bg-surface rounded-[20px] h-full overflow-scroll border border-white/1">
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
