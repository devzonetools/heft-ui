"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useEffect, useId, useRef, useState, useSyncExternalStore, type CSSProperties, type KeyboardEvent } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftDateProps {
  /** Read out by screen readers. */
  label: string;
  /** The chosen day, written like "2027-01-14". */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The first and the last day people can choose. */
  min?: string;
  max?: string;
  /** 0 starts the week on Sunday, 1 on Monday. */
  weekStart?: 0 | 1;
  /** Language of the month and day names, such as "de". */
  locale?: string;
  /** Names of the two arrow keys, for screen readers. */
  monthLabels?: [string, string];
  /** Field name when used in a form. */
  name?: string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

/* Days are handled at midnight UTC, so clocks going forward or back never move one. */
const DAY = 86400000;
const read = (day: string) => Date.parse(`${day}T00:00:00Z`);
const write = (time: number) => new Date(time).toISOString().slice(0, 10);
const today = () => {
  const now = new Date();
  return write(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};
/** The same day in another month, or that month's last day when it is shorter. */
const addMonths = (day: string, by: number) => {
  const [y, m, d] = day.split("-").map(Number);
  const last = new Date(Date.UTC(y, m + by, 0)).getUTCDate();
  return write(Date.UTC(y, m - 1 + by, Math.min(d, last)));
};
const never = () => () => {};

export function HeftDate({ label, value, defaultValue = "", onValueChange, min, max, weekStart = 0, locale = "en", monthLabels = ["Previous month", "Next month"], name, finish, accent, className = "", style }: HeftDateProps) {
  const id = useId();
  const grid = useRef<HTMLTableElement>(null);
  const [inner, setInner] = useState(defaultValue);
  const chosen = value ?? inner;
  /* Empty while the page is built on a server, where "today" may be another day. */
  const now = useSyncExternalStore(never, today, () => "");
  /** The day the keyboard stands on. */
  const [at, setAt] = useState("");
  const inside = (day: string) => (min && day < min ? min : max && day > max ? max : day);
  const stand = at || chosen || inside(now || "2000-01-01");
  const month = stand.slice(0, 7);
  const follow = useRef(false);

  useEffect(() => {
    if (follow.current) grid.current?.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus();
    follow.current = false;
  }, [stand]);

  const words = (day: string, options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(locale, { ...options, timeZone: "UTC" }).format(read(day));
  const out = (day: string) => Boolean((min && day < min) || (max && day > max));
  const first = read(`${month}-01`);
  const start = first - ((new Date(first).getUTCDay() - weekStart + 7) % 7) * DAY;
  const days = Array.from({ length: 42 }, (_, i) => write(start + i * DAY));

  const choose = (day: string) => {
    if (out(day)) return;
    setAt(day);
    if (day === chosen) return;
    setInner(day);
    onValueChange?.(day);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    const weekday = (new Date(read(stand)).getUTCDay() - weekStart + 7) % 7;
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7, Home: -weekday, End: 6 - weekday };
    let next = "";
    if (event.key in steps) next = write(read(stand) + steps[event.key] * DAY);
    else if (event.key === "PageUp" || event.key === "PageDown") next = addMonths(stand, (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1));
    else return;
    event.preventDefault();
    next = inside(next);
    follow.current = next !== stand;
    setAt(next);
  };
  const turn = (by: number) => setAt(inside(addMonths(stand, by)));
  const arrow = (by: number, d: string) => (
    <button
      type="button"
      className="heft-button"
      data-tone="base"
      aria-label={monthLabels[by < 0 ? 0 : 1]}
      disabled={by < 0 ? Boolean(min && month <= min.slice(0, 7)) : Boolean(max && month >= max.slice(0, 7))}
      onClick={() => turn(by)}
    >
      <svg className="heft-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
    </button>
  );

  return (
    <div
      role="group"
      aria-label={label}
      data-heft-finish={finish}
      data-waiting={!at && !chosen && !now ? "" : undefined}
      className={`heft heft-date ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <div>
        {arrow(-1, "M14.5 6l-6 6 6 6")}
        <strong id={`${id}-month`} aria-live="polite">{words(stand, { month: "long", year: "numeric" })}</strong>
        {arrow(1, "M9.5 6l6 6-6 6")}
      </div>
      <table ref={grid} role="grid" aria-labelledby={`${id}-month`} onKeyDown={onKeyDown}>
        <thead>
          <tr>
            {days.slice(0, 7).map((day) => (
              <th key={day} scope="col" abbr={words(day, { weekday: "long" })}>{words(day, { weekday: "short" }).slice(0, 2)}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[0, 1, 2, 3, 4, 5].map((week) => (
            <tr key={week}>
              {days.slice(week * 7, week * 7 + 7).map((day) => (
                <td key={day} aria-selected={day === chosen}>
                  {day.startsWith(month) && (
                    <button
                      type="button"
                      tabIndex={day === stand ? 0 : -1}
                      aria-label={words(day, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                      aria-current={day === now ? "date" : undefined}
                      aria-disabled={out(day) || undefined}
                      data-on={day === chosen ? "" : undefined}
                      onClick={() => choose(day)}
                    >
                      {Number(day.slice(8))}
                    </button>
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {name && <input type="hidden" name={name} value={chosen} />}
    </div>
  );
}
