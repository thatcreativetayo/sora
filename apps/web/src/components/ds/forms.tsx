'use client';
import { useEffect, useId, useState, type InputHTMLAttributes } from 'react';
import { AnimatePresence, motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { Button, fieldClass } from './core';
import { FAST, SPRING_SOFT, useFinePointer } from '../motion';

type Labelled = { label: string };

export function Select({
  label,
  options,
  ...p
}: Omit<HTMLMotionProps<'select'>, 'children'> & Labelled & { options: string[] }) {
  const fine = useFinePointer();
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <motion.select
        {...p}
        className={fieldClass}
        whileHover={fine && !p.disabled ? { y: -0.5 } : undefined}
        whileFocus={{ y: -1 }}
        transition={FAST}
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </motion.select>
    </label>
  );
}

export function Textarea({
  label,
  ...p
}: Omit<HTMLMotionProps<'textarea'>, 'children'> & Labelled) {
  const fine = useFinePointer();
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <motion.textarea
        rows={4}
        {...p}
        className={`${fieldClass} min-h-28 resize-y`}
        whileHover={fine && !p.disabled ? { y: -0.5 } : undefined}
        whileFocus={{ y: -1 }}
        transition={FAST}
      />
    </label>
  );
}

export function Combobox({
  label,
  options,
  ...p
}: Omit<HTMLMotionProps<'input'>, 'children'> & Labelled & { options: string[] }) {
  const id = useId();
  const fine = useFinePointer();
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <motion.input
        {...p}
        list={id}
        className={fieldClass}
        whileHover={fine && !p.disabled ? { y: -0.5 } : undefined}
        whileFocus={{ y: -1 }}
        transition={FAST}
      />
      <datalist id={id}>
        {options.map((o) => (
          <option key={o} value={o} />
        ))}
      </datalist>
    </label>
  );
}

export function Choice({
  label,
  type = 'checkbox',
  ...p
}: InputHTMLAttributes<HTMLInputElement> & Labelled) {
  const fine = useFinePointer();
  return (
    <motion.label
      initial="rest"
      animate="rest"
      whileHover={fine ? 'hover' : undefined}
      whileTap="tap"
      className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink"
    >
      <motion.span
        variants={{ rest: { scale: 1 }, hover: { scale: 1.08 }, tap: { scale: 0.9 } }}
        transition={SPRING_SOFT}
        className="inline-flex"
      >
        <input {...p} type={type} className="size-4 accent-accent" />
      </motion.span>
      {label}
    </motion.label>
  );
}

export function Tabs({ tabs }: { tabs: { name: string; content: React.ReactNode }[] }) {
  const [active, set] = useState(0);
  const reduce = useReducedMotion();
  const fine = useFinePointer();
  useEffect(
    () =>
      set(
        Math.max(
          0,
          tabs.findIndex((t) => `#${encodeURI(t.name)}` === location.hash),
        ),
      ),
    [],
  );
  const setActive = (i: number) => {
    set(i);
    history.replaceState(null, '', `#${encodeURI(tabs[i]!.name)}`);
  };
  const id = useId();
  return (
    <div>
      <div role="tablist" className="flex gap-4 overflow-x-auto border-b border-line">
        {tabs.map((t, i) => (
          <motion.button
            key={t.name}
            id={`${id}t${i}`}
            role="tab"
            type="button"
            aria-selected={i === active}
            aria-controls={`${id}p${i}`}
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key === 'Home' || e.key === 'End') {
                e.preventDefault();
                setActive(e.key === 'Home' ? 0 : tabs.length - 1);
              }
              const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
              if (!step) return;
              const next = (i + step + tabs.length) % tabs.length;
              setActive(next);
              document.getElementById(`${id}t${next}`)?.focus();
            }}
            whileHover={fine ? { y: -1 } : undefined}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_SOFT}
            className={`relative min-h-11 cursor-pointer text-sm transition-colors duration-200 hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50 ${i === active ? 'font-medium text-ink' : 'text-muted'}`}
          >
            {t.name}
            {i === active && (
              <motion.span
                layoutId={`${id}-tab`}
                transition={reduce ? { duration: 0 } : SPRING_SOFT}
                className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-accent/50"
              />
            )}
          </motion.button>
        ))}
      </div>
      {tabs.map((t, i) => (
        <motion.div
          key={t.name}
          id={`${id}p${i}`}
          role="tabpanel"
          aria-labelledby={`${id}t${i}`}
          hidden={i !== active}
          initial={false}
          animate={i === active ? { opacity: 1, y: 0 } : { opacity: 0, y: 4 }}
          transition={FAST}
          className="pt-4"
        >
          {t.content}
        </motion.div>
      ))}
    </div>
  );
}

export function Pagination({ total, size = 25 }: { total: number; size?: number }) {
  const [page, setPage] = useState(0);
  const end = Math.min(total, (page + 1) * size);
  return (
    <nav aria-label="Pagination" className="flex items-center gap-3 text-sm text-muted">
      <Button variant="secondary" disabled={!page} onClick={() => setPage(page - 1)}>
        Previous
      </Button>
      <span className="inline-grid overflow-hidden tabular-nums">
        <AnimatePresence initial={false}>
          <motion.span
            key={page}
            initial={{ opacity: 0, x: 6 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -6 }}
            transition={FAST}
            className="col-start-1 row-start-1 whitespace-nowrap"
          >
            {page * size + 1}–{end} of {total}
          </motion.span>
        </AnimatePresence>
      </span>
      <Button variant="secondary" disabled={end >= total} onClick={() => setPage(page + 1)}>
        Next
      </Button>
    </nav>
  );
}
