"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftMenuItem {
  label: string;
  onSelect?: () => void;
  /** A small picture in front of the words. */
  icon?: ReactNode;
  /** Marks an action that removes something. */
  danger?: boolean;
  disabled?: boolean;
}

export interface HeftMenuProps {
  /** The words on the key that opens the menu. */
  label: string;
  items: HeftMenuItem[];
  /** The edge of the key that the menu lines up with. */
  align?: "start" | "end";
  tone?: "accent" | "base";
  disabled?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftMenu({ label, items, align = "start", tone = "accent", disabled, finish, accent, className = "", style }: HeftMenuProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  /** The item to stand on when the menu opens. */
  const first = useRef(0);
  const typed = useRef({ text: "", at: 0 });
  const [open, setOpen] = useState(false);

  const rows = () => [...(list.current?.querySelectorAll<HTMLButtonElement>('[role="menuitem"]') ?? [])];
  const show = (at: number) => {
    first.current = at;
    setOpen(true);
  };
  const close = () => {
    setOpen(false);
    root.current?.querySelector<HTMLButtonElement>(".heft-button")?.focus();
  };

  useLayoutEffect(() => {
    if (!open || !list.current || !root.current) return;
    /* Opens upwards when there is no room below but there is above. A box that cuts off what sticks out counts too. */
    const key = root.current.getBoundingClientRect();
    const height = list.current.offsetHeight + 40;
    let top = 0;
    let bottom = window.innerHeight;
    for (let box = root.current.parentElement; box && box !== document.body; box = box.parentElement) {
      if (getComputedStyle(box).overflowY === "visible") continue;
      const edge = box.getBoundingClientRect();
      top = Math.max(top, edge.top);
      bottom = Math.min(bottom, edge.bottom);
    }
    const up = key.bottom + height > bottom && key.top - height > top;
    list.current.dataset.side = up ? "top" : "bottom";
    /* Still below the window: move the page until the whole menu shows. */
    const hidden = key.bottom + height - window.innerHeight;
    if (!up && hidden > 0) {
      window.scrollBy({ top: Math.min(hidden, key.top), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    }
    rows().at(first.current)?.focus({ preventScroll: true });
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setOpen(false);
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const onListKey = (event: KeyboardEvent) => {
    const all = rows();
    const at = all.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowDown") all[(at + 1) % all.length]?.focus();
    else if (event.key === "ArrowUp") all.at(at - 1)?.focus();
    else if (event.key === "Home") all[0]?.focus();
    else if (event.key === "End") all.at(-1)?.focus();
    else if (event.key === "Escape") close();
    else if (event.key === "Tab") return setOpen(false);
    else if (event.key.length === 1 && event.key !== " " && !event.metaKey && !event.ctrlKey && !event.altKey) {
      /* Typing goes to the next item that starts with those letters. */
      const quick = event.timeStamp - typed.current.at < 600;
      typed.current = { text: (quick ? typed.current.text : "") + event.key.toLowerCase(), at: event.timeStamp };
      const from = quick ? at : at + 1;
      const order = [...items.slice(from), ...items.slice(0, from)];
      const match = order.find((item) => item.label.toLowerCase().startsWith(typed.current.text));
      if (match) all[items.indexOf(match)]?.focus();
    } else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div
      ref={root}
      data-heft-finish={finish}
      className={`heft heft-menu ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <button
        type="button"
        id={id}
        className="heft-button"
        data-tone={tone}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? `${id}-list` : undefined}
        disabled={disabled}
        onClick={() => (open ? close() : show(0))}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          show(event.key === "ArrowDown" ? 0 : -1);
        }}
      >
        {label}
        <svg className="heft-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5l6 6 6-6" /></svg>
      </button>
      {open && (
        <ul ref={list} role="menu" id={`${id}-list`} aria-labelledby={id} data-align={align} onKeyDown={onListKey}>
          {items.map((item) => (
            <li key={item.label} role="none">
              <button
                type="button"
                role="menuitem"
                tabIndex={-1}
                aria-disabled={item.disabled || undefined}
                data-danger={item.danger ? "" : undefined}
                onPointerMove={(event) => event.pointerType === "mouse" && event.currentTarget.focus({ preventScroll: true })}
                onClick={() => {
                  if (item.disabled) return;
                  close();
                  item.onSelect?.();
                }}
              >
                {item.icon && <span aria-hidden="true">{item.icon}</span>}
                {item.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
