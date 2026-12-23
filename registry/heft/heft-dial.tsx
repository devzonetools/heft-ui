"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftDialProps {
  /** Read out by screen readers. */
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Number of gaps between the marks around the dial. */
  ticks?: number;
  /** Width in pixels. */
  size?: number;
  /** Turns the value into words for screen readers, for example 40 into "40 percent". */
  formatValue?: (value: number) => string;
  disabled?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

const SWEEP = 270;

export function HeftDial({ label, value, defaultValue, onValueChange, min = 0, max = 10, step = 1, ticks, size = 204, formatValue, disabled, finish, accent, className = "", style }: HeftDialProps) {
  const [inner, setInner] = useState(defaultValue ?? min);
  const current = value ?? inner;
  const drag = useRef({ angle: 0, raw: 0 });
  const share = max > min ? Math.min(1, Math.max(0, (current - min) / (max - min))) : 0;
  const marks = Math.max(1, Math.round(ticks ?? Math.min(20, (max - min) / step)));

  const set = (next: number) => {
    const stepped = min + Math.round((next - min) / step) * step;
    const clean = Math.min(max, Math.max(min, Number(stepped.toFixed(6))));
    if (clean === current) return;
    setInner(clean);
    onValueChange?.(clean);
  };

  const angleAt = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return (Math.atan2(event.clientY - box.top - box.height / 2, event.clientX - box.left - box.width / 2) * 180) / Math.PI;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { angle: angleAt(event), raw: current };
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const angle = angleAt(event);
    let turned = angle - drag.current.angle;
    if (turned > 180) turned -= 360;
    if (turned < -180) turned += 360;
    const raw = Math.min(max, Math.max(min, drag.current.raw + (turned / SWEEP) * (max - min)));
    drag.current = { angle, raw };
    set(raw);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const steps: Record<string, number> = { ArrowUp: 1, ArrowRight: 1, ArrowDown: -1, ArrowLeft: -1, PageUp: 5, PageDown: -5 };
    if (event.key in steps) set(current + steps[event.key] * step);
    else if (event.key === "Home") set(min);
    else if (event.key === "End") set(max);
    else return;
    event.preventDefault();
  };

  return (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={current}
      aria-valuetext={formatValue?.(current)}
      aria-disabled={disabled || undefined}
      data-heft-finish={finish}
      className={`heft heft-dial ${className}`}
      style={{ "--heft-size": `${size}px`, "--heft-turn": `${share * SWEEP - SWEEP / 2}deg`, ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onKeyDown={onKeyDown}
    >
      <svg viewBox="-100 -100 200 200" aria-hidden="true">
        {Array.from({ length: marks + 1 }, (_, i) => (
          <line key={i} y1="-96" y2="-86" transform={`rotate(${(i / marks) * SWEEP - SWEEP / 2})`} data-on={i / marks <= share + 0.001 ? "" : undefined} />
        ))}
      </svg>
      <span className="heft-dial-body" />
      <span className="heft-dial-grip" />
      <span className="heft-dial-cap" />
      <span className="heft-dial-mark" />
    </div>
  );
}
