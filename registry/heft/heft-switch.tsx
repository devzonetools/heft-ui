"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useState, type ComponentProps, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftSwitchProps extends Omit<ComponentProps<"button">, "onChange" | "value"> {
  /** Read out by screen readers. */
  label: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  size?: "sm" | "md";
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
}

export function HeftSwitch({ label, checked, defaultChecked = false, onCheckedChange, size = "md", finish, accent, name, className = "", style, ...props }: HeftSwitchProps) {
  const [inner, setInner] = useState(defaultChecked);
  const on = checked ?? inner;
  return (
    <>
      <button
        {...props}
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        data-size={size}
        data-heft-finish={finish}
        className={`heft heft-switch ${className}`}
        style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
        onClick={(event) => {
          props.onClick?.(event);
          if (event.defaultPrevented) return;
          setInner(!on);
          onCheckedChange?.(!on);
        }}
      >
        <span><span /></span>
      </button>
      {name && on && !props.disabled && <input type="hidden" name={name} value="on" />}
    </>
  );
}
