"use client";
/* Heft UI by DevZone Tools. MIT License. https://devzone.tools/ui */
import { useEffect, useRef, useState, type CSSProperties } from "react";
import "./heft.css";

type Finish = "plastic" | "metal" | "clay";

export interface HeftDiceProps {
  /** One number from 1 to 6 for each die. Two dice if left out. */
  defaultValue?: number[];
  /** Called when the dice stop. */
  onRoll?: (values: number[]) => void;
  label?: string;
  disabled?: boolean;
  finish?: Finish;
  /** Any CSS colour. */
  accent?: string;
  className?: string;
  style?: CSSProperties;
}

type Vec = [number, number, number];

// Opposite faces add up to seven.
const FACES: { value: number; turn: string; normal: Vec }[] = [
  { value: 1, turn: "", normal: [0, 0, 1] },
  { value: 6, turn: "rotateY(180deg)", normal: [0, 0, -1] },
  { value: 3, turn: "rotateY(90deg)", normal: [1, 0, 0] },
  { value: 4, turn: "rotateY(-90deg)", normal: [-1, 0, 0] },
  { value: 2, turn: "rotateX(90deg)", normal: [0, -1, 0] },
  { value: 5, turn: "rotateX(-90deg)", normal: [0, 1, 0] },
];
const DOTS: Record<number, number[]> = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
/** Turns (x, then y) that bring each value to the top. */
const TO_TOP: Record<number, [number, number]> = { 2: [0, 0], 5: [180, 0], 1: [90, 0], 6: [90, 180], 3: [90, -90], 4: [90, 90] };

const rad = Math.PI / 180;
const aboutX = ([x, y, z]: Vec, deg: number): Vec => [x, y * Math.cos(deg * rad) - z * Math.sin(deg * rad), y * Math.sin(deg * rad) + z * Math.cos(deg * rad)];
const aboutY = ([x, y, z]: Vec, deg: number): Vec => [x * Math.cos(deg * rad) + z * Math.sin(deg * rad), y, z * Math.cos(deg * rad) - x * Math.sin(deg * rad)];
/** Brightness of a surface facing x, y, z. The light is up, left and towards the viewer. */
const lit = ([x, y, z]: Vec) => Math.min(1, Math.max(0.3, 0.62 + 0.42 * (-0.42 * x - 0.78 * y + 0.46 * z))).toFixed(3);

function pose(index: number, x: number, y: number, lift: number) {
  const yaw = index % 2 ? 28 : -34;
  return {
    cube: `translateY(${(-lift).toFixed(2)}px) rotateX(-30deg) rotateY(${yaw}deg) rotateX(${x.toFixed(2)}deg) rotateY(${y.toFixed(2)}deg)`,
    shadow: (1 - lift / 260).toFixed(3),
    light: FACES.map((face) => lit(aboutX(aboutY(aboutX(aboutY(face.normal, y), x), yaw), -30))),
  };
}

export function HeftDice({ defaultValue = [5, 3], onRoll, label = "Roll the dice", disabled, finish, accent, className = "", style }: HeftDiceProps) {
  const [values, setValues] = useState(defaultValue);
  const [rolling, setRolling] = useState(false);
  const dice = useRef<(HTMLSpanElement | null)[]>([]);
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const place = (index: number, x: number, y: number, lift: number) => {
    const die = dice.current[index];
    if (!die) return;
    const p = pose(index, x, y, lift);
    const cube = die.lastElementChild as HTMLElement;
    die.style.setProperty("--s", p.shadow);
    cube.style.transform = p.cube;
    [...cube.children].forEach((face, i) => (face as HTMLElement).style.setProperty("--l", p.light[i % 6]));
  };

  const roll = () => {
    if (rolling) return;
    const next = values.map(() => 1 + Math.floor(Math.random() * 6));
    const stop = () => {
      next.forEach((value, i) => place(i, ...TO_TOP[value], 0));
      setValues(next);
      setRolling(false);
      onRoll?.(next);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return stop();
    setRolling(true);
    const began = performance.now();
    const step = (now: number) => {
      let moving = false;
      next.forEach((value, i) => {
        const time = Math.min(1, Math.max(0, (now - began) / (950 + i * 180)));
        const left = (1 - time) ** 3;
        const [x, y] = TO_TOP[value];
        if (time < 1) moving = true;
        place(i, x - 720 * left, y + (i % 2 ? -540 : 540) * left, Math.abs(Math.sin(time * Math.PI * 2.5)) * 70 * (1 - time));
      });
      if (moving) frame.current = requestAnimationFrame(step);
      else stop();
    };
    frame.current = requestAnimationFrame(step);
  };

  return (
    <>
      <button
        type="button"
        disabled={disabled}
        onClick={roll}
        data-heft-finish={finish}
        className={`heft heft-dice ${className}`}
        style={{ ...(accent && { "--heft-accent": accent }), ...style } as CSSProperties}
      >
        {values.map((value, i) => {
          const p = pose(i, ...TO_TOP[value], 0);
          return (
            <span key={i} ref={(el) => { dice.current[i] = el; }} className="heft-die" data-value={value} aria-hidden="true" style={{ "--s": p.shadow } as CSSProperties}>
              <span className="heft-die-shadow" />
              <span className="heft-die-cube" style={{ transform: p.cube }}>
                {FACES.map((face, f) => (
                  <i key={`core${f}`} data-core="" style={{ transform: `${face.turn} translateZ(37px)`, "--l": p.light[f] } as CSSProperties} />
                ))}
                {FACES.map((face, f) => (
                  <i key={f} style={{ transform: `${face.turn} translateZ(42px)`, "--l": p.light[f] } as CSSProperties}>
                    {DOTS[face.value].map((dot) => (
                      <b key={dot} style={{ gridArea: `${Math.ceil(dot / 3)} / ${((dot - 1) % 3) + 1}` }} />
                    ))}
                  </i>
                ))}
              </span>
            </span>
          );
        })}
        <span className="heft-sr">{label}.</span>
      </button>
      <span className="heft-sr" role="status">{rolling ? "Rolling" : `Showing ${values.join(" and ")}`}</span>
    </>
  );
}
