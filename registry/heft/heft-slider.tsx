"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useState, type ComponentProps, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftSliderProps extends Omit<ComponentProps<"input">, "type" | "value" | "defaultValue" | "min" | "max" | "step" | "size"> {
  /** Read out by screen readers. */
  label: string;
  value?: number;
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
}

export function HeftSlider({ label, value, defaultValue, onValueChange, min = 0, max = 100, step = 1, finish, accent, className = "", style, onChange, ...props }: HeftSliderProps) {
  const [inner, setInner] = useState(defaultValue ?? min);
  const current = value ?? inner;
  const share = max > min ? Math.min(1, Math.max(0, (current - min) / (max - min))) : 0;
  return (
    <input
      {...props}
      type="range"
      aria-label={label}
      min={min}
      max={max}
      step={step}
      value={current}
      data-heft-finish={finish}
      className={`heft heft-slider ${className}`}
      style={{ "--p": `calc(24px + (100% - 48px) * ${share.toFixed(4)})`, ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      onChange={(event) => {
        onChange?.(event);
        setInner(event.target.valueAsNumber);
        onValueChange?.(event.target.valueAsNumber);
      }}
    />
  );
}
