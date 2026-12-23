import type { ComponentProps, CSSProperties, ReactNode } from "react";
import "./heft.css";

/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */

type Finish = "plastic" | "metal" | "clay";

export interface HeftCheckboxProps extends Omit<ComponentProps<"input">, "type"> {
  /** The words next to the box. Clicking them works too. */
  label: ReactNode;
  /** Called with true or false on every change. */
  onCheckedChange?: (checked: boolean) => void;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
}

const TICK = "M12 24l8 8 15-17";

export function HeftCheckbox({ label, onCheckedChange, onChange, finish, accent, className = "", style, ...props }: HeftCheckboxProps) {
  return (
    <label
      data-heft-finish={finish}
      className={`heft heft-check ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <input
        {...props}
        type="checkbox"
        onChange={(event) => {
          onChange?.(event);
          onCheckedChange?.(event.target.checked);
        }}
      />
      <span>
        <svg viewBox="0 0 46 46" aria-hidden="true"><path d={TICK} /><path d={TICK} /></svg>
      </span>
      <span>{label}</span>
    </label>
  );
}
