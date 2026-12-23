"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useId, useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftKeysProps {
  /** What is being chosen. Read out by screen readers. */
  label: string;
  /** The choices, as plain words or as a value with its own label. */
  options: (string | { value: string; label: string })[];
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Field name when used in a form. */
  name?: string;
  disabled?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftKeys({ label, options, value, defaultValue, onValueChange, name, disabled, finish, accent, className = "", style }: HeftKeysProps) {
  const id = useId();
  const choices = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const [inner, setInner] = useState(defaultValue ?? choices[0]?.value);
  const current = value ?? inner;
  return (
    <fieldset
      aria-label={label}
      disabled={disabled}
      data-heft-finish={finish}
      className={`heft heft-keys ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      {choices.map((choice) => (
        <label key={choice.value} className="heft-button" data-tone="base">
          <input
            type="radio"
            name={name ?? id}
            value={choice.value}
            checked={choice.value === current}
            onChange={() => {
              setInner(choice.value);
              onValueChange?.(choice.value);
            }}
          />
          {choice.label}
        </label>
      ))}
    </fieldset>
  );
}
