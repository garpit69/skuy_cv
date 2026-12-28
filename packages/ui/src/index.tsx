import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

// ============================================================
// INPUT BASE — uses Skuy_CV design tokens
// ============================================================
export const inputBase =
  "w-full rounded-lg border border-[var(--line)] bg-[var(--background)] px-3 py-2 text-sm " +
  "text-[var(--ink)] placeholder:text-[var(--muted)] font-[Onest,sans-serif] " +
  "transition focus:border-[var(--accent-ink)] focus:outline-none " +
  "focus:ring-2 focus:ring-[color-mix(in_srgb,var(--accent-ink)_15%,transparent)] " +
  "disabled:bg-[var(--surface)] disabled:cursor-not-allowed dark:bg-[var(--surface)]";

export function TextInput(props: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...props} className={cn(inputBase, props.className)} />;
}

export function TextArea(props: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea rows={4} {...props} className={cn(inputBase, "resize-y", props.className)} />;
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return <select {...props} className={cn(inputBase, props.className)} />;
}

// ============================================================
// FIELD WRAPPER
// ============================================================
export function Field({
  label,
  hint,
  error,
  required,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-baseline gap-1 text-sm font-medium text-[var(--ink)]">
        {label}
        {required ? <span className="text-red-500">*</span> : null}
      </span>
      {children}
      {hint && !error ? (
        <span className="mt-1 block text-xs text-[var(--muted)]">{hint}</span>
      ) : null}
      {error ? <span className="mt-1 block text-xs text-red-500">{error}</span> : null}
    </label>
  );
}

// ============================================================
// BUTTON
// ============================================================
type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";

const buttonVariants: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--accent-ink)] text-white hover:opacity-90 focus:ring-[color-mix(in_srgb,var(--accent-ink)_30%,transparent)]",
  secondary:
    "border border-[var(--line)] bg-[var(--background)] text-[var(--ink)] " +
    "hover:bg-[var(--surface)] focus:ring-[var(--line)] dark:bg-[var(--surface)] dark:hover:bg-[var(--surface-2)]",
  ghost:
    "text-[var(--accent-ink)] border border-[color-mix(in_srgb,var(--accent-ink)_30%,transparent)] " +
    "hover:bg-[color-mix(in_srgb,var(--accent-ink)_10%,transparent)] focus:ring-[color-mix(in_srgb,var(--accent-ink)_20%,transparent)]",
  danger:
    "bg-red-600 text-white hover:bg-red-700 focus:ring-red-600/30",
};

export function Button({
  variant = "primary",
  loading,
  className,
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; loading?: boolean }) {
  return (
    <button
      {...rest}
      disabled={rest.disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold",
        "font-[Onest,sans-serif] transition-all duration-200",
        "focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-55",
        "active:scale-[0.97]",
        buttonVariants[variant],
        className,
      )}
    >
      {loading ? (
        <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
      ) : null}
      {children}
    </button>
  );
}

// ============================================================
// CARD
// ============================================================
export function Card({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-[var(--line)] bg-[var(--background)] p-4 transition hover:border-[var(--subtle)]",
        "dark:bg-[var(--surface)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

// ============================================================
// BADGE
// ============================================================
export function Badge({
  tone = "default",
  children,
}: {
  tone?: "default" | "success" | "warn";
  children: ReactNode;
}) {
  const tones = {
    default:
      "bg-[var(--surface-2)] text-[var(--muted)] dark:bg-[var(--surface)] dark:text-[var(--subtle)]",
    success:
      "bg-[color-mix(in_srgb,var(--accent)_12%,transparent)] text-[var(--accent-ink)]",
    warn:
      "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-semibold tracking-wide",
        tones[tone],
      )}
    >
      {children}
    </span>
  );
}

// ============================================================
// TOGGLE (switch)
// ============================================================
export function Toggle({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors duration-200",
        "disabled:cursor-not-allowed disabled:opacity-50",
        checked
          ? "bg-[var(--accent-ink)]"
          : "bg-[var(--surface-2)] dark:bg-[var(--surface)]",
      )}
    >
      <span
        className={cn(
          "inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200",
          checked ? "translate-x-5" : "translate-x-0.5",
        )}
      />
    </button>
  );
}

// ============================================================
// ALERT
// ============================================================
export function Alert({
  tone = "info",
  className,
  children,
}: {
  tone?: "info" | "error" | "success" | "warn";
  className?: string;
  children: ReactNode;
}) {
  const tones = {
    info:
      "bg-sky-50 text-sky-800 border-sky-200 dark:bg-sky-900/20 dark:text-sky-200 dark:border-sky-800/50",
    error:
      "bg-red-50 text-red-800 border-red-200 dark:bg-red-900/20 dark:text-red-200 dark:border-red-800/50",
    success:
      "bg-[color-mix(in_srgb,var(--accent)_8%,white)] text-[var(--accent-ink)] " +
      "border-[color-mix(in_srgb,var(--accent)_25%,transparent)] " +
      "dark:bg-[color-mix(in_srgb,var(--accent-ink)_12%,transparent)] dark:text-[#2ddaf4] dark:border-[color-mix(in_srgb,var(--accent-ink)_30%,transparent)]",
    warn:
      "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-800/50",
  };
  return (
    <div
      className={cn("rounded-xl border px-4 py-3 text-sm", tones[tone], className)}
      role="alert"
    >
      {children}
    </div>
  );
}
