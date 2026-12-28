'use client';

import {
  useId,
  type ComponentProps,
  type ComponentType,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { AnimatePresence, motion, type HTMLMotionProps, type MotionProps } from 'framer-motion';
import { FAST, SPRING_PRESS, useFinePointer } from '../motion';

type ButtonVariant = 'primary' | 'secondary' | 'quiet';

type ButtonProps = Omit<HTMLMotionProps<'button'>, 'children'> & {
  variant?: ButtonVariant;
  loading?: boolean;
  children?: ReactNode;
};

const buttonBase =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control border px-4 text-sm font-medium transition-[background-color,border-color,color,filter] duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50 disabled:cursor-not-allowed disabled:opacity-50';

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'border-transparent bg-accent text-white hover:brightness-95 active:brightness-90',
  secondary: 'border-control bg-surface text-ink hover:bg-sunken active:bg-sunken',
  quiet: 'border-transparent text-muted hover:bg-sunken active:bg-sunken',
};

export const buttonClass = (variant: ButtonVariant = 'primary') =>
  `${buttonBase} ${buttonVariants[variant]}`;

export const fieldClass =
  'mt-1.5 min-h-11 w-full rounded-control border border-control bg-surface px-3 py-2 text-sm font-normal text-ink transition-[border-color,background-color] duration-200 motion-reduce:transition-none placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-2 aria-invalid:border-ink/50';

export const panelClass = 'rounded-panel border border-line bg-surface p-5';

const MotionLink = motion.create(Link);

type AnimatedLinkProps = ComponentProps<typeof Link> & {
  whileHover?: MotionProps['whileHover'];
  whileTap?: MotionProps['whileTap'];
  transition?: MotionProps['transition'];
};

const AnimatedLink = MotionLink as unknown as ComponentType<AnimatedLinkProps>;

export function Button({
  variant = 'primary',
  loading,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  const fine = useFinePointer();
  const off = Boolean(disabled || loading);
  return (
    <motion.button
      type="button"
      {...props}
      disabled={off}
      aria-busy={loading}
      whileHover={fine && !off ? { scale: 1.02, y: -1 } : undefined}
      whileTap={off ? undefined : { scale: 0.97 }}
      transition={SPRING_PRESS}
      className={`${buttonClass(variant)} ${className}`}
    >
      {loading && (
        <span
          aria-hidden
          className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
        />
      )}
      {children}
    </motion.button>
  );
}

type ButtonLinkProps = Omit<ComponentProps<typeof Link>, 'className' | 'children'> & {
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
};

export function ButtonLink({
  variant = 'primary',
  className = '',
  children,
  ...props
}: ButtonLinkProps) {
  const fine = useFinePointer();
  return (
    <AnimatedLink
      {...props}
      whileHover={fine ? { scale: 1.02, y: -1 } : undefined}
      whileTap={{ scale: 0.97 }}
      transition={SPRING_PRESS}
      className={`${buttonClass(variant)} ${className}`}
    >
      {children}
    </AnimatedLink>
  );
}

type TextLinkProps = Omit<ComponentProps<typeof Link>, 'className' | 'children'> & {
  className?: string;
  children: ReactNode;
};

export function TextLink({ className = '', children, ...props }: TextLinkProps) {
  const fine = useFinePointer();
  return (
    <AnimatedLink
      {...props}
      whileHover={fine ? { x: 2 } : undefined}
      whileTap={{ scale: 0.98 }}
      transition={FAST}
      className={`inline-block ${className}`}
    >
      {children}
    </AnimatedLink>
  );
}

export function TextField({
  label,
  error,
  ...props
}: Omit<HTMLMotionProps<'input'>, 'children'> & { label: string; error?: string }) {
  const auto = useId();
  const id = `${props.id ?? auto}-error`;
  const fine = useFinePointer();
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <motion.input
        {...props}
        className={fieldClass}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? id : undefined}
        whileHover={fine && !props.disabled ? { y: -0.5 } : undefined}
        whileFocus={{ y: -1 }}
        transition={FAST}
      />
      <AnimatePresence initial={false}>
        {error && (
          <motion.span
            key="error"
            id={id}
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={FAST}
            className="mt-1 block font-normal text-ink"
          >
            ! {error}
          </motion.span>
        )}
      </AnimatePresence>
    </label>
  );
}

export function Switch({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  const fine = useFinePointer();
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 text-sm text-ink">
      {label}
      <motion.span
        className="inline-flex"
        whileHover={fine ? { scale: 1.05 } : undefined}
        whileTap={{ scale: 0.94 }}
        transition={SPRING_PRESS}
      >
        <input
          type="checkbox"
          role="switch"
          {...props}
          className="relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-track transition-colors duration-200 before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-white before:transition-transform before:duration-200 before:ease-[cubic-bezier(0.23,1,0.32,1)] checked:bg-accent checked:before:translate-x-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50 motion-reduce:transition-none motion-reduce:before:transition-none"
        />
      </motion.span>
    </label>
  );
}

const marks = { active: '●', pending: '◐', idle: '○', problem: '!' };
export type Tone = keyof typeof marks;

export function Badge({ tone = 'idle', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sunken px-2.5 py-0.5 text-xs font-medium text-ink">
      <span aria-hidden>{marks[tone]}</span>
      {children}
    </span>
  );
}

export function Skeleton({ className = 'h-4 w-full' }) {
  return (
    <div
      aria-hidden
      className={`animate-pulse rounded-control bg-sunken motion-reduce:animate-none ${className}`}
    />
  );
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-panel border border-dashed border-control p-8 text-center text-ink">
      <p className="font-medium">{title}</p>
      <div className="mt-2 text-sm text-muted">{children}</div>
    </div>
  );
}
