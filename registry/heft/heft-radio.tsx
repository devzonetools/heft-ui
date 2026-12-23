"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useId, useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftRadioProps {
  /** The question, shown above the choices. */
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

export function HeftRadio({ label, options, value, defaultValue, onValueChange, name, disabled, finish, accent, className = "", style }: HeftRadioProps) {
  const id = useId();
  const choices = options.map((o) => (typeof o === "string" ? { value: o, label: o } : o));
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  return (
    <fieldset
      disabled={disabled}
      data-heft-finish={finish}
      className={`heft heft-radio ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <legend>{label}</legend>
      {choices.map((choice) => (
        <label key={choice.value}>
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
          <span />
          <span>{choice.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
