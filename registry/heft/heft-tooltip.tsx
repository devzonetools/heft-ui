"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { cloneElement, useId, useState, type CSSProperties, type ReactElement } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftTooltipProps {
  /** The tip. Keep it to a few words. */
  text: string;
  /** One button or link that the tip belongs to. */
  children: ReactElement<{ "aria-describedby"?: string }>;
  side?: "top" | "bottom";
  /** Shows the tip at the start. */
  defaultOpen?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftTooltip({ text, children, side = "top", defaultOpen = false, finish, accent, className = "", style }: HeftTooltipProps) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  return (
    <span
      data-heft-finish={finish}
      className={`heft heft-tooltip ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
      onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
    >
      {cloneElement(children, { "aria-describedby": id })}
      <span role="tooltip" id={id} data-side={side} hidden={!open}>
        {text}
      </span>
    </span>
  );
}
