import type { CSSProperties, ReactNode } from "react";
import "./heft.css";

/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */

type Finish = "plastic" | "metal" | "clay";

export interface HeftNoticeProps {
  tone?: "info" | "success" | "warning" | "error";
  title: string;
  children?: ReactNode;
  /** Adds a close key and is called when it is pressed. */
  onDismiss?: () => void;
  /** Name of the close key for screen readers. */
  dismissLabel?: string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

const ICONS = {
  info: "M12 11v7M12 6v.01",
  success: "M5.5 12.5l4.5 4.5 8.5-10",
  warning: "M12 5v8M12 18v.01",
  error: "M7 7l10 10M17 7L7 17",
};

export function HeftNotice({ tone = "info", title, children, onDismiss, dismissLabel = "Dismiss", finish, accent, className = "", style }: HeftNoticeProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      data-tone={tone}
      data-heft-finish={finish}
      className={`heft heft-notice ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <i aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d={ICONS[tone]} /></svg>
      </i>
      <div>
        <strong>{title}</strong>
        {children && <div>{children}</div>}
      </div>
      {onDismiss && (
        <button type="button" className="heft-button" data-tone="base" aria-label={dismissLabel} onClick={onDismiss}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
        </button>
      )}
    </div>
  );
}
