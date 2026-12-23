"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useId, useState, type ComponentProps, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftCodeProps extends Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "maxLength" | "size"> {
  /** Shown above the slots. */
  label: string;
  /** How many slots there are. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Called with the code when the last slot is filled. */
  onComplete?: (value: string) => void;
  /** Lets letters in as well as numbers. They turn into capitals. */
  letters?: boolean;
  /** A short tip under the slots. */
  hint?: string;
  /** What to fix. Replaces the hint and marks the slots. */
  error?: string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
}

export function HeftCode({ label, length = 6, value, defaultValue = "", onValueChange, onComplete, letters, hint, error, finish, accent, className = "", style, id, onChange, ...props }: HeftCodeProps) {
  const own = useId();
  const field = id ?? own;
  const [inner, setInner] = useState(defaultValue);
  const current = (value ?? inner).slice(0, length);

  return (
    <div
      data-heft-finish={finish}
      className={`heft heft-field heft-code ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <label htmlFor={field}>{label}</label>
      {/* One real field lies over the slots, so pasting, autofill and screen readers see a single code. */}
      <span data-wrong={error ? "" : undefined}>
        <input
          inputMode={letters ? "text" : "numeric"}
          autoComplete="one-time-code"
          autoCapitalize={letters ? "characters" : undefined}
          spellCheck={false}
          {...props}
          type="text"
          id={field}
          value={current}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${field}-note`}
          onSelect={(event) => {
            /* The next character always goes at the end. */
            const box = event.currentTarget;
            const end = box.value.length;
            if (box.selectionStart === box.selectionEnd && box.selectionEnd !== end) box.setSelectionRange(end, end);
          }}
          onChange={(event) => {
            const next = event.target.value.toUpperCase().replace(letters ? /[^A-Z0-9]/g : /\D/g, "").slice(0, length);
            onChange?.(event);
            if (next === current) return;
            setInner(next);
            onValueChange?.(next);
            if (next.length === length) onComplete?.(next);
          }}
        />
        {Array.from({ length }, (_, i) => (
          <i key={i} aria-hidden="true" data-next={i === Math.min(current.length, length - 1) ? "" : undefined}>
            {current[i] && <b key={current[i]}>{current[i]}</b>}
          </i>
        ))}
      </span>
      <small id={`${field}-note`} aria-live="polite">{error || hint}</small>
    </div>
  );
}
