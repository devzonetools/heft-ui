import type { ComponentProps, CSSProperties } from "react";
import "./heft.css";

/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */

type Finish = "plastic" | "metal" | "clay";

export interface HeftButtonProps extends ComponentProps<"button"> {
  /** "accent" for the main action, "base" for everything else. */
  tone?: "accent" | "base";
  size?: "md" | "lg";
  /** Holds the button down. Use it for on/off buttons. */
  pressed?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
}

export function HeftButton({ tone = "accent", size = "md", pressed, finish, accent, className = "", style, type = "button", ...props }: HeftButtonProps) {
  return (
    <button
      type={type}
      aria-pressed={pressed}
      data-tone={tone}
      data-size={size}
      data-heft-finish={finish}
      className={`heft heft-button ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      {...props}
    />
  );
}
