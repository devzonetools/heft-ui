"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftDialogProps {
  open: boolean;
  /** Called with false when it closes: the close key, Escape or a click outside. */
  onOpenChange: (open: boolean) => void;
  title: string;
  children?: ReactNode;
  /** Buttons at the bottom. */
  actions?: ReactNode;
  /** Name of the close key for screen readers. */
  closeLabel?: string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftDialog({ open, onOpenChange, title, children, actions, closeLabel = "Close", finish, accent, className = "", style }: HeftDialogProps) {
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
      data-heft-finish={finish}
      className={`heft heft-dialog ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      onClose={() => open && onOpenChange(false)}
      onClick={(event) => event.target === box.current && onOpenChange(false)}
    >
      {/* Fills the box, so a click on the dialog itself can only be a click outside. */}
      <div>
        <header>
          <h2 id={id}>{title}</h2>
          <button type="button" className="heft-button" data-tone="base" aria-label={closeLabel} onClick={() => onOpenChange(false)}>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </header>
        {children}
        {actions && <footer>{actions}</footer>}
      </div>
    </dialog>
  );
}
