'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import { Book2Icon } from '@solar-icons/react/linear/book-2';
import { CpuIcon } from '@solar-icons/react/linear/cpu';
import { PaletteIcon } from '@solar-icons/react/linear/palette';
import { PhoneIcon } from '@solar-icons/react/linear/phone';
import { PhoneCallingIcon } from '@solar-icons/react/linear/phone-calling';
import { SettingsIcon } from '@solar-icons/react/linear/settings';
import { UsersGroupRoundedIcon } from '@solar-icons/react/linear/users-group-rounded';
import { WidgetIcon } from '@solar-icons/react/linear/widget';
import { FAST, SPRING_PRESS, SPRING_SIDEBAR, useFinePointer } from './motion';

const MotionLink = motion.create(Link);

const links = [
  ['Overview', '/overview', WidgetIcon],
  ['Agents', '/agents', CpuIcon],\n  ['Catalogue', '/offerings', WidgetIcon],
  ['Calls', '/calls', PhoneCallingIcon],
  ['Knowledge', '/knowledge', Book2Icon],
  ['Customers', '/customers', UsersGroupRoundedIcon],
  ['Phone numbers', '/phone-numbers', PhoneIcon],
  ['Settings', '/settings', SettingsIcon],
  ['Design system', '/design-system', PaletteIcon],
] as const;

// Row height in px. Must match h-11; the marker moves by index * ROW.
const ROW = 44;

const iconVariants = { rest: { scale: 1, rotate: 0 }, hover: { scale: 1.12, rotate: -3 } };
const labelVariants = { rest: { x: 0 }, hover: { x: 2 } };

export function Nav({ collapsed = false }: { collapsed?: boolean }) {
  const path = usePathname();
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  const index = links.findIndex(([, href]) => path === href || path.startsWith(`${href}/`));

  return (
    <nav aria-label="Main" className="relative">
      {index >= 0 && (
        <motion.span
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-11"
          initial={false}
          animate={{ y: index * ROW }}
          transition={reduce ? { duration: 0 } : SPRING_SIDEBAR}
        >
          <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-accent" />
          <span className="absolute inset-0 bg-linear-to-r from-accent/20 to-transparent" />
        </motion.span>
      )}
      <ul>
        {links.map(([label, href, Icon], i) => (
          <li key={href}>
            <MotionLink
              href={href}
              title={collapsed ? label : undefined}
              aria-current={i === index ? 'page' : undefined}
              initial="rest"
              animate="rest"
              whileHover={fine ? 'hover' : undefined}
              whileTap={{ scale: 0.98 }}
              transition={SPRING_PRESS}
              className={`relative flex h-11 items-center gap-3 px-5 text-sm whitespace-nowrap focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-ink/50 ${i === index ? 'font-medium text-ink' : 'text-muted hover:text-ink'}`}
            >
              <motion.span variants={iconVariants} transition={SPRING_PRESS} className="shrink-0">
                <Icon size={16} aria-hidden />
              </motion.span>
              <motion.span
                initial={false}
                animate={{ opacity: collapsed ? 0 : 1 }}
                transition={
                  reduce
                    ? { duration: 0 }
                    : { duration: 0.16, ease: [0.23, 1, 0.32, 1], delay: collapsed ? 0 : 0.08 }
                }
                className={collapsed ? 'sr-only' : ''}
              >
                <motion.span
                  variants={labelVariants}
                  transition={FAST}
                  className="inline-block text-[13.5px]"
                >
                  {label}
                </motion.span>
              </motion.span>
            </MotionLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
