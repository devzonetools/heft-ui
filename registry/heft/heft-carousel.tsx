"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftCarouselProps {
  /** What the cards are about. Read out by screen readers. */
  label: string;
  /** Three to eight cards work best. */
  items: { label: string; content: ReactNode }[];
  /** Position of the card in front, starting at 0. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Width and height of a card in pixels. */
  width?: number;
  height?: number;
  /** Names of the two arrow keys, for screen readers. */
  arrowLabels?: [string, string];
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftCarousel({ label, items, index, defaultIndex = 0, onIndexChange, width = 210, height = 250, arrowLabels = ["Previous card", "Next card"], finish, accent, className = "", style }: HeftCarouselProps) {
  const count = items.length;
  /** Counts on past the last card, so the ring always turns the short way. */
  const [turned, setTurned] = useState(defaultIndex);
  const [held, setHeld] = useState(0);
  const drag = useRef({ x: 0, last: 0, at: 0, speed: 0, moved: false });
  const wrap = (n: number) => ((n % count) + count) % count;
  const short = (by: number) => wrap(by + Math.floor(count / 2)) - Math.floor(count / 2);
  const turn = index === undefined ? turned : turned + short(index - wrap(turned));
  const current = wrap(turn);
  const place = turn + held;

  const go = (by: number) => {
    if (!by) return;
    setTurned(turn + by);
    onIndexChange?.(wrap(turn + by));
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 || (event.target as Element).closest("a, button, input, select, textarea")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, last: event.clientX, at: event.timeStamp, speed: 0, moved: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const d = drag.current;
    if (!d.moved && Math.abs(event.clientX - d.x) < 6) return;
    drag.current = { ...d, moved: true, speed: (event.clientX - d.last) / Math.max(1, event.timeStamp - d.at), last: event.clientX, at: event.timeStamp };
    setHeld((d.x - event.clientX) / width);
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const d = drag.current;
    if (d.moved) {
      /* A short, quick swipe still turns one card. */
      const flick = Math.abs(held) < 0.6 && event.timeStamp - d.at < 60 && Math.abs(d.speed) > 0.3 ? -Math.sign(d.speed) * 0.4 : 0;
      go(Math.round(held + flick));
    } else {
      /* A tap beside the front card brings that neighbour round. */
      const box = event.currentTarget.getBoundingClientRect();
      const off = event.clientX - box.left - box.width / 2;
      if (Math.abs(off) > width / 2) go(Math.sign(off));
    }
    setHeld(0);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if ((event.target as Element).closest("input, select, textarea")) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    go(event.key === "ArrowRight" ? 1 : -1);
  };
  const arrow = (by: number, d: string) => (
    <button type="button" className="heft-button" data-tone="base" aria-label={arrowLabels[by < 0 ? 0 : 1]} onClick={() => go(by)}>
      <svg className="heft-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
    </button>
  );

  const step = 360 / Math.max(1, count);
  /* Far enough out that neighbours do not touch. */
  const radius = count > 2 ? Math.max(width * 0.62, width / 2 / Math.tan(Math.PI / count) + 22) : width * 0.62;

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      data-heft-finish={finish}
      data-held={held ? "" : undefined}
      className={`heft heft-carousel ${className}`}
      style={{ "--w": `${width}px`, "--h": `${height}px`, "--r": `${radius.toFixed(0)}px`, ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      onKeyDown={onKeyDown}
    >
      <div onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={() => setHeld(0)}>
        <div style={{ transform: `translateZ(calc(var(--r) * -1)) rotateX(-7deg) rotateY(${(-place * step).toFixed(2)}deg)` }}>
          <span aria-hidden="true" />
          {items.map((item, i) => {
            /* 0 in front, 1 at the back. */
            const away = Math.abs(((((i - place) * step + 180) % 360) + 360) % 360 - 180) / 180;
            /* Cards at the sides turn a little towards you, so they can still be read. */
            const back = -50 * Math.sin(((i - place) * step * Math.PI) / 180);
            return (
              <div
                key={item.label}
                role="group"
                aria-roledescription="slide"
                aria-label={`${item.label}, ${i + 1} / ${count}`}
                inert={i !== current}
                data-on={i === current ? "" : undefined}
                style={{ transform: `rotateY(${(i * step).toFixed(2)}deg) translateZ(var(--r)) rotateY(${back.toFixed(2)}deg)`, "--l": (1 - Math.min(0.42, away * 0.9)).toFixed(3) } as CSSProperties}
              >
                <i />
                <i />
                <i />
                <i />
                <div>{item.content}</div>
              </div>
            );
          })}
        </div>
      </div>
      <div>
        {arrow(-1, "M14.5 6l-6 6 6 6")}
        <span aria-live="polite">{items[current]?.label}</span>
        {arrow(1, "M9.5 6l6 6-6 6")}
      </div>
    </div>
  );
}
