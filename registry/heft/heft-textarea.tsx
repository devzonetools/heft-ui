"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useId, useState, type ComponentProps, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftTextareaProps extends ComponentProps<"textarea"> {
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

export function HeftTextarea({ label, hint, error, plain, finish, accent, className = "", style, id, rows = 4, maxLength, value, defaultValue, onChange, ...props }: HeftTextareaProps) {
  const own = useId();
  const field = id ?? own;
  const [typed, setTyped] = useState(String(defaultValue ?? "").length);
  const used = value === undefined ? typed : String(value).length;
  return (
    <div
      data-heft-finish={finish}
      data-plain={plain || undefined}
      className={`heft heft-field ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <label htmlFor={field}>{label}</label>
      <span>
        <textarea
          {...props}
          id={field}
          rows={rows}
          maxLength={maxLength}
          value={value}
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${field}-note${maxLength ? ` ${field}-count` : ""}`}
          onChange={(event) => {
            setTyped(event.target.value.length);
            onChange?.(event);
          }}
        />
      </span>
      <div className="heft-field-notes">
        <small id={`${field}-note`} aria-live="polite">{error || hint}</small>
        {maxLength !== undefined && <small id={`${field}-count`}>{`${used} of ${maxLength}`}</small>}
      </div>
    </div>
  );
}
