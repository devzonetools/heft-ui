"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftWheelProps {
  /** Read out by screen readers. */
  label: string;
  /** One entry per drum, from left to right. */
  wheels: { label: string; options: string[] }[];
  /** The chosen option of each drum. */
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftWheel({ label, wheels, value, defaultValue, onValueChange, disabled, finish, accent, className = "", style }: HeftWheelProps) {
  const [inner, setInner] = useState<string[]>(defaultValue ?? []);
  const current = wheels.map((wheel, i) => (value ?? inner)[i] ?? wheel.options[0]);
  return (
    <div
      role="group"
      aria-label={label}
      data-heft-finish={finish}
      className={`heft heft-wheel ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      {wheels.map((wheel, i) => (
        <Drum
          key={wheel.label}
          {...wheel}
          current={Math.max(0, wheel.options.indexOf(current[i]))}
          disabled={disabled}
          onTurn={(to) => {
            const next = current.map((v, n) => (n === i ? wheel.options[to] : v));
            setInner(next);
            onValueChange?.(next);
          }}
        />
      ))}
    </div>
  );
}

/** Height of one option in pixels when it faces you, and how far the drum turns for each. */
const ROW = 44;
const TURN = 24;

function Drum({ label, options, current, disabled, onTurn }: { label: string; options: string[]; current: number; disabled?: boolean; onTurn: (to: number) => void }) {
  /** Where the drum is while a finger or the mouse moves it. */
  const [held, setHeld] = useState<number | null>(null);
  const drag = useRef({ y: 0, from: 0, at: 0, last: 0, speed: 0, moved: false });
  const last = options.length - 1;
  const place = held ?? current;

  const go = (to: number) => {
    const next = Math.min(last, Math.max(0, Math.round(to)));
    if (next !== current) onTurn(next);
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { y: event.clientY, from: current, at: event.timeStamp, last: event.clientY, speed: 0, moved: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const d = drag.current;
    if (!d.moved && Math.abs(event.clientY - d.y) < 5) return;
    const time = Math.max(1, event.timeStamp - d.at);
    drag.current = { ...d, moved: true, speed: (event.clientY - d.last) / time, last: event.clientY, at: event.timeStamp };
    const raw = d.from - (event.clientY - d.y) / ROW;
    /* Past either end it gives a little, then stops. */
    setHeld(raw < 0 ? Math.max(-0.4, raw / 3) : raw > last ? Math.min(last + 0.4, last + (raw - last) / 3) : raw);
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (disabled || !event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const d = drag.current;
    if (d.moved) {
      /* A quick flick keeps it turning, unless the finger rested first. */
      const flick = event.timeStamp - d.at < 60 ? (d.speed * 130) / ROW : 0;
      go(place - flick);
    } else {
      const box = event.currentTarget.getBoundingClientRect();
      go(current + Math.round((event.clientY - box.top - box.height / 2) / (ROW * 0.9)));
    }
    setHeld(null);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (disabled) return;
    const steps: Record<string, number> = { ArrowDown: 1, ArrowUp: -1, PageDown: 5, PageUp: -5, Home: -last, End: last };
    if (!(event.key in steps)) return;
    event.preventDefault();
    go(current + steps[event.key]);
  };

  return (
    <div
      role="slider"
      tabIndex={disabled ? -1 : 0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={last}
      aria-valuenow={current}
      aria-valuetext={options[current]}
      aria-disabled={disabled || undefined}
      data-held={held === null ? undefined : ""}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => setHeld(null)}
      onKeyDown={onKeyDown}
    >
      {options.map((option, i) => {
        const away = i - place;
        /* Only the front of the drum is drawn, plus one on each side that is about to come round. */
        if (Math.abs(away) > 4.5) return null;
        return (
          <span key={`${option}-${i}`} aria-hidden="true" data-on={i === Math.round(place) ? "" : undefined} style={{ transform: `translateY(-50%) perspective(420px) translateZ(-104px) rotateX(${(-away * TURN).toFixed(2)}deg) translateZ(104px)`, opacity: Math.abs(away) > 3.4 ? 0 : 1 }}>
            {option}
          </span>
        );
      })}
    </div>
  );
}
