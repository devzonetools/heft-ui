"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useState, type ComponentProps, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftBadgeProps extends ComponentProps<"span"> {
  /** "accent" to stand out, "base" for quiet labels. */
  tone?: "accent" | "base";
  size?: "md" | "lg";
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
}

export function HeftBadge({ tone = "accent", size = "md", finish, accent, className = "", style, children, ...props }: HeftBadgeProps) {
  /* Hops when its text or number changes, but not when it first appears. */
  const text = typeof children === "string" || typeof children === "number" ? String(children) : "";
  const [shown, setShown] = useState(text);
  const [hops, setHops] = useState(0);
  if (text !== shown) {
    setShown(text);
    setHops(hops + 1);
  }
  return (
    <span
      data-tone={tone}
      data-size={size}
      data-hop={hops ? (hops % 2 ? "odd" : "even") : undefined}
      data-heft-finish={finish}
      className={`heft heft-badge ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      {...props}
    >
      {children}
    </span>
  );
}
