"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftLeverProps {
  /** What pulling it does. Shown on the base. */
  label: string;
  /** Called when the lever reaches the bottom. */
  onPull: () => void;
  disabled?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

/** How far the ball travels from the middle of the slot, in pixels. */
const REACH = 62;

export function HeftLever({ label, onPull, disabled, finish, accent, className = "", style }: HeftLeverProps) {
  /** From 0, up, to 1, all the way down. Null when nobody holds it. */
  const [held, setHeld] = useState<number | null>(null);
  const [pulling, setPulling] = useState(false);
  const drag = useRef({ y: 0, moved: false, done: false });

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    if (disabled || pulling || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { y: event.clientY, moved: false, done: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const d = drag.current;
    if (!d.moved && Math.abs(event.clientY - d.y) < 5) return;
    d.moved = true;
    const at = Math.min(1, Math.max(0, (event.clientY - d.y) / (REACH * 2)));
    setHeld(at);
    if (at > 0.94 && !d.done) {
      d.done = true;
      onPull();
    }
  };
  /* A click, a tap or a key pulls it all the way by itself. */
  const onClick = () => {
    if (drag.current.moved) return void (drag.current.moved = false);
    if (pulling) return;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPulling(true);
    setTimeout(onPull, calm ? 0 : 230);
    setTimeout(() => setPulling(false), calm ? 0 : 700);
  };

  const at = held ?? 0;
  return (
    <button
      type="button"
      disabled={disabled}
      data-heft-finish={finish}
      data-held={held === null ? undefined : ""}
      data-pulling={pulling ? "" : undefined}
      className={`heft heft-lever ${className}`}
      /* The ball comes closer on its way down, so it is largest halfway. */
      style={{ "--y": `${((at * 2 - 1) * REACH).toFixed(1)}px`, "--s": (at * 2 - 1).toFixed(3), "--z": (1 + 0.18 * Math.sin(at * Math.PI)).toFixed(3), ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={() => setHeld(null)}
      onPointerCancel={() => setHeld(null)}
      onClick={onClick}
    >
      <span aria-hidden="true">
        <i />
        <b />
      </span>
      {label}
    </button>
  );
}
