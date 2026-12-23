"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftAvatarProps {
  /** The person's name. Gives the initials, and is read out by screen readers. */
  name: string;
  /** Address of a picture. The initials show if it is missing or does not load. */
  src?: string;
  /** Adds a small light in the corner. */
  status?: "online" | "away";
  tone?: "accent" | "base";
  /** Width in pixels. */
  size?: number;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftAvatar({ name, src, status, tone = "accent", size = 64, finish, accent, className = "", style }: HeftAvatarProps) {
  /** The address that did not load, so a new one gets its own chance. */
  const [broken, setBroken] = useState<string>();
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 ? words[words.length - 1] : ""].map((word) => Array.from(word)[0] ?? "").join("").toUpperCase();
  return (
    <span
      role="img"
      aria-label={status ? `${name}, ${status}` : name}
      data-tone={tone}
      data-heft-finish={finish}
      className={`heft heft-avatar ${className}`}
      style={{ "--heft-size": `${size}px`, ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      {src && src !== broken ? <img src={src} alt="" onError={() => setBroken(src)} /> : initials}
      {status && <i data-status={status} />}
    </span>
  );
}
