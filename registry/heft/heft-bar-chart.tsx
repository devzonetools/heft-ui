"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftBarChartProps {
  /** Up to seven bars. Values below zero are drawn as zero. */
  data: { label: string; value: number }[];
  /** What the chart shows. Read out by screen readers. */
  label: string;
  /** Position of the highlighted bar, starting at 0. */
  selected?: number;
  defaultSelected?: number;
  onSelectedChange?: (index: number) => void;
  formatValue?: (value: number) => string;
  /** Starting angle, from -60 to 60. */
  defaultAngle?: number;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

const TALLEST = 118;
/** Brightness of a surface facing x, y, z. The light is up, left and towards the viewer. */
const lit = (x: number, y: number, z: number) => Math.min(1, Math.max(0.3, 0.62 + 0.42 * (-0.42 * x - 0.78 * y + 0.46 * z))).toFixed(3);

export function HeftBarChart({ data, label, selected, defaultSelected = 0, onSelectedChange, formatValue = String, defaultAngle = -28, finish, accent, className = "", style }: HeftBarChartProps) {
  const [inner, setInner] = useState(defaultSelected);
  const [angle, setAngle] = useState(defaultAngle);
  const lastX = useRef(0);
  const current = selected ?? inner;
  const top = Math.max(...data.map((d) => d.value), 0) || 1;
  const pitch = 252 / Math.max(5, data.length);
  const width = pitch * 0.64;
  const start = (252 - pitch * data.length + pitch - width) / 2;
  const turn = (by: number) => setAngle((a) => Math.min(60, Math.max(-60, a + by)));

  const sin = Math.sin((angle * Math.PI) / 180);
  const cos = Math.cos((angle * Math.PI) / 180);
  const half = width / 2;
  const side: CSSProperties = { left: half - 16, right: "auto", width: 32 };
  const faces: [string, string, CSSProperties?][] = [
    ["rotateY(180deg) translateZ(16px)", lit(-sin, 0, -cos)],
    [`rotateY(-90deg) translateZ(${half}px)`, lit(-cos, 0, sin), side],
    [`rotateY(90deg) translateZ(${half}px)`, lit(cos, 0, -sin), side],
    ["translateZ(16px)", lit(sin, 0, cos)],
    ["rotateX(90deg)", lit(0, -1, 0), { top: -16, bottom: "auto", height: 32 }],
  ];

  return (
    <div
      role="group"
      aria-label={label}
      data-heft-finish={finish}
      className={`heft heft-chart ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <div
        role="slider"
        tabIndex={0}
        aria-label="Chart angle"
        aria-valuemin={-60}
        aria-valuemax={60}
        aria-valuenow={Math.round(angle)}
        className="heft-chart-view"
        onPointerDown={(event: PointerEvent<HTMLDivElement>) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          lastX.current = event.clientX;
        }}
        onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
          if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
          turn((event.clientX - lastX.current) / 2);
          lastX.current = event.clientX;
        }}
        onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          turn(event.key === "ArrowLeft" ? -6 : 6);
          event.preventDefault();
        }}
      >
        <div className="heft-chart-world" style={{ "--heft-yaw": `${angle}deg` } as CSSProperties}>
          <div className="heft-chart-floor" />
          {data.map((d, i) => (
            <div key={d.label} className="heft-chart-bar" data-on={i === current ? "" : undefined} style={{ left: start + i * pitch, width, height: (Math.max(0, d.value) / top) * TALLEST }}>
              {faces.map(([transform, light, box]) => (
                <i key={transform} style={{ ...box, transform, "--l": light } as CSSProperties} />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="heft-chart-labels">
        {data.map((d, i) => (
          <button
            key={d.label}
            type="button"
            aria-pressed={i === current}
            onClick={() => {
              setInner(i);
              onSelectedChange?.(i);
            }}
          >
            {d.label} <b>{formatValue(d.value)}</b>
          </button>
        ))}
      </div>
    </div>
  );
}
