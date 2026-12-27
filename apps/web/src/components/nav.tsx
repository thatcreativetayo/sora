'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  'Overview',
  'Agents',
  'Calls',
  'Knowledge',
  'Customers',
  'Phone numbers',
  'Settings',
  'Design system',
];

export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-col gap-1">
      {links.map((label) => {
        const href = `/${label.toLowerCase().replace(' ', '-')}`;
        const active = path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`rounded-md border-l-2 px-3 py-2 text-sm whitespace-nowrap ${active ? 'border-accent bg-surface font-medium' : 'border-transparent text-muted hover:bg-sunken'}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
