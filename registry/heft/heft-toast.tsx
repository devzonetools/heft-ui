"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useEffect, useState, useSyncExternalStore, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";
type Tone = "info" | "success" | "warning" | "error";

export interface HeftToastOptions {
  /** One short line under the title. */
  text?: string;
  tone?: Tone;
  /** One button, such as Undo. A message with a button stays until it is closed. */
  action?: { label: string; onAction: () => void };
  /** Milliseconds before it leaves. 0 keeps it until it is closed. */
  duration?: number;
}
interface Toast extends HeftToastOptions {
  id: number;
  title: string;
  leaving?: boolean;
}

const NONE: Toast[] = [];
const ICONS: Record<Tone, string> = { info: "M12 11v6M12 7v.01", success: "M6 12.5l4 4 8-9", warning: "M12 6v7M12 17v.01", error: "M7 7l10 10M17 7L7 17" };
let toasts = NONE;
let count = 0;
const watchers = new Set<() => void>();
const change = (next: Toast[]) => {
  toasts = next;
  watchers.forEach((tell) => tell());
};
const watch = (tell: () => void) => {
  watchers.add(tell);
  return () => void watchers.delete(tell);
};
const close = (id: number) => {
  if (!toasts.some((t) => t.id === id && !t.leaving)) return;
  change(toasts.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
  setTimeout(() => change(toasts.filter((t) => t.id !== id)), 200);
};

/** Shows a message. Call it from anywhere. Returns a function that closes the message early. */
export function heftToast(title: string, options: HeftToastOptions = {}) {
  const id = ++count;
  change([...toasts.slice(-4), { duration: options.action ? 0 : 6000, ...options, id, title }]);
  return () => close(id);
}

export interface HeftToasterProps {
  side?: "left" | "center" | "right";
  /** Read out by screen readers. */
  label?: string;
  closeLabel?: string;
  finish?: Finish;
  /** Colour of the picture on plain messages. Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

/** The place where messages appear. Put it on the page once. */
export function HeftToaster({ side = "right", label = "Messages", closeLabel = "Close message", finish, accent, className = "", style }: HeftToasterProps) {
  const list = useSyncExternalStore(watch, () => toasts, () => NONE);
  const [over, setOver] = useState(false);
  const [within, setWithin] = useState(false);
  const held = list.length > 0 && (over || within);
  const staying = list.filter((t) => !t.leaving);

  return (
    <section
      aria-label={label}
      aria-live="polite"
      data-side={side}
      data-held={held ? "" : undefined}
      data-heft-finish={finish}
      className={`heft heft-toasts ${className}`}
      style={{ ...(accent && { "--heft-toast": accent }), ...style } as CSSProperties}
      onMouseEnter={() => setOver(true)}
      onMouseLeave={() => setOver(false)}
      onFocus={() => setWithin(true)}
      onBlur={() => setWithin(false)}
      onKeyDown={(event) => event.key === "Escape" && staying.length > 0 && close(staying[staying.length - 1].id)}
    >
      {list.map((toast) => (
        <Message
          key={toast.id}
          toast={toast}
          behind={toast.leaving ? 0 : staying.length - 1 - staying.indexOf(toast)}
          held={held}
          closeLabel={closeLabel}
          onClose={() => {
            /* The button that was pressed is about to go, and the pointer may never "leave" it. */
            setWithin(false);
            if (staying.length < 2) setOver(false);
            close(toast.id);
          }}
        />
      ))}
    </section>
  );
}

function Message({ toast, behind, held, closeLabel, onClose }: { toast: Toast; behind: number; held: boolean; closeLabel: string; onClose: () => void }) {
  const { id, title, text, tone = "info", action, duration = 0, leaving } = toast;

  /* Waits while someone points at the messages or is using them. */
  useEffect(() => {
    if (held || !duration) return;
    const timer = setTimeout(() => close(id), duration);
    return () => clearTimeout(timer);
  }, [held, duration, id]);

  return (
    <div className="heft heft-toast" data-tone={tone} data-leaving={leaving ? "" : undefined} data-far={behind > 2 ? "" : undefined} style={{ "--n": behind } as CSSProperties}>
      <i aria-hidden="true">
        <svg className="heft-icon" viewBox="0 0 24 24"><path d={ICONS[tone]} /></svg>
      </i>
      <div>
        <strong>{title}</strong>
        {text && <div>{text}</div>}
      </div>
      {action && (
        <button type="button" className="heft-button" data-tone="base" onClick={() => { action.onAction(); onClose(); }}>
          {action.label}
        </button>
      )}
      <button type="button" className="heft-button" data-tone="base" data-close="" aria-label={closeLabel} onClick={onClose}>
        <svg className="heft-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
      </button>
    </div>
  );
}
