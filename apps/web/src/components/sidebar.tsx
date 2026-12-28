'use client';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { SidebarMinimalisticIcon } from '@solar-icons/react/linear/sidebar-minimalistic';
import { fieldClass } from './ds/core';
import SpotlightCard from './ds/spotlight-card';
import { Nav } from './nav';
import { FAST, QUICK, SPRING_PRESS, SPRING_SIDEBAR, useFinePointer } from './motion';

const WIDTH = { open: 240, collapsed: 64 };

export function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  useEffect(() => {
    try {
      setCollapsed(localStorage.getItem('sora:sidebar') === 'collapsed');
    } catch {}
  }, []);
  function toggle() {
    const next = !collapsed;
    setCollapsed(next);
    try {
      localStorage.setItem('sora:sidebar', next ? 'collapsed' : 'open');
    } catch {}
  }

  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? WIDTH.collapsed : WIDTH.open }}
      transition={reduce ? { duration: 0 } : SPRING_SIDEBAR}
      className="sticky top-3 hidden h-[calc(100dvh-1.5rem)] shadow-2xl shadow-black/2 flex-col overflow-x-hidden overflow-y-auto rounded-[20px] border border-white/1 bg-surface py-4 md:flex"
    >
      <div className="mb-4 flex items-center justify-between px-3">
        <motion.div
          initial={false}
          animate={{ width: collapsed ? 0 : 'auto', opacity: collapsed ? 0 : 1 }}
          transition={reduce ? { duration: 0 } : QUICK}
          className="overflow-hidden"
        >
          <p className="px-2 font-semibold whitespace-nowrap text-ink">Sora</p>
        </motion.div>
        <motion.button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          whileHover={fine ? { scale: 1.08 } : undefined}
          whileTap={{ scale: 0.92 }}
          transition={SPRING_PRESS}
          className="grid size-10 cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink focus-visible:outline-2 focus-visible:outline-accent-ink/50"
        >
          <motion.span
            initial={false}
            animate={{ rotate: collapsed ? 180 : 0 }}
            transition={reduce ? { duration: 0 } : SPRING_PRESS}
            className="grid place-items-center"
          >
            <SidebarMinimalisticIcon size={20} aria-hidden />
          </motion.span>
        </motion.button>
      </div>
      {/* <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            key="workspace"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0 } : QUICK}
            className="overflow-hidden"
          >
            <div className="px-3 pb-4">
              <motion.select
                className={`${fieldClass} bg-sunken`}
                aria-label="Workspace"
                whileHover={fine ? { y: -0.5 } : undefined}
                whileFocus={{ y: -1 }}
                transition={FAST}
              >
                <option>Sample workspace</option>
              </motion.select>
            </div>
          </motion.div>
        )}
      </AnimatePresence> */}
      <Nav collapsed={collapsed} />
      <AnimatePresence initial={false}>
        {!collapsed && (
          <motion.div
            key="sample"
            initial={{ opacity: 0, y: 8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.96 }}
            transition={reduce ? { duration: 0 } : QUICK}
            className="mt-auto shrink-0 px-3 pt-4"
          >
            <SpotlightCard
              className="p-4! text-sm"
              spotlightColor="var(--brand)"
              style={
                {
                  '--spotlight-card-surface': 'var(--sunken)',
                  '--spotlight-card-shadow': 'none',
                } as React.CSSProperties
              }
            >
              <p className="font-medium text-ink">Sample data</p>
              <p className="mt-1 text-muted">No phone number is connected yet.</p>
            </SpotlightCard>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.aside>
  );
}
