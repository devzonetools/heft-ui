import type { ComponentProps, CSSProperties } from "react";
import "./heft.css";

/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */

type Finish = "plastic" | "metal" | "clay";

export interface HeftLoaderProps extends Omit<ComponentProps<"span">, "children"> {
  /** Read out by screen readers. */
  label?: string;
  size?: "sm" | "md";
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
}

export function HeftLoader({ label = "Loading", size = "md", finish, accent, className = "", style, ...props }: HeftLoaderProps) {
  return (
    <span
      role="status"
      data-size={size}
      data-heft-finish={finish}
      className={`heft heft-loader ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      {...props}
    >
      <i />
      <i />
      <i />
      <span className="heft-sr">{label}</span>
    </span>
  );
}
