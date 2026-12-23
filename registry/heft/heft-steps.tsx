import type { CSSProperties } from "react";
import "./heft.css";

/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */

type Finish = "plastic" | "metal" | "clay";

export interface HeftStepsProps {
  /** Two to five short names, in order. */
  steps: string[];
  /** The step people are on, counting from 1. One more than the last step means all done. */
  current: number;
  /** Read out by screen readers. */
  label?: string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftSteps({ steps, current, label = "Progress", finish, accent, className = "", style }: HeftStepsProps) {
  return (
    <ol
      aria-label={label}
      data-heft-finish={finish}
      className={`heft heft-steps ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      {steps.map((step, i) => {
        const state = i + 1 < current ? "done" : i + 1 === current ? "now" : "later";
        return (
          <li key={step} data-state={state} aria-current={state === "now" ? "step" : undefined}>
            <b aria-hidden="true">
              {state === "done" ? <svg viewBox="0 0 24 24"><path d="M6 12.5l4 4 8-9" /></svg> : i + 1}
            </b>
            <span>
              {step}
              {state === "done" && <span className="heft-sr">, done</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
