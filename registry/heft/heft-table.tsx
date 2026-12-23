"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useState, type CSSProperties, type ReactNode } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";
type Direction = "ascending" | "descending";

export interface HeftTableColumn<Row> {
  key: keyof Row & string;
  label: string;
  /** Lets people sort by this column. */
  sortable?: boolean;
  /** "end" suits numbers. */
  align?: "start" | "end";
  /** Changes how a value looks. Sorting still uses the value itself. */
  format?: (value: Row[keyof Row & string], row: Row) => ReactNode;
}

export interface HeftTableProps<Row> {
  /** What the table shows. Read out by screen readers. */
  label: string;
  /** The first column names each row. */
  columns: HeftTableColumn<Row>[];
  rows: Row[];
  /** The value that is different in every row. The first column if left out. */
  rowKey?: keyof Row & string;
  defaultSort?: { key: keyof Row & string; direction?: Direction };
  /** Shown when there are no rows. */
  empty?: ReactNode;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

export function HeftTable<Row extends object>({ label, columns, rows, rowKey, defaultSort, empty = "Nothing here yet", finish, accent, className = "", style }: HeftTableProps<Row>) {
  const [sort, setSort] = useState<{ key?: string; direction: Direction }>({ key: defaultSort?.key, direction: defaultSort?.direction ?? "ascending" });
  const by = sort.key as keyof Row | undefined;
  const way = sort.direction === "ascending" ? 1 : -1;
  const sorted = by
    ? [...rows].sort((a, b) => {
        const [x, y] = [a[by], b[by]];
        if (typeof x === "number" && typeof y === "number") return (x - y) * way;
        return String(x).localeCompare(String(y), "en", { numeric: true }) * way;
      })
    : rows;

  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      data-heft-finish={finish}
      className={`heft heft-table ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <table>
        <thead>
          <tr>
            {columns.map((c) => {
              const on = c.key === sort.key;
              return (
                <th key={c.key} scope="col" data-align={c.align} aria-sort={c.sortable && on ? sort.direction : undefined}>
                  {c.sortable ? (
                    <button type="button" data-on={on ? "" : undefined} onClick={() => setSort({ key: c.key, direction: on && sort.direction === "ascending" ? "descending" : "ascending" })}>
                      {c.label}
                      <svg className="heft-icon" viewBox="0 0 24 24" aria-hidden="true">
                        <path d={on ? (sort.direction === "ascending" ? "M6 14.5l6-6 6 6" : "M6 9.5l6 6 6-6") : "M8 9l4-4 4 4M8 15l4 4 4-4"} />
                      </svg>
                    </button>
                  ) : (
                    c.label
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((row) => (
            <tr key={String(row[rowKey ?? columns[0].key])}>
              {columns.map((c, i) => {
                const shown = c.format ? c.format(row[c.key], row) : String(row[c.key]);
                return i ? <td key={c.key} data-align={c.align}>{shown}</td> : <th key={c.key} scope="row" data-align={c.align}>{shown}</th>;
              })}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length}>{empty}</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
