"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useId, type CSSProperties, type ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftAccordionProps {
  /** One entry per section. Each label must be different. */
  items: { label: string; content: ReactNode }[];
  /** Label of the section that is open at the start. */
  defaultOpen?: string;
  /** Closes the open section when another one opens. */
  single?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftAccordion({ items, defaultOpen, single, finish, accent, className = "", style }: HeftAccordionProps) {
  const id = useId();
  return (
    <div
      data-heft-finish={finish}
      className={`heft heft-accordion ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      {items.map((item) => (
        <details key={item.label} name={single ? id : undefined} open={item.label === defaultOpen}>
          <summary>
            {item.label}
            <i aria-hidden="true">
              <svg viewBox="0 0 24 24"><path d="M6 9.5l6 6 6-6" /></svg>
            </i>
          </summary>
          <div>{item.content}</div>
        </details>
      ))}
    </div>
  );
}
