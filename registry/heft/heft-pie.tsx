"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useEffect, useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftPieProps {
  /** Two to six parts of one total, clockwise from the top. Values below zero are drawn as zero. */
  data: { label: string; value: number }[];
  /** What the parts add up to. Read out by screen readers. */
  label: string;
  /** Position of the lifted slice, starting at 0. */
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

/* The pie lies on a table and is seen from above at an angle, so its circle becomes an oval. */
const RX = 128;
const RY = 78;
const DEEP = 30;
const LIFT = 20;
const FULL = Math.PI * 2;
type Point = [number, number];
const spot = (a: number, drop = 0): Point => [Math.sin(a) * RX, -Math.cos(a) * RY + drop];
const draw = (points: Point[]) => `M${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
const arc = (from: number, to: number, drop = 0) => {
  const steps = Math.max(2, Math.ceil((to - from) / 0.09));
  return Array.from({ length: steps + 1 }, (_, i) => spot(from + ((to - from) * i) / steps, drop));
};
/** Brightness of an upright side whose front points at this angle. The light comes from the left. */
const lit = (a: number) => Math.min(0.92, Math.max(0.34, 0.62 - 0.34 * Math.sin(a) - 0.1 * Math.cos(a)));
const paint = (light: number) => ({ "--l": light.toFixed(3) }) as CSSProperties;

/** The curved outside between two angles, cut into strips. Only the half that faces you can be seen. */
function rim(from: number, to: number, drop: number, deep: number) {
  const a = Math.max(from, Math.PI / 2);
  const b = Math.min(to, Math.PI * 1.5);
  if (b <= a) return [];
  const steps = Math.ceil((b - a) / 0.16);
  return Array.from({ length: steps }, (_, i) => {
    const x = a + ((b - a) * i) / steps;
    /* Each strip reaches a little under the next one, so no gap shows between them. */
    const y = Math.min(b, a + ((b - a) * (i + 1)) / steps + 0.01);
    return { d: draw([spot(x, drop), spot(y, drop), spot(y, drop + deep), spot(x, drop + deep)]), light: lit((x + y) / 2) };
  });
}

/** The line around that outside, so a pale slice stands out on a pale page. */
function edge(from: number, to: number, drop: number) {
  const a = Math.max(from, Math.PI / 2);
  const b = Math.min(to, Math.PI * 1.5);
  return b > a && <path d={draw([...arc(a, b, drop), ...arc(a, b, drop + DEEP).reverse()])} data-edge="" />;
}

export function HeftPie({ data, label, selected, defaultSelected = 0, onSelectedChange, formatValue = String, finish, accent, className = "", style }: HeftPieProps) {
  const [inner, setInner] = useState(defaultSelected);
  const current = selected ?? inner;
  /** How far the chosen slice has risen, from 0 to 1. */
  const [risen, setRisen] = useState({ slice: current, by: 1 });
  const by = risen.slice === current ? risen.by : 0;

  useEffect(() => {
    let frame = 0;
    let start = 0;
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const step = (now: number) => {
      start ||= now;
      const t = calm ? 1 : Math.min(1, (now - start) / 260);
      /* Goes a little too far, then settles. */
      setRisen((was) => (was.slice === current && was.by === 1 ? was : { slice: current, by: t === 1 ? 1 : 1 + 2.4 * (t - 1) ** 3 + 1.4 * (t - 1) ** 2 }));
      if (t < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [current]);

  const sizes = data.map((d) => Math.max(0, d.value));
  const total = sizes.reduce((sum, v) => sum + v, 0) || 1;
  const slices = data.map((d, i) => {
    const from = (sizes.slice(0, i).reduce((sum, v) => sum + v, 0) / total) * FULL;
    return { ...d, i, from, to: from + (sizes[i] / total) * FULL, part: sizes[i] / total };
  });
  const pick = (i: number) => {
    setInner(i);
    onSelectedChange?.(i);
  };
  const up = -LIFT * by;
  const one = slices[current];
  const whole = one && one.part > 0.999;

  return (
    <div
      role="group"
      aria-label={label}
      data-heft-finish={finish}
      className={`heft heft-pie ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      {/* The buttons below say and do the same, so the picture is left out for screen readers. */}
      <svg viewBox="-134 -106 292 242" aria-hidden="true">
        <ellipse className="heft-pie-shadow" cx="18" cy={DEEP + 14} rx={RX} ry={RY} />
        {slices.map((s) => s.i !== current && s.part > 0 && (
          <g key={s.label} onClick={() => pick(s.i)}>
            {rim(s.from, s.to, 0, DEEP).map((r) => <path key={r.d} d={r.d} style={paint(r.light)} />)}
            {edge(s.from, s.to, 0)}
            <path d={draw([...(s.part > 0.999 ? [] : [[0, 0] as Point]), ...arc(s.from, s.to)])} style={paint(1 - (s.i % 3) * 0.09)} data-top="" />
          </g>
        ))}
        {one && one.part > 0 && (
          <g data-on="">
            {/* The dark gap that opens under the slice. */}
            <path className="heft-pie-gap" d={draw([...(whole ? [] : [[0, 0] as Point]), ...arc(one.from, one.to), ...arc(one.from, one.to, DEEP).reverse()])} />
            {!whole && ([[one.from, -1], [one.to, 1]] as const)
              .filter(([a, side]) => Math.cos(a) * side > 0.001)
              .map(([a, side]) => <path key={side} d={draw([[0, up], spot(a, up), spot(a), [0, 0]])} style={paint(lit(a + (side * Math.PI) / 2))} />)}
            {rim(one.from, one.to, up, DEEP).map((r) => <path key={r.d} d={r.d} style={paint(r.light)} />)}
            {edge(one.from, one.to, up)}
            <path d={draw([...(whole ? [] : [[0, up] as Point]), ...arc(one.from, one.to, up)])} style={paint(1)} data-top="" />
          </g>
        )}
      </svg>
      <ul className="heft-stack-labels">
        {slices.map((s) => (
          <li key={s.label}>
            <button type="button" aria-pressed={s.i === current} onClick={() => pick(s.i)}>
              {s.label} <b>{formatValue(s.value)}</b>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
