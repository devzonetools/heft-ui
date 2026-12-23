"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftDrawerProps {
  open: boolean;
  /** Called with false when it closes: the close key, Escape or a click outside. */
  onOpenChange: (open: boolean) => void;
  title: string;
  children?: ReactNode;
  /** Buttons at the bottom. They stay in view while the rest scrolls. */
  actions?: ReactNode;
  side?: "right" | "left";
  /** Name of the close key for screen readers. */
  closeLabel?: string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftDrawer({ open, onOpenChange, title, children, actions, side = "right", closeLabel = "Close", finish, accent, className = "", style }: HeftDrawerProps) {
  const id = useId();
  const box = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = box.current;
    if (!dialog || dialog.open === open) return;
    if (open) dialog.showModal();
    else dialog.close();
  }, [open]);

  return (
    <dialog
      ref={box}
      aria-labelledby={id}
      data-side={side}
      data-heft-finish={finish}
      className={`heft heft-drawer ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      onClose={() => open && onOpenChange(false)}
      onClick={(event) => event.target === box.current && onOpenChange(false)}
    >
      {/* The front of the drawer, with its handle. */}
      <span aria-hidden="true" />
      <div>
        <header>
          <h2 id={id}>{title}</h2>
          <button type="button" className="heft-button" data-tone="base" aria-label={closeLabel} onClick={() => onOpenChange(false)}>
            <svg className="heft-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
        <div>{children}</div>
        {actions && <footer>{actions}</footer>}
      </div>
    </dialog>
  );
}
