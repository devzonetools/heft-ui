"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftTabsProps {
  /** What the tabs are about. Read out by screen readers. */
  label: string;
  /** One entry per tab. The label also names the tab in your code. */
  items: { label: string; content: ReactNode }[];
  /** Label of the open tab. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftTabs({ label, items, value, defaultValue, onValueChange, finish, accent, className = "", style }: HeftTabsProps) {
  const id = useId();
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const [inner, setInner] = useState(defaultValue ?? items[0]?.label);
  const open = Math.max(0, items.findIndex((item) => item.label === (value ?? inner)));

  const pick = (index: number) => {
    if (index === open) return;
    setInner(items[index].label);
    onValueChange?.(items[index].label);
  };

  return (
    <div
      data-heft-finish={finish}
      className={`heft heft-tabs ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <div role="tablist" aria-label={label}>
        {items.map((item, i) => (
          <button
            key={item.label}
            ref={(element) => {
              tabs.current[i] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-tab-${i}`}
            aria-controls={`${id}-panel-${i}`}
            aria-selected={i === open}
            tabIndex={i === open ? 0 : -1}
            onClick={() => pick(i)}
            onKeyDown={(event) => {
              const last = items.length - 1;
              const next = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last }[event.key];
              if (next === undefined) return;
              event.preventDefault();
              pick(next);
              tabs.current[next]?.focus();
            }}
          >
            {item.label}
          </button>
        ))}
      </div>
      {items.map((item, i) => (
        <div key={item.label} role="tabpanel" id={`${id}-panel-${i}`} aria-labelledby={`${id}-tab-${i}`} tabIndex={0} hidden={i !== open}>
          {item.content}
        </div>
      ))}
    </div>
  );
}
