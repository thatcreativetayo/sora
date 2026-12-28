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
            className={`rounded-[16px] px-3 my-0.5 py-2.5 text-sm whitespace-nowrap ${active ? 'bg-accent text-white font-medium' : 'border-transparent text-white/50 hover:bg-sunken'}`}
          >
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
