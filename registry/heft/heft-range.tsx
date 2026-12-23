"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftRangeProps {
  /** Read out by screen readers. */
  label: string;
  /** The lower and the upper value. */
  value?: [number, number];
  defaultValue?: [number, number];
  onValueChange?: (value: [number, number]) => void;
  min?: number;
  max?: number;
  step?: number;
  /** What screen readers call each grip, after the label. */
  ends?: [string, string];
  /** Turns a value into words for screen readers, for example 40 into "$40". */
  formatValue?: (value: number) => string;
  /** Field name when used in a form. Both values are sent under it, the lower one first. */
  name?: string;
  disabled?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftRange({ label, value, defaultValue, onValueChange, min = 0, max = 100, step = 1, ends = ["from", "to"], formatValue, name, disabled, finish, accent, className = "", style }: HeftRangeProps) {
  const [inner, setInner] = useState<[number, number]>(defaultValue ?? [min, max]);
  const [low, high] = value ?? inner;
  const at = (v: number) => `calc(24px + (100% - 48px) * ${(max > min ? Math.min(1, Math.max(0, (v - min) / (max - min))) : 0).toFixed(4)})`;

  const move = (end: number, to: number) => {
    const next: [number, number] = end ? [low, Math.max(to, low)] : [Math.min(to, high), high];
    if (next[0] === low && next[1] === high) return;
    setInner(next);
    onValueChange?.(next);
  };

  return (
    <div
      role="group"
      aria-label={label}
      data-heft-finish={finish}
      /* When both grips meet at the far end, only the lower one can still move, so it goes on top. */
      data-low-first={low > (min + max) / 2 ? "" : undefined}
      className={`heft heft-range ${className}`}
      style={{ "--a": at(low), "--b": at(high), ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      {[low, high].map((v, end) => (
        <input
          key={end}
          type="range"
          className="heft-slider"
          aria-label={`${label}, ${ends[end]}`}
          aria-valuetext={formatValue?.(v)}
          name={name}
          min={min}
          max={max}
          step={step}
          value={v}
          disabled={disabled}
          onChange={(event) => move(end, event.target.valueAsNumber)}
        />
      ))}
    </div>
  );
}
