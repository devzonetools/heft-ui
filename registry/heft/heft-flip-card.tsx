"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useState, type CSSProperties, type ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftFlipCardProps {
  /** Text and pictures only. The whole card is one button, so links and buttons do not work inside it. */
  front: ReactNode;
  back: ReactNode;
  flipped?: boolean;
  defaultFlipped?: boolean;
  onFlippedChange?: (flipped: boolean) => void;
  /** Added after the text for screen readers. */
  hint?: string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftFlipCard({ front, back, flipped, defaultFlipped = false, onFlippedChange, hint = "Turn over", finish, accent, className = "", style }: HeftFlipCardProps) {
  const [inner, setInner] = useState(defaultFlipped);
  const over = flipped ?? inner;
  return (
    <button
      type="button"
      data-flipped={over ? "" : undefined}
      data-heft-finish={finish}
      className={`heft heft-flip ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      onClick={() => {
        setInner(!over);
        onFlippedChange?.(!over);
      }}
    >
      <span data-front="" aria-hidden={over}>{front}</span>
      <span data-back="" aria-hidden={!over}>{back}</span>
      <span className="heft-sr">. {hint}</span>
    </button>
  );
}
