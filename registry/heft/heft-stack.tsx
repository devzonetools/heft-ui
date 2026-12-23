"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftStackProps {
  /** Two to five parts of one total, listed from top to bottom. Values below zero are drawn as zero. */
  data: { label: string; value: number }[];
  /** What the parts add up to. Read out by screen readers. */
  label: string;
  /** Position of the highlighted part, starting at 0. */
  selected?: number;
  defaultSelected?: number;
  onSelectedChange?: (index: number) => void;
  formatValue?: (value: number) => string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

const HEIGHT = 200;
const GAP = 5;
const HALF = 52;
/** Brightness of a surface facing x, y, z. The light is up, left and towards the viewer. */
const lit = (x: number, y: number, z: number) => Math.min(1, Math.max(0.3, 0.62 + 0.42 * (-0.42 * x - 0.78 * y + 0.46 * z))).toFixed(3);
const SIN = Math.sin((-32 * Math.PI) / 180);
const COS = Math.cos((-32 * Math.PI) / 180);
const FACES: [string, string, CSSProperties?][] = [
  [`rotateY(90deg) translateZ(${HALF}px)`, lit(COS, 0, -SIN)],
  [`translateZ(${HALF}px)`, lit(SIN, 0, COS)],
  ["rotateX(90deg)", lit(0, -1, 0), { top: -HALF, bottom: "auto", height: HALF * 2 }],
];

export function HeftStack({ data, label, selected, defaultSelected = 0, onSelectedChange, formatValue = String, finish, accent, className = "", style }: HeftStackProps) {
  const [inner, setInner] = useState(defaultSelected);
  const current = selected ?? inner;
  const sizes = data.map((d) => Math.max(0, d.value));
  const total = sizes.reduce((sum, v) => sum + v, 0) || 1;
  const room = HEIGHT - GAP * (data.length - 1);
  const blocks = data.map((d, i) => ({
    ...d,
    height: (sizes[i] / total) * room,
    bottom: sizes.slice(i + 1).reduce((sum, v) => sum + (v / total) * room + GAP, 0),
  }));

  return (
    <div
      role="group"
      aria-label={label}
      data-heft-finish={finish}
      className={`heft heft-stack ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <div className="heft-stack-view" aria-hidden="true">
        <div className="heft-stack-world">
          <div className="heft-stack-floor" />
          {blocks.map((b, i) => (
            <div key={b.label} className="heft-stack-block" data-on={i === current ? "" : undefined} style={{ height: b.height, bottom: b.bottom }}>
              {FACES.map(([transform, light, box]) => (
                <i key={transform} style={{ ...box, transform, "--l": light } as CSSProperties} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <ul className="heft-stack-labels">
        {data.map((d, i) => (
          <li key={d.label}>
            <button
              type="button"
              aria-pressed={i === current}
              onClick={() => {
                setInner(i);
                onSelectedChange?.(i);
              }}
            >
              {d.label} <b>{formatValue(d.value)}</b>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
