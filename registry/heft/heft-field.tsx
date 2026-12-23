"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useId, type ComponentProps, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftFieldProps extends ComponentProps<"input"> {
  /** Shown above the field. */
  label: string;
  /** A short tip under the field. */
  hint?: string;
  /** What to fix. Replaces the hint and marks the field. */
  error?: string;
  /** Leaves out the solid plate around the slot. */
  plain?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
}

export function HeftField({ label, hint, error, plain, finish, accent, className = "", style, id, type = "text", ...props }: HeftFieldProps) {
  const own = useId();
  const field = id ?? own;
  return (
    <div
      data-heft-finish={finish}
      data-plain={plain || undefined}
      className={`heft heft-field ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <label htmlFor={field}>{label}</label>
      <span>
        <input {...props} id={field} type={type} aria-invalid={error ? true : undefined} aria-describedby={`${field}-note`} />
      </span>
      <small id={`${field}-note`} aria-live="polite">{error || hint}</small>
    </div>
  );
}
