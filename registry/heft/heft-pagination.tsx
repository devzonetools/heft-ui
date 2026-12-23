"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useState, type CSSProperties, type ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftPaginationProps {
  /** How many pages there are. */
  pages: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  /** Turns the keys into links, such as (page) => `/blog?page=${page}`. */
  href?: (page: number) => string;
  /** Read out by screen readers. */
  label?: string;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

/** The pages to show. 0 stands for a gap. Never more than five entries, so it fits a phone. */
function shown(page: number, pages: number): number[] {
  if (pages <= 5) return Array.from({ length: pages }, (_, i) => i + 1);
  if (page <= 3) return [1, 2, 3, 0, pages];
  if (page >= pages - 2) return [1, 0, pages - 2, pages - 1, pages];
  return [1, 0, page, 0, pages];
}

export function HeftPagination({ pages, page, defaultPage = 1, onPageChange, href, label = "Pages", finish, accent, className = "", style }: HeftPaginationProps) {
  const [inner, setInner] = useState(defaultPage);
  const current = Math.min(pages, Math.max(1, page ?? inner));

  const go = (next: number) => {
    if (next === current || next < 1 || next > pages) return;
    setInner(next);
    onPageChange?.(next);
  };
  const key = (name: string, to: number, name2: string, content: ReactNode) => {
    const off = to < 1 || to > pages;
    const shared = {
      className: "heft-button",
      "data-tone": to === current ? "accent" : "base",
      "aria-label": name2,
      "aria-current": to === current ? ("page" as const) : undefined,
      "aria-disabled": off || undefined,
      onClick: () => go(to),
    };
    return href && !off ? (
      <a key={name} href={href(to)} {...shared}>{content}</a>
    ) : (
      <button key={name} type="button" {...shared}>{content}</button>
    );
  };
  const arrow = (d: string) => <svg viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

  return (
    <nav
      aria-label={label}
      data-heft-finish={finish}
      className={`heft heft-pages ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      {key("previous", current - 1, "Previous page", arrow("M14.5 6l-6 6 6 6"))}
      {shown(current, pages).map((p, i) => (p ? key(`page-${p}`, p, `Page ${p}`, p) : <i key={`gap-${i}`} aria-hidden="true">…</i>))}
      {key("next", current + 1, "Next page", arrow("M9.5 6l6 6-6 6"))}
    </nav>
  );
}
