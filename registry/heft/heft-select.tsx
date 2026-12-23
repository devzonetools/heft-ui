"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useId, type ComponentProps, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftSelectProps extends Omit<ComponentProps<"select">, "children" | "multiple" | "size"> {
  /** Shown above the menu. */
  label: string;
  /** The choices, as plain words or as a value with its own label. */
  options: (string | { value: string; label: string })[];
  onValueChange?: (value: string) => void;
  /** Shown until something is chosen, such as "Choose one". */
  placeholder?: string;
  /** A short tip under the menu. */
  hint?: string;
  /** What to fix. Replaces the hint and marks the menu. */
  error?: string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
}

export function HeftSelect({ label, options, onValueChange, onChange, placeholder, hint, error, finish, accent, className = "", style, id, value, defaultValue, ...props }: HeftSelectProps) {
  const own = useId();
  const field = id ?? own;
  const start = value === undefined ? { defaultValue: defaultValue ?? (placeholder ? "" : undefined) } : { value };
  return (
    <div
      data-heft-finish={finish}
      data-plain
      className={`heft heft-field heft-select ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <label htmlFor={field}>{label}</label>
      <span>
        <select
          {...props}
          {...start}
          id={field}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${field}-note`}
          onChange={(event) => {
            onChange?.(event);
            onValueChange?.(event.target.value);
          }}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((o) => {
            const option = typeof o === "string" ? { value: o, label: o } : o;
            return (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            );
          })}
        </select>
        <i aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6" /></svg>
        </i>
      </span>
      <small id={`${field}-note`} aria-live="polite">{error || hint}</small>
    </div>
  );
}
