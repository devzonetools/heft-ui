"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import type { ComponentProps, CSSProperties, PointerEvent } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftTiltCardProps extends ComponentProps<"div"> {
  tone?: "base" | "accent";
  /** The most it leans, in degrees. */
  tilt?: number;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
}

export function HeftTiltCard({ tone = "base", tilt = 12, finish, accent, className = "", style, children, ...props }: HeftTiltCardProps) {
  const lean = (event: PointerEvent<HTMLDivElement>) => {
    props.onPointerMove?.(event);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = event.currentTarget;
    const box = card.getBoundingClientRect();
    const share = (at: number, from: number, size: number) => Math.min(1, Math.max(-1, ((at - from) / size) * 2 - 1)).toFixed(3);
    card.style.setProperty("--x", share(event.clientX, box.left, box.width));
    card.style.setProperty("--y", share(event.clientY, box.top, box.height));
    card.dataset.on = "";
  };
  const settle = (event: PointerEvent<HTMLDivElement>) => {
    props.onPointerLeave?.(event);
    event.currentTarget.style.setProperty("--x", "0");
    event.currentTarget.style.setProperty("--y", "0");
    delete event.currentTarget.dataset.on;
  };
  return (
    <div
      {...props}
      data-tone={tone}
      data-heft-finish={finish}
      className={`heft heft-tilt ${className}`}
      style={{ "--heft-tilt": tilt, ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      onPointerMove={lean}
      onPointerLeave={settle}
    >
      <div>{children}</div>
    </div>
  );
}
