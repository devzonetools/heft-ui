"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftCounterProps {
  value: number;
  /** What is being counted. Read out by screen readers. */
  label: string;
  /** Shows at least this many digits, with zeros in front. */
  digits?: number;
  /** Full control of the text on the tiles. Digits get a tile, other characters sit between them. */
  formatValue?: (value: number) => string;
  /** Height of a tile in pixels. */
  size?: number;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

/** One tile. When the character changes, the old top half falls and the new lower half lands. */
function Tile({ char }: { char: string }) {
  const [shown, setShown] = useState({ now: char, was: char, turn: 0 });
  if (shown.now !== char) setShown({ now: char, was: shown.now, turn: shown.turn + 1 });
  const { now, was, turn } = shown;
  return (
    <span className="heft-counter-tile">
      <i><b>{now}</b></i>
      <i data-low=""><b>{was}</b></i>
      {turn > 0 && <i key={`down${turn}`} data-leaf=""><b>{was}</b></i>}
      {turn > 0 && <i key={`land${turn}`} data-leaf="" data-low=""><b>{now}</b></i>}
    </span>
  );
}

export function HeftCounter({ value, label, digits = 1, formatValue, size = 72, finish, accent, className = "", style }: HeftCounterProps) {
  const text = formatValue ? formatValue(value) : value.toLocaleString("en-US", { minimumIntegerDigits: digits });
  const chars = [...text];
  return (
    <div
      data-heft-finish={finish}
      className={`heft heft-counter ${className}`}
      style={{ "--heft-size": `${size}px`, ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <span className="heft-sr">{label}: {text}</span>
      {chars.map((char, i) =>
        /[0-9]/.test(char) ? (
          <span key={chars.length - i} aria-hidden="true"><Tile char={char} /></span>
        ) : (
          <span key={chars.length - i} aria-hidden="true" className="heft-counter-mark">{char}</span>
        ),
      )}
    </div>
  );
}
