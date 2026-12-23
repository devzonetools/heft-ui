import type { CSSProperties } from "react";
import "./heft.css";

/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */

type Finish = "plastic" | "metal" | "clay";

export interface HeftProgressProps {
  value: number;
  max?: number;
  /** What is in progress. Read out by screen readers. */
  label: string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftProgress({ value, max = 100, label, finish, accent, className = "", style }: HeftProgressProps) {
  const current = Math.min(max, Math.max(0, value));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={current}
      data-heft-finish={finish}
      className={`heft heft-progress ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <span><span style={{ width: `${(current / max) * 100}%` }} /></span>
    </div>
  );
}
