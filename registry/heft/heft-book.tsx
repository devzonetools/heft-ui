"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftBookProps {
  /** The title of the book. Read out by screen readers. */
  label: string;
  /** The front cover first and the back cover last. An even number, so every sheet has two sides. */
  pages: ReactNode[];
  /** How many sheets are turned over. 0 is the closed book. */
  turned?: number;
  defaultTurned?: number;
  onTurnedChange?: (turned: number) => void;
  /** Names of the two arrow keys, for screen readers. */
  arrowLabels?: [string, string];
  /** Tells people where they are. */
  formatPlace?: (from: number, to: number, of: number) => string;
  finish?: Finish;
  /** Colour of the covers. Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

const place = (from: number, to: number, of: number) => (from === to ? `Page ${from} of ${of}` : `Pages ${from} and ${to} of ${of}`);

export function HeftBook({ label, pages, turned, defaultTurned = 0, onTurnedChange, arrowLabels = ["Previous page", "Next page"], formatPlace = place, finish, accent, className = "", style }: HeftBookProps) {
  const sheets = Math.ceil(pages.length / 2);
  const [inner, setInner] = useState(defaultTurned);
  const at = Math.min(sheets, Math.max(0, turned ?? inner));
  const down = useRef<number | null>(null);

  const go = (by: number) => {
    const next = Math.min(sheets, Math.max(0, at + by));
    if (next === at) return;
    setInner(next);
    onTurnedChange?.(next);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.target as Element).closest("input, select, textarea")) return;
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -sheets, End: sheets };
    if (!(event.key in steps)) return;
    event.preventDefault();
    go(steps[event.key]);
  };
  /* A swipe turns a page. So does a tap on either half. */
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const from = down.current;
    down.current = null;
    if (from === null || (event.target as Element).closest("a, button, input, select, textarea")) return;
    const moved = event.clientX - from;
    const box = event.currentTarget.getBoundingClientRect();
    if (Math.abs(moved) > 30) go(moved < 0 ? 1 : -1);
    else if (Math.abs(moved) < 6 && getSelection()?.isCollapsed !== false) go(event.clientX > box.left + box.width / 2 || at === 0 ? 1 : -1);
  };
  const arrow = (by: number, d: string) => (
    <button type="button" className="heft-button" data-tone="base" aria-label={arrowLabels[by < 0 ? 0 : 1]} aria-disabled={(by < 0 ? at === 0 : at === sheets) || undefined} onClick={() => go(by)}>
      <svg className="heft-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
    </button>
  );
  const first = Math.max(1, at * 2);
  const last = Math.min(pages.length, at * 2 + 1);

  return (
    <div
      role="group"
      aria-label={label}
      data-heft-finish={finish}
      data-at={at === 0 ? "start" : at === sheets ? "end" : undefined}
      className={`heft heft-book ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      onKeyDown={onKeyDown}
    >
      <div
        onPointerDown={(event) => {
          down.current = event.button === 0 ? event.clientX : null;
        }}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          down.current = null;
        }}
      >
        <div>
          {/* The paper already read, and the paper still to read. */}
          {at > 0 && <i data-read="" style={{ "--n": Math.min(6, at) } as CSSProperties} />}
          {at < sheets && <i style={{ "--n": Math.min(6, sheets - at) } as CSSProperties} />}
          {Array.from({ length: sheets }, (_, i) => {
            const over = i < at;
            const side = (page: number, shown: boolean) => (
              <div inert={!shown} data-cover={page === 0 || page === sheets * 2 - 1 ? "" : undefined}>
                {pages[page]}
              </div>
            );
            return (
              <div key={i} style={{ transform: `translateZ(${over ? i + 1 : sheets - i}px) rotateY(${over ? -180 : 0}deg)`, zIndex: over ? i + 1 : sheets - i }}>
                {side(i * 2, i === at)}
                {side(i * 2 + 1, i === at - 1)}
              </div>
            );
          })}
        </div>
      </div>
      <div>
        {arrow(-1, "M14.5 6l-6 6 6 6")}
        <span aria-live="polite">{formatPlace(first, last, pages.length)}</span>
        {arrow(1, "M9.5 6l6 6-6 6")}
      </div>
    </div>
  );
}
