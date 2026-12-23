import type { CSSProperties } from "react";
import "./heft.css";

/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */

type Finish = "plastic" | "metal" | "clay";

export interface HeftGaugeProps {
  /** What is measured. Read out by screen readers. */
  label: string;
  value: number;
  min?: number;
  max?: number;
  /** Turns 68 into "68%", for example. */
  formatValue?: (value: number) => string;
  /** Width in pixels. */
  size?: number;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

const BODY = "M16 118a104 104 0 0 1 208 0v2q0 10-10 10H26q-10 0-10-10z";
const TRACK = "M40 112a80 80 0 0 1 160 0";
const NEEDLE = "M114 112l4-60q2-5 4 0l4 60z";

export function HeftGauge({ label, value, min = 0, max = 100, formatValue = String, size = 240, finish, accent, className = "", style }: HeftGaugeProps) {
  const share = max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
  const turn = { transform: `rotate(${share * 180 - 90}deg)` };
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={formatValue(value)}
      data-heft-finish={finish}
      className={`heft heft-gauge ${className}`}
      style={{ width: size, ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <svg viewBox="0 0 250 160" aria-hidden="true">
        <path data-part="shadow" d={BODY} />
        <path data-part="wall" d={BODY} transform="translate(0 12)" />
        <path data-part="wall" d={BODY} transform="translate(0 6)" />
        <path data-part="face" d={BODY} />
        <path data-part="track" d={TRACK} />
        <path data-part="fill" d={TRACK} pathLength={100} strokeDasharray={`${share * 100} 200`} />
        <g transform="translate(5 9)">
          <path data-part="soft" d={NEEDLE} style={turn} />
        </g>
        <path data-part="needle" d={NEEDLE} style={turn} />
        <circle data-part="wall" cx="120" cy="117" r="15" />
        <circle data-part="cap" cx="120" cy="111" r="15" />
      </svg>
      <strong>{formatValue(value)}</strong>
    </div>
  );
}
