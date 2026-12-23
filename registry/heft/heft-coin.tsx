"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";
type Side = "heads" | "tails";

export interface HeftCoinProps {
  /** What is on each side. */
  heads?: ReactNode;
  tails?: ReactNode;
  defaultSide?: Side;
  /** Called when the coin lands. */
  onFlip?: (side: Side) => void;
  label?: string;
  disabled?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

/** Discs between the two sides that make up the edge. */
const EDGE = [-7, -5, -3, -1, 1, 3, 5, 7];

function pose(turn: number, lift: number) {
  const lean = 14 + turn;
  // How much each side faces the light: up, left and towards the viewer.
  const facing = Math.cos((lean * Math.PI) / 180);
  const up = Math.sin((lean * Math.PI) / 180);
  const lit = (sign: number) => Math.min(1, Math.max(0.35, 0.68 + sign * (0.36 * facing + 0.3 * up))).toFixed(3);
  return {
    body: `translateY(${(-lift).toFixed(2)}px) rotateY(-26deg) rotateX(${lean.toFixed(2)}deg)`,
    shadow: (1 - lift / 320).toFixed(3),
    light: [lit(1), lit(-1)],
  };
}

export function HeftCoin({ heads = "Heads", tails = "Tails", defaultSide = "heads", onFlip, label = "Flip the coin", disabled, finish, accent, className = "", style }: HeftCoinProps) {
  const [side, setSide] = useState<Side>(defaultSide);
  const [flipping, setFlipping] = useState(false);
  const coin = useRef<HTMLButtonElement>(null);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const flip = () => {
    if (flipping) return;
    const next: Side = Math.random() < 0.5 ? "heads" : "tails";
    const from = side === "heads" ? 0 : 180;
    const to = 1800 + (next === "heads" ? 0 : 180);
    const place = (turn: number, lift: number) => {
      const body = coin.current?.querySelector<HTMLElement>(".heft-coin-body");
      if (!body || !coin.current) return;
      const p = pose(turn, lift);
      coin.current.style.setProperty("--s", p.shadow);
      body.style.transform = p.body;
      body.querySelectorAll<HTMLElement>("b").forEach((face, i) => face.style.setProperty("--l", p.light[i]));
    };
    const stop = () => {
      place(next === "heads" ? 0 : 180, 0);
      setSide(next);
      setFlipping(false);
      onFlip?.(next);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return stop();
    setFlipping(true);
    const began = performance.now();
    const step = (now: number) => {
      const time = Math.min(1, Math.max(0, (now - began) / 1100));
      place(from + (to - from) * (1 - (1 - time) ** 2), Math.sin(time * Math.PI) * 90);
      if (time < 1) frame.current = requestAnimationFrame(step);
      else stop();
    };
    frame.current = requestAnimationFrame(step);
  };

  const rest = pose(side === "heads" ? 0 : 180, 0);
  return (
    <>
      <button
        ref={coin}
        type="button"
        disabled={disabled}
        onClick={flip}
        data-heft-finish={finish}
        className={`heft heft-coin ${className}`}
        style={{ "--s": rest.shadow, ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      >
        <span className="heft-coin-shadow" />
        <span className="heft-coin-body" aria-hidden="true" style={{ transform: rest.body }}>
          {EDGE.map((z) => <i key={z} style={{ transform: `translateZ(${z}px)` }} />)}
          <b data-side="heads" style={{ transform: "translateZ(8px)", "--l": rest.light[0] } as CSSProperties}>{heads}</b>
          <b data-side="tails" style={{ transform: "rotateX(180deg) translateZ(8px)", "--l": rest.light[1] } as CSSProperties}>{tails}</b>
        </span>
        <span className="heft-sr">{label}</span>
      </button>
      <span className="heft-sr" role="status">{flipping ? "Flipping" : side === "heads" ? heads : tails}</span>
    </>
  );
}
