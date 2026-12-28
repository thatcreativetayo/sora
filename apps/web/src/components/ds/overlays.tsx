'use client';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Button, panelClass } from './core';
import { DRAWER, FAST, QUICK, useFinePointer } from '../motion';

export function Menu({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      root.current?.querySelector('button')?.focus();
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <Button
        variant="quiet"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((value) => !value)}
      >
        {label}
      </Button>
      <AnimatePresence>
        {open && (
          <motion.div
            id={id}
            initial={{ opacity: 0, scale: 0.95, y: -6 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -6 }}
            transition={QUICK}
            style={{ transformOrigin: 'top right' }}
            className={`${panelClass} absolute top-full right-0 z-30 mt-2 w-64 text-sm text-ink shadow-overlay`}
          >
            {children}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function Drawer({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const openRef = useRef(false);
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  openRef.current = open;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
  }, [open]);

  return (
    <>
      <Button variant="quiet" onClick={() => setOpen(true)}>
        {label}
      </Button>
      <motion.dialog
        ref={ref}
        aria-label={label}
        initial={false}
        animate={
          open
            ? { x: '0%', opacity: 1 }
            : reduce
              ? { x: '0%', opacity: 0 }
              : { x: '-100%', opacity: 0.6 }
        }
        transition={reduce ? FAST : DRAWER}
        onAnimationComplete={() => {
          if (!openRef.current && ref.current?.open) ref.current.close();
        }}
        onCancel={(event) => {
          event.preventDefault();
          setOpen(false);
        }}
        onClose={() => {
          if (openRef.current) setOpen(false);
        }}
        onClick={(event) => {
          const target = event.target as Element;
          if (target === ref.current || target.closest('a')) setOpen(false);
        }}
        className="m-0 h-dvh max-h-dvh w-72 max-w-[85vw] border-0 bg-surface p-4 text-ink shadow-overlay backdrop:bg-black/40"
      >
        <Button variant="quiet" className="mb-3" onClick={() => setOpen(false)}>
          Close
        </Button>
        {children}
      </motion.dialog>
    </>
  );
}

export function Tooltip({ text, children }: { text: string; children: ReactNode }) {
  const id = useId();
  const fine = useFinePointer();
  const [visible, setVisible] = useState(false);
  const show = () => setVisible(true);
  const hide = () => setVisible(false);
  return (
    <span
      className="relative inline-block"
      onPointerEnter={fine ? show : undefined}
      onPointerLeave={fine ? hide : undefined}
      onFocus={show}
      onBlur={hide}
    >
      <Button variant="secondary" aria-describedby={id}>
        {children}
      </Button>
      <motion.span
        id={id}
        role="tooltip"
        aria-hidden={!visible}
        initial={false}
        animate={visible ? { opacity: 1, scale: 1, y: 0 } : { opacity: 0, scale: 0.95, y: 4 }}
        transition={FAST}
        style={{ transformOrigin: 'bottom left' }}
        className="pointer-events-none absolute bottom-full left-0 z-20 mb-1 w-48 rounded-control bg-ink p-2 text-xs text-canvas"
      >
        {text}
      </motion.span>
    </span>
  );
}
