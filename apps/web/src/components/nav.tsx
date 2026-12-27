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
];

export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex gap-1 overflow-x-auto md:flex-col">
      {links.map((label) => {
        const href = `/${label.toLowerCase().replace(' ', '-')}`;
        const active = path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`rounded-md border-l-2 px-3 py-2 text-sm whitespace-nowrap ${active ? 'border-accent bg-neutral-200 font-medium' : 'border-transparent text-neutral-600 hover:bg-neutral-100'}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
