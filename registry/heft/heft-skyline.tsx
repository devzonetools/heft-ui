"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useMemo, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftSkylineProps {
  /** One entry per day, written like "2026-03-14". Days left out count as zero. */
  data: { date: string; value: number }[];
  /** What is counted. Read out by screen readers. */
  label: string;
  /** How many weeks to show, ending with the last day in the data. */
  weeks?: number;
  /** Turns a value into words, for example 3 into "3 runs". */
  formatValue?: (value: number) => string;
  /** Language of the dates, such as "de". */
  locale?: string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

const DAY = 86400000;
const read = (day: string) => Date.parse(`${day}T00:00:00Z`);
/* The view: turned 26 degrees and seen from 36 degrees above. One step along the weeks, one along the days. */
const SIDE = (26 * Math.PI) / 180;
const DOWN = (36 * Math.PI) / 180;
const WEEK = [Math.cos(SIDE), Math.sin(SIDE) * Math.sin(DOWN)];
const DATE = [-Math.sin(SIDE), Math.cos(SIDE) * Math.sin(DOWN)];
const UNIT = 10;
const FILL = 0.82;
const TALL = 74;

export function HeftSkyline({ data, label, weeks = 53, formatValue = String, locale = "en", finish, accent, className = "", style }: HeftSkylineProps) {
  const { days, towers, box } = useMemo(() => {
    const values = new Map(data.map((d) => [d.date, Math.max(0, d.value)]));
    const end = read(data.reduce((latest, d) => (d.date > latest ? d.date : latest), data[0]?.date ?? "2026-01-01"));
    /* Weeks run from Sunday to Saturday, so the last one may be short. */
    const start = end - (new Date(end).getUTCDay() + (weeks - 1) * 7) * DAY;
    const days = Array.from({ length: (end - start) / DAY + 1 }, (_, i) => {
      const date = new Date(start + i * DAY).toISOString().slice(0, 10);
      return { date, value: values.get(date) ?? 0 };
    });
    const most = Math.max(1, ...days.map((d) => d.value));
    const at = (w: number, d: number, h: number) => `${((w * WEEK[0] + d * DATE[0]) * UNIT).toFixed(1)} ${((w * WEEK[1] + d * DATE[1]) * UNIT - h).toFixed(1)}`;
    /* From the back to the front, so nearer towers cover those behind them. */
    const towers = days.map((day, i) => {
      const w = Math.floor(i / 7);
      const d = i % 7;
      const share = day.value / most;
      const h = 2.5 + share * TALL;
      const [w2, d2] = [w + FILL, d + FILL];
      return {
        share,
        left: `M${at(w, d2, h)}L${at(w2, d2, h)}L${at(w2, d2, 0)}L${at(w, d2, 0)}Z`,
        right: `M${at(w2, d2, h)}L${at(w2, d, h)}L${at(w2, d, 0)}L${at(w2, d2, 0)}Z`,
        top: `M${at(w, d, h)}L${at(w2, d, h)}L${at(w2, d2, h)}L${at(w, d2, h)}Z`,
        round: `M${at(w, d, h)}L${at(w2, d, h)}L${at(w2, d, 0)}L${at(w2, d2, 0)}L${at(w, d2, 0)}L${at(w, d2, h)}Z`,
      };
    });
    const x = 7 * DATE[0] * UNIT;
    return { days, towers, box: `${(x - 4).toFixed(1)} ${-TALL - 2} ${(weeks * WEEK[0] * UNIT - x + 14).toFixed(1)} ${((weeks * WEEK[1] + 7 * DATE[1]) * UNIT + TALL + 12).toFixed(1)}` };
  }, [data, weeks]);

  const busiest = days.reduce((best, d, i) => (d.value > days[best].value ? i : best), 0);
  const [picked, setPicked] = useState<number | null>(null);
  const current = Math.min(picked ?? busiest, days.length - 1);
  const say = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "long", timeZone: "UTC" });
  const day = days[current];

  /* Drawn once. Pointing at a day only moves the outline. */
  const city = useMemo(
    () =>
      towers.map((t, i) => (
        <g key={i} data-day={i} style={{ "--k": t.share.toFixed(3) } as CSSProperties}>
          <path d={t.left} />
          <path d={t.right} />
          <path d={t.top} />
        </g>
      )),
    [towers],
  );

  const onPoint = (event: PointerEvent) => {
    const under = document.elementFromPoint(event.clientX, event.clientY)?.closest<SVGGElement>("[data-day]");
    if (under && event.currentTarget.contains(under)) setPicked(Number(under.dataset.day));
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1, PageDown: 28, PageUp: -28, Home: -days.length, End: days.length };
    if (!(event.key in steps)) return;
    event.preventDefault();
    setPicked(Math.min(days.length - 1, Math.max(0, current + steps[event.key])));
  };

  return (
    <div
      data-heft-finish={finish}
      className={`heft heft-skyline ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <div
        role="slider"
        tabIndex={0}
        aria-label={label}
        aria-valuemin={1}
        aria-valuemax={days.length}
        aria-valuenow={current + 1}
        aria-valuetext={`${say.format(read(day.date))}: ${formatValue(day.value)}`}
        onPointerDown={onPoint}
        onPointerMove={onPoint}
        onKeyDown={onKeyDown}
      >
        <svg viewBox={box} aria-hidden="true">
          {city}
          <path className="heft-skyline-mark" d={towers[current].round} />
        </svg>
      </div>
      <p aria-hidden="true">
        {say.format(read(day.date))} <b>{formatValue(day.value)}</b>
      </p>
    </div>
  );
}
