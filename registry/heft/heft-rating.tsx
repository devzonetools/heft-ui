"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useId, useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftRatingProps {
  /** What is being rated, shown above the stars. */
  label: string;
  value?: number;
  /** Stars at the start. 0 means none yet. */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** How many stars there are. */
  max?: number;
  /** Field name when used in a form. */
  name?: string;
  disabled?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

const STAR = "M28 9l6.2 12.6 13.8 2-10 9.7 2.4 13.8L28 40.6l-12.4 6.5L18 33.3l-10-9.7 13.8-2z";

export function HeftRating({ label, value, defaultValue = 0, onValueChange, max = 5, name, disabled, finish, accent, className = "", style }: HeftRatingProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  return (
    <fieldset
      disabled={disabled}
      data-heft-finish={finish}
      className={`heft heft-rating ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <legend>{label}</legend>
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <label key={star} data-on={star <= current || undefined}>
          <input
            type="radio"
            name={name ?? id}
            value={star}
            aria-label={star === 1 ? "1 star" : `${star} stars`}
            checked={star === current}
            onChange={() => {
              setInner(star);
              onValueChange?.(star);
            }}
          />
          <svg viewBox="0 0 56 62" aria-hidden="true">
            <path d={STAR} />
            <path d={STAR} />
            <g>
              <path d={STAR} />
              <path d={STAR} />
              <path d={STAR} />
              <path d={STAR} />
            </g>
          </svg>
        </label>
      ))}
    </fieldset>
  );
}
