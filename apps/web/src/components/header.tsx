'use client';
import { usePathname } from 'next/navigation';
import { TextLink } from './ds/core';
import { Drawer, Menu } from './ds/overlays';
import { Nav } from './nav';
import { ThemeToggle } from './theme-toggle';

export function Header() {
  const page = usePathname().split('/')[1]?.replace('-', ' ') ?? '';
  return (
    <header className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2">
      <div className="md:hidden">
        <Drawer label="Menu">
          <Nav />
        </Drawer>
      </div>
      <nav aria-label="Breadcrumb" className="mr-auto text-sm text-muted">
        <TextLink href="/overview" className="transition-colors hover:text-ink">
          Sample workspace
        </TextLink>{' '}
        /{' '}
        <span aria-current="page" className="text-ink capitalize">
          {page}
        </span>
      </nav>
      <Menu label="Notifications">No notifications yet.</Menu>
      <Menu label="Account">
        <p className="mb-2 text-muted">Sign-in is not built yet.</p>
        <ThemeToggle />
      </Menu>
    </header>
  );
}
