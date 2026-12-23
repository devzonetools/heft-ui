"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftStepperProps {
  /** Read out by screen readers. */
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Field name when used in a form. */
  name?: string;
  disabled?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftStepper({ label, value, defaultValue, onValueChange, min = 0, max = 99, step = 1, name, disabled, finish, accent, className = "", style }: HeftStepperProps) {
  const [inner, setInner] = useState(defaultValue ?? min);
  /** What is being typed, until it is finished. */
  const [draft, setDraft] = useState<string | null>(null);
  const [said, setSaid] = useState("");
  const current = value ?? inner;

  const set = (next: number) => {
    const clean = Math.min(max, Math.max(min, Number(next.toFixed(6))));
    setDraft(null);
    if (clean === current) return;
    setInner(clean);
    onValueChange?.(clean);
    return clean;
  };
  const press = (by: number) => {
    const next = set(current + by);
    if (next !== undefined) setSaid(String(next));
  };
  const finishTyping = () => {
    if (draft === null) return;
    if (draft.trim() === "" || Number.isNaN(Number(draft))) setDraft(null);
    else set(Number(draft));
  };

  return (
    <div
      role="group"
      aria-label={label}
      data-heft-finish={finish}
      className={`heft heft-stepper ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <button type="button" className="heft-button" data-tone="base" aria-label={`${label}: less`} disabled={disabled || current <= min} onClick={() => press(-step)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>
      </button>
      <input
        type="text"
        inputMode="decimal"
        autoComplete="off"
        role="spinbutton"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={current}
        name={name}
        disabled={disabled}
        value={draft ?? current}
        onChange={(event) => setDraft(event.target.value)}
        onBlur={finishTyping}
        onKeyDown={(event) => {
          if (event.key === "Enter") finishTyping();
          else if (event.key === "ArrowUp") set(current + step);
          else if (event.key === "ArrowDown") set(current - step);
          else return;
          if (event.key !== "Enter") event.preventDefault();
        }}
      />
      <button type="button" className="heft-button" aria-label={`${label}: more`} disabled={disabled || current >= max} onClick={() => press(step)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16M12 4v16" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg>
      </button>
      <span className="heft-sr" role="status">{said}</span>
    </div>
  );
}
