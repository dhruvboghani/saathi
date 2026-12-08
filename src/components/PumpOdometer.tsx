"use client";

import { useEffect, useState } from "react";
import { OdometerDisplay } from "./OdometerDisplay";

export interface PumpCityRow {
  slug: string;
  name: string;
  gold24k: number;
  gold22k: number;
  silver: number;
  petrol: number;
  diesel: number;
}

interface PumpOdometerProps {
  cities: PumpCityRow[];
  dateLabel: string;
}

function fm(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

function fl(n: number): string {
  return "₹" + n.toFixed(2);
}

export function PumpOdometer({ cities, dateLabel }: PumpOdometerProps) {
  const [cur, setCur] = useState(0);
  const [userPicked, setUserPicked] = useState(false);

  useEffect(() => {
    if (userPicked || cities.length <= 1) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const timer = setInterval(() => {
      if (!document.hidden) {
        setCur((prev) => (prev + 1) % cities.length);
      }
    }, 5000);
    return () => clearInterval(timer);
  }, [userPicked, cities.length]);

  const active = cities[cur] ?? cities[0]!;

  return (
    <div className="in" id="top">
      <div className="pump">
        <div className="pt">
          <span>
            Gold 24K, per 10 g in <b>{active.name}</b>
          </span>
          <span>Sample figures · {dateLabel}</span>
        </div>

        <OdometerDisplay
          value={fm(active.gold24k)}
          size="big"
          ariaLabel={`Gold 24K rate in ${active.name}: ${fm(active.gold24k)}`}
        />

        <div className="chips" role="group" aria-label="City">
          {cities.map((c, idx) => {
            const isSelected = idx === cur;
            const isAuto = isSelected && !userPicked;
            return (
              <button
                key={c.slug}
                type="button"
                aria-pressed={isSelected}
                className={isAuto ? "auto" : undefined}
                onClick={() => {
                  setUserPicked(true);
                  setCur(idx);
                }}
              >
                {c.name}
              </button>
            );
          })}
        </div>

        <div className="mini">
          <div>
            <span>Gold 22K, 10 g</span>
            <OdometerDisplay value={fm(active.gold22k)} size="sm" />
          </div>
          <div>
            <span>Silver, 1 kg</span>
            <OdometerDisplay value={fm(active.silver)} size="sm" />
          </div>
          <div>
            <span>Petrol, 1 L</span>
            <OdometerDisplay value={fl(active.petrol)} size="sm" />
          </div>
          <div>
            <span>Diesel, 1 L</span>
            <OdometerDisplay value={fl(active.diesel)} size="sm" />
          </div>
        </div>
      </div>
    </div>
  );
}
