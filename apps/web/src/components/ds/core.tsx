import { useId, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode } from 'react';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'quiet';
  loading?: boolean;
};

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
      className={`btn btn-${variant} ${className}`}
    >
      {loading && (
        <span
          aria-hidden
          className="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent"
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
    <label className="block text-sm font-medium">
      {label}
      <input
        {...props}
        className="field"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? id : undefined}
      />
      {error && (
        <span id={id} className="mt-1 block font-normal">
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
    <label className="flex cursor-pointer items-center justify-between gap-4 text-sm">
      {label}
      <input
        type="checkbox"
        role="switch"
        {...props}
        className="relative h-6 w-10 shrink-0 cursor-pointer appearance-none rounded-full bg-control transition before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-white before:transition checked:bg-accent checked:before:translate-x-4"
      />
    </label>
  );
}

const marks = { active: '●', pending: '◐', idle: '○', problem: '!' };
export type Tone = keyof typeof marks;

export function Badge({ tone = 'idle', children }: { tone?: Tone; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-sunken px-2.5 py-0.5 text-xs font-medium">
      <span aria-hidden>{marks[tone]}</span>
      {children}
    </span>
  );
}

export function Skeleton({ className = 'h-4 w-full' }) {
  return <div aria-hidden className={`animate-pulse rounded-control bg-sunken ${className}`} />;
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-panel border border-dashed border-control p-8 text-center">
      <p className="font-medium">{title}</p>
      <div className="mt-2 text-sm text-muted">{children}</div>
    </div>
  );
}
