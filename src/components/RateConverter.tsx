"use client";

import { useState, useMemo } from "react";
import type { UrlRateType } from "@/lib/rates/queries";

interface RateConverterProps {
  urlType: UrlRateType;
  baseValue: number;
}

export function RateConverter({ urlType, baseValue }: RateConverterProps) {
  const isGold = urlType === "gold";
  const isSilver = urlType === "silver";
  const isPrecious = isGold || isSilver;

  const [qty, setQty] = useState(isGold ? "10" : isSilver ? "1" : "10");
  const [unit, setUnit] = useState(
    isGold ? "1" : isSilver ? "1000" : "1"
  );

  const total = useMemo(() => {
    const q = parseFloat(qty) || 0;
    const u = parseFloat(unit) || 1;
    if (isGold) {
      // baseValue is per 10g
      return Math.round((baseValue / 10) * q * u);
    }
    if (isSilver) {
      // baseValue is per 1kg (1000g)
      return Math.round((baseValue / 1000) * q * u);
    }
    return Math.round(baseValue * q * 100) / 100;
  }, [baseValue, qty, unit, isGold, isSilver]);

  return (
    <div className="cv" style={{ marginTop: 0 }}>
      <label htmlFor="rc-qty" className="lab" style={{ color: "var(--bd)" }}>
        {isPrecious ? "Weight converter" : "Quantity calculator"}
      </label>
      <div className="row">
        <input
          id="rc-qty"
          type="number"
          min="0"
          step="any"
          value={qty}
          onChange={(e) => setQty(e.target.value)}
          aria-label="Quantity"
        />
        {isPrecious ? (
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            aria-label="Unit"
          >
            <option value="1">gram</option>
            <option value="10">10 g</option>
            <option value="11.6638">tola</option>
            <option value="1000">kg</option>
          </select>
        ) : (
          <select value="1" disabled aria-label="Unit">
            <option value="1">{urlType === "cng" ? "kg" : "litre"}</option>
          </select>
        )}
      </div>
      <div className="o">
        ₹{total.toLocaleString("en-IN", isPrecious ? undefined : { minimumFractionDigits: 2 })}
      </div>
    </div>
  );
}
