import type { ComponentProps, CSSProperties, ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftCardProps extends Omit<ComponentProps<"div">, "title"> {
  title?: ReactNode;
  /** The heading level that fits the page. */
  titleAs?: "h2" | "h3" | "h4" | "strong";
  /** A picture or drawing. It sits in a sunken window at the top. */
  media?: ReactNode;
  /** Buttons at the bottom. */
  actions?: ReactNode;
  tone?: "base" | "accent";
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
}

export function HeftCard({ title, titleAs: Title = "h3", media, actions, tone = "base", finish, accent, className = "", style, children, ...props }: HeftCardProps) {
  return (
    <div
      data-tone={tone}
      data-heft-finish={finish}
      className={`heft heft-card ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      {...props}
    >
      {media && <div className="heft-card-media">{media}</div>}
      {title && <Title>{title}</Title>}
      {children && <div>{children}</div>}
      {actions && <footer>{actions}</footer>}
    </div>
  );
}
