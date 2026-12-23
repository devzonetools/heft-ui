"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useEffect, useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftKeycapProps {
  /** The keys of the shortcut, such as ["Ctrl", "K"]. */
  keys: string[];
  /** The caps move when the real keys are pressed. */
  live?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

/** Names people write on a cap, and what the browser calls that key. */
const NAMES: Record<string, string> = {
  ctrl: "control", "⌃": "control", cmd: "meta", "⌘": "meta", win: "meta", "⇧": "shift", option: "alt", opt: "alt", "⌥": "alt",
  esc: "escape", del: "delete", "⌫": "backspace", return: "enter", "↵": "enter", "⇥": "tab", space: " ",
  "↑": "arrowup", "↓": "arrowdown", "←": "arrowleft", "→": "arrowright",
};
const real = (key: string) => NAMES[key.toLowerCase()] ?? key.toLowerCase();

export function HeftKeycap({ keys, live = true, finish, accent, className = "", style }: HeftKeycapProps) {
  const [held, setHeld] = useState<string[]>([]);

  useEffect(() => {
    if (!live) return;
    const down = (event: KeyboardEvent) => {
      const key = event.key?.toLowerCase();
      if (key) setHeld((now) => (now.includes(key) ? now : [...now, key]));
    };
    /* Browsers can miss a key-up while Command is held, so letting go of that lifts every cap. */
    const up = (event: KeyboardEvent) => {
      const key = event.key?.toLowerCase();
      setHeld((now) => (key === "meta" ? [] : now.filter((k) => k !== key)));
    };
    const clear = () => setHeld([]);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", clear);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", clear);
    };
  }, [live]);

  return (
    <kbd
      data-heft-finish={finish}
      className={`heft heft-keycap ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      {keys.map((key) => (
        <kbd key={key} data-down={(live && held.includes(real(key))) || undefined}>
          {key}
        </kbd>
      ))}
    </kbd>
  );
}
