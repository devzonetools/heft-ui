"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useId, useRef, useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftFileProps {
  /** Shown above the tray. */
  label: string;
  onFilesChange?: (files: File[]) => void;
  /** Kinds to let in, such as "image/*" or ".pdf,.docx". */
  accept?: string;
  multiple?: boolean;
  /** The words on the front of the tray. */
  prompt?: string;
  /** A short tip under the tray. */
  hint?: string;
  /** What to fix. Replaces the hint. */
  error?: string;
  /** Shown when a file of another kind is dropped. */
  wrongKind?: string;
  /** Name of each remove key, before the file's name. */
  removeLabel?: string;
  /** Field name when used in a form. */
  name?: string;
  disabled?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

const size = (bytes: number) => (bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1e3))} KB` : `${(bytes / 1e6).toFixed(1)} MB`);
const ending = (name: string) => (name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "");
const fits = (file: File, accept?: string) =>
  !accept ||
  accept.split(",").some((part) => {
    const kind = part.trim().toLowerCase();
    if (kind.startsWith(".")) return file.name.toLowerCase().endsWith(kind);
    return kind.endsWith("/*") ? file.type.startsWith(kind.slice(0, -1)) : file.type === kind;
  });

export function HeftFile({ label, onFilesChange, accept, multiple, prompt = multiple ? "Drop files here or choose some" : "Drop a file here or choose one", hint, error, wrongKind = "That kind of file does not fit here", removeLabel = "Remove", name, disabled, finish, accent, className = "", style }: HeftFileProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [over, setOver] = useState(false);
  const [wrong, setWrong] = useState(false);

  const keep = (next: File[]) => {
    /* Writes the list back into the real field, so a form sends exactly what is shown. */
    const box = new DataTransfer();
    next.forEach((file) => box.items.add(file));
    if (input.current) input.current.files = box.files;
    setFiles(next);
    onFilesChange?.(next);
  };

  return (
    <div
      data-heft-finish={finish}
      className={`heft heft-field heft-file ${className}`}
      style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
    >
      <label htmlFor={id}>{label}</label>
      <span data-over={over ? "" : undefined}>
        <span aria-hidden="true">
          {files.length === 0 && <svg className="heft-icon" viewBox="0 0 24 24"><path d="M12 4v14M6 12.5l6 6 6-6" /></svg>}
          {files.slice(-3).map((file) => (
            <i key={`${file.name}-${file.size}-${file.lastModified}`}>{ending(file.name)}</i>
          ))}
        </span>
        <b id={`${id}-prompt`}>{prompt}</b>
        <input
          ref={input}
          type="file"
          id={id}
          name={name}
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          aria-invalid={error || wrong ? true : undefined}
          aria-describedby={`${id}-prompt ${id}-note`}
          onDragEnter={() => setOver(true)}
          onDragLeave={() => setOver(false)}
          onDrop={() => setOver(false)}
          onChange={(event) => {
            const picked = [...(event.target.files ?? [])];
            const good = picked.filter((file) => fits(file, accept));
            setWrong(good.length < picked.length);
            /* Closing the chooser without a choice empties the field, so put the files back. */
            if (!good.length) return keep(files);
            const known = new Set(files.map((file) => file.name + file.size));
            keep(multiple ? [...files, ...good.filter((file) => !known.has(file.name + file.size))] : good.slice(0, 1));
          }}
        />
      </span>
      {files.length > 0 && (
        <ul>
          {files.map((file, i) => (
            <li key={`${file.name}-${file.size}-${file.lastModified}`}>
              <span>{file.name}</span> {size(file.size)}
              <button
                type="button"
                className="heft-button"
                data-tone="base"
                aria-label={`${removeLabel} ${file.name}`}
                onClick={() => {
                  keep(files.filter((_, n) => n !== i));
                  input.current?.focus();
                }}
              >
                <svg className="heft-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17" /></svg>
              </button>
            </li>
          ))}
        </ul>
      )}
      <small id={`${id}-note`} aria-live="polite">{error || (wrong && wrongKind) || hint}</small>
      <i className="heft-sr" role="status">{files.map((file) => file.name).join(", ")}</i>
    </div>
  );
}
