"use client";

import type { CSSProperties } from "react";

interface OdometerDisplayProps {
  value: string;
  size?: "big" | "sm";
  ariaLabel?: string;
}

const DIGITS = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];

export function OdometerDisplay({
  value,
  size = "big",
  ariaLabel,
}: OdometerDisplayProps) {
  const chars = value.split("");
  const digitCount = chars.filter((c) => /\d/.test(c)).length;
  let dIdx = 0;

  return (
    <div
      className={`mt ${size}`}
      role="img"
      aria-label={ariaLabel ?? value}
    >
      {chars.map((ch, idx) => {
        if (/\d/.test(ch)) {
          const delayMs = (digitCount - 1 - dIdx) * 70;
          dIdx++;
          const style = {
            "--d": ch,
            transitionDelay: `${delayMs}ms`,
          } as CSSProperties;

          return (
            <span className="c" key={`d-${idx}`}>
              <i style={style}>
                {DIGITS.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </i>
            </span>
          );
        }
        return (
          <span
            className={`s${ch === "₹" ? " r" : ""}`}
            key={`s-${idx}`}
          >
            {ch}
          </span>
        );
      })}
    </div>
  );
}
