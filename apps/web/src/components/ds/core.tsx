import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'quiet';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  loading?: boolean;
};

const buttonBase =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control border px-4 text-sm font-medium transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50 disabled:cursor-not-allowed disabled:opacity-50';

const buttonVariants: Record<ButtonVariant, string> = {
  primary: 'border-transparent bg-accent text-white hover:brightness-95 active:brightness-90',
  secondary: 'border-control bg-surface text-ink hover:bg-sunken active:bg-sunken',
  quiet: 'border-transparent text-muted hover:bg-sunken active:bg-sunken',
};

export const buttonClass = (variant: ButtonVariant = 'primary') =>
  `${buttonBase} ${buttonVariants[variant]}`;

export const fieldClass =
  'mt-1.5 min-h-11 w-full rounded-control border border-control bg-surface px-3 py-2 text-sm font-normal text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-ink/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-2 aria-invalid:border-ink/50';

export const panelClass = 'rounded-panel border border-line bg-surface p-5';

export function Button({
  variant = 'primary',
  loading,
  disabled,
  children,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      {...props}
      disabled={disabled || loading}
      aria-busy={loading}
      className={`${buttonClass(variant)} ${className}`}
    >
      {loading && (
        <span
          aria-hidden
          className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
        />
      )}
      {children}
    </button>
  );
}

export function TextField({
  label,
  error,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string; error?: string }) {
  const auto = useId();
  const id = `${props.id ?? auto}-error`;
  return (
    <label className="block text-sm font-medium text-ink">
      {label}
      <input
        {...props}
        className={fieldClass}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? id : undefined}
      />
      {error && (
        <span id={id} className="mt-1 block font-normal text-ink">
          ! {error}
        </span>
      )}
    </label>
  );
}

export function Switch({
  label,
  ...props
}: InputHTMLAttributes<HTMLInputElement> & { label: string }) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 text-sm text-ink">
      {label}
      <input
        type="checkbox"
        role="switch"
        {...props}
        className="relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-track transition-colors before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-white before:transition-transform checked:bg-accent checked:before:translate-x-4 motion-reduce:transition-none"
      />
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
