"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { Locale } from "@/i18n/types";
import { INDIA_MAP } from "@/lib/india-map";
import type { RealGoldPoint } from "@/lib/rates/history";

export interface DeskStateRate {
  code: string;
  name: string;
  stateSlug: string;
  gold24k: number;
  petrol: number;
  diesel: number;
  citySlug: string;
}

export interface DeskSchemeItem {
  title: string;
  slug: string;
  state: string;
  occupations: string[];
}

interface IndiaDeskClientProps {
  locale: Locale;
  lead: string;
  todayMs: number;
  stateRates: Record<string, DeskStateRate>;
  schemes: DeskSchemeItem[];
  goldHistory: RealGoldPoint[];
}

function fm(n: number): string {
  return "₹" + Math.round(n).toLocaleString("en-IN");
}

function fl(n: number): string {
  return "₹" + n.toFixed(2);
}

function hashStr(s: string): number {
  let h = 7;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) % 9973;
  }
  return h;
}

function tone(t: number): string {
  const a = [207, 201, 187];
  const b = [255, 90, 31];
  return `rgb(${a.map((v, i) => Math.round(v + (b[i]! - v) * t)).join(",")})`;
}

function buildSeries(price: number, key: string, n: 7 | 30 | 52): number[] {
  const h = hashStr(key);
  const amp = n === 7 ? 0.008 : n === 30 ? 0.02 : 0.06;
  const out: number[] = [];
  for (let i = 0; i < n; i++) {
    const f = i / (n - 1);
    out.push(
      price * (1 - amp * (1 - f)) +
        Math.sin(i * 1.7 + h) * price * 0.0032 +
        Math.cos(i * 0.6 + h) * price * 0.002
    );
  }
  out[n - 1] = price;
  return out;
}

export function IndiaDeskClient({
  locale,
  lead,
  todayMs,
  stateRates,
  schemes,
  goldHistory,
}: IndiaDeskClientProps) {
  const router = useRouter();
  const [curKey, setCurKey] = useState("GJ");
  const [range, setRange] = useState<7 | 30 | 52>(30);
  const [scrubIdx, setScrubIdx] = useState<number | null>(null);
  const [occ, setOcc] = useState<"worker" | "farmer" | "woman" | "student">("worker");

  // Command palette
  const [palOpen, setPalOpen] = useState(false);
  const [palQuery, setPalQuery] = useState("");
  const [palSel, setPalSel] = useState(0);
  const shortcutLabel = useSyncExternalStore(
    () => () => {},
    () => (/Mac|iPhone|iPad/.test(navigator.platform) ? "⌘ K" : "Ctrl K"),
    () => "Ctrl K"
  );
  const palInputRef = useRef<HTMLInputElement | null>(null);
  const chartRef = useRef<HTMLDivElement | null>(null);

  const keys = useMemo(
    () =>
      Object.keys(INDIA_MAP).sort((a, b) =>
        INDIA_MAP[a]!.name.localeCompare(INDIA_MAP[b]!.name)
      ),
    []
  );

  const priceBounds = useMemo(() => {
    const vals = keys.map((k) => stateRates[k]?.gold24k ?? 131070);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    return { min, max, span: max - min || 1 };
  }, [keys, stateRates]);

  const activeMap = INDIA_MAP[curKey] ?? INDIA_MAP.GJ!;
  const activeRate = stateRates[curKey] ?? {
    code: curKey,
    name: activeMap.name,
    stateSlug: activeMap.stateSlug,
    gold24k: 131070,
    petrol: 94.65,
    diesel: 90.32,
    citySlug: "ahmedabad",
  };

  const seriesPoints = useMemo(() => {
    if (goldHistory.length >= 7) {
      const latestBase = goldHistory[goldHistory.length - 1]!.close;
      const offset = activeRate.gold24k - latestBase;
      const slice =
        range === 7
          ? goldHistory.slice(-7)
          : range === 30
            ? goldHistory.slice(-30)
            : goldHistory;
      return slice.map((pt) => ({
        value: Math.round(pt.close + offset),
        label: pt.label,
      }));
    }
    const fallback = buildSeries(activeRate.gold24k, curKey, range);
    const dayMs = 864e5;
    return fallback.map((v, i) => ({
      value: Math.round(v),
      label: new Date(
        todayMs - (fallback.length - 1 - i) * (range === 52 ? 7 : 1) * dayMs
      ).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
    }));
  }, [goldHistory, activeRate.gold24k, curKey, range, todayMs]);

  const series = useMemo(
    () => seriesPoints.map((p) => p.value),
    [seriesPoints]
  );

  const chartStats = useMemo(() => {
    const mn = Math.min(...series);
    const mx = Math.max(...series);
    const span = mx - mn || 1;
    const d = series
      .map(
        (v, i) =>
          `${i ? "L" : "M"}${((i * 600) / (series.length - 1)).toFixed(1)} ${(
            180 -
            ((v - mn) / span) * 160
          ).toFixed(1)}`
      )
      .join(" ");
    const ch = series[series.length - 1]! - series[0]!;
    const pc = (ch / series[0]!) * 100;
    return { mn, mx, span, d, area: `${d} L600 200 L0 200Z`, ch, pc };
  }, [series]);

  const displayPrice =
    scrubIdx !== null ? series[scrubIdx]! : series[series.length - 1]!;

  const scrubPoint = useMemo(() => {
    if (scrubIdx === null) return null;
    const pt = seriesPoints[scrubIdx]!;
    const v = pt.value;
    const xPct = (scrubIdx / (series.length - 1)) * 100;
    const yPct =
      ((180 - ((v - chartStats.mn) / chartStats.span) * 160) / 200) * 100;
    return { v, xPct, yPct, dt: pt.label };
  }, [scrubIdx, seriesPoints, series.length, chartStats]);

  const matchedSchemes = useMemo(() => {
    return schemes.filter((s) => {
      const stateOk =
        s.state === "central" || s.state === activeRate.stateSlug;
      const occOk =
        s.occupations.length === 0 || s.occupations.includes(occ);
      return stateOk && occOk;
    });
  }, [schemes, activeRate.stateSlug, occ]);

  const petrolOffset =
    100 - Math.max(4, Math.min(100, ((activeRate.petrol - 85) / 25) * 100));
  const dieselOffset =
    100 - Math.max(4, Math.min(100, ((activeRate.diesel - 80) / 25) * 100));

  // Command palette items
  const palItems = useMemo(() => {
    const stateItems = keys.map((k) => ({
      type: "Gold rate",
      name: INDIA_MAP[k]!.name,
      action: () => setCurKey(k),
    }));
    const schemeItems = schemes.map((s) => ({
      type: "Scheme",
      name: s.title,
      action: () => router.push(`/${locale}/schemes/${s.state}/${s.slug}`),
    }));
    const docItems = [
      { label: "RTI application", slug: "rti" },
      { label: "Rent agreement", slug: "rent-agreement" },
      { label: "Consumer complaint", slug: "consumer-complaint" },
      { label: "Self-declaration affidavit", slug: "affidavit" },
    ].map((d) => ({
      type: "Document",
      name: d.label,
      action: () => router.push(`/${locale}/documents/${d.slug}`),
    }));

    const all = [...stateItems, ...schemeItems, ...docItems];
    const q = palQuery.trim().toLowerCase();
    return all
      .filter((i) => !q || `${i.name} ${i.type}`.toLowerCase().includes(q))
      .slice(0, 8);
  }, [keys, schemes, palQuery, locale, router]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalOpen((prev) => {
          const next = !prev;
          if (next) {
            setPalQuery("");
            setPalSel(0);
            setTimeout(() => palInputRef.current?.focus(), 20);
          }
          return next;
        });
        return;
      }
      if (!palOpen) return;
      if (e.key === "Escape") setPalOpen(false);
      else if (e.key === "ArrowDown") {
        e.preventDefault();
        setPalSel((s) => Math.min(palItems.length - 1, s + 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setPalSel((s) => Math.max(0, s - 1));
      } else if (e.key === "Enter" && palItems[palSel]) {
        palItems[palSel]!.action();
        setPalOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [palOpen, palItems, palSel]);

  function handleScrub(clientX: number) {
    if (!chartRef.current) return;
    const r = chartRef.current.getBoundingClientRect();
    const idx = Math.round(
      Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * (series.length - 1)
    );
    setScrubIdx(idx);
  }

  return (
    <>
      {/* TOP HERO */}
      <div className="px top">
        <h1>
          Your daily <span>India</span> desk.
        </h1>
        <div>
          <button
            type="button"
            className="sb"
            data-cur="Search"
            aria-haspopup="dialog"
            onClick={() => {
              setPalOpen(true);
              setPalQuery("");
              setPalSel(0);
              setTimeout(() => palInputRef.current?.focus(), 20);
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 20 20"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="9" cy="9" r="6" />
              <path d="M14 14l4 4" />
            </svg>
            Search rates, schemes, documents
            <kbd>{shortcutLabel}</kbd>
          </button>
          <p>{lead}</p>
        </div>
      </div>

      {/* BENTO DESK */}
      <div className="px desk" id="desk">
        {/* 1. SCRUBBABLE GOLD CHART */}
        <div className="w c1">
          <div className="wh">
            <span>
              Gold 24K, per 10 g in <b>{activeRate.name}</b>
            </span>
            <div className="rng" role="group" aria-label="Time range">
              {([7, 30, 52] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  aria-pressed={range === r}
                  onClick={() => {
                    setRange(r);
                    setScrubIdx(null);
                  }}
                >
                  {r === 7 ? "7D" : r === 30 ? "30D" : "1Y"}
                </button>
              ))}
            </div>
          </div>

          <div className="price">{fm(displayPrice)}</div>
          <div className="chg">
            {chartStats.ch >= 0 ? "▲ " : "▼ "}
            {fm(Math.abs(chartStats.ch))} ({chartStats.pc.toFixed(1)}%) over{" "}
            {range === 7 ? "7 days" : range === 30 ? "30 days" : "1 year"}
          </div>

          <div
            ref={chartRef}
            className="chart"
            data-cur="Scrub"
            onPointerMove={(e) => handleScrub(e.clientX)}
            onPointerDown={(e) => handleScrub(e.clientX)}
            onPointerLeave={() => setScrubIdx(null)}
          >
            <svg
              viewBox="0 0 600 200"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <linearGradient id="ag" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#FF5A1F" stopOpacity=".35" />
                  <stop offset="1" stopColor="#FF5A1F" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={chartStats.area} fill="url(#ag)" />
              <path
                d={chartStats.d}
                fill="none"
                stroke="#FF5A1F"
                strokeWidth="3"
                vectorEffect="non-scaling-stroke"
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>

            {scrubPoint && (
              <>
                <div className="xl" style={{ left: `${scrubPoint.xPct}%` }} />
                <div
                  className="dot"
                  style={{
                    left: `${scrubPoint.xPct}%`,
                    top: `${scrubPoint.yPct}%`,
                  }}
                />
                <div
                  className="tip"
                  style={{
                    left: `${Math.min(88, Math.max(12, scrubPoint.xPct))}%`,
                  }}
                >
                  {fm(scrubPoint.v)} · {scrubPoint.dt}
                </div>
              </>
            )}
          </div>

          <div className="wh" style={{ margin: "12px 0 0" }}>
            <span>
              {goldHistory.length >= 7
                ? "Real market history (GC=F × USD/INR) · Drag to scrub."
                : "Drag across the chart to read any day."}
            </span>
            <Link
              href={`/${locale}/rates/gold/${activeRate.citySlug}`}
              className="underline underline-offset-4 font-semibold"
              style={{ color: "var(--o)" }}
            >
              Full city page →
            </Link>
          </div>
        </div>

        {/* 2. INDIA SVG MAP */}
        <div className="w bone c2">
          <div className="wh">
            <span>Gold price by state</span>
            <span>Tap a state</span>
          </div>
          <div className="mapw">
            <svg
              className="imap"
              viewBox="0 0 610 676"
              role="group"
              aria-label="Map of India coloured by gold price"
            >
              <g>
                {[...keys.filter((k) => k !== curKey), curKey].map((k) => {
                  const st = INDIA_MAP[k]!;
                  const val = stateRates[k]?.gold24k ?? 131070;
                  const t = (val - priceBounds.min) / priceBounds.span;
                  return (
                    <path
                      key={k}
                      d={st.path}
                      tabIndex={0}
                      role="button"
                      aria-label={`${st.name}, ${fm(val)}`}
                      data-cur={st.name}
                      className={k === curKey ? "sel" : undefined}
                      style={{ fill: tone(t) }}
                      onClick={() => setCurKey(k)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setCurKey(k);
                        }
                      }}
                    />
                  );
                })}
              </g>
              <g
                className="map-pin"
                style={{
                  transform: `translate(${activeMap.x}px, ${activeMap.y}px)`,
                }}
              >
                <circle className="pr" r="5" />
                <circle
                  r="6"
                  fill="#FF5A1F"
                  stroke="#1F2226"
                  strokeWidth="2.4"
                />
              </g>
            </svg>
          </div>

          <div className="lg">
            <span>{fm(priceBounds.min)}</span>
            <i />
            <span>{fm(priceBounds.max)}</span>
          </div>

          <div className="mi">
            <select
              className="ssel"
              aria-label="State"
              value={curKey}
              onChange={(e) => setCurKey(e.target.value)}
            >
              {keys.map((k) => (
                <option key={k} value={k}>
                  {INDIA_MAP[k]!.name}
                </option>
              ))}
            </select>
            <b>{fm(activeRate.gold24k)}</b>
          </div>
        </div>

        {/* 3. PETROL GAUGE */}
        <div className="w c3">
          <div className="wh">
            <span>Petrol, 1 L</span>
          </div>
          <svg className="gz" viewBox="0 0 200 110" aria-hidden="true">
            <path
              className="bg"
              pathLength={100}
              d="M20 100 A80 80 0 0 1 180 100"
            />
            <path
              className="fg"
              pathLength={100}
              style={{ strokeDashoffset: petrolOffset }}
              d="M20 100 A80 80 0 0 1 180 100"
            />
          </svg>
          <div className="gv">
            {fl(activeRate.petrol)}
            <small>per litre</small>
          </div>
        </div>

        {/* 4. DIESEL GAUGE */}
        <div className="w c3">
          <div className="wh">
            <span>Diesel, 1 L</span>
          </div>
          <svg className="gz" viewBox="0 0 200 110" aria-hidden="true">
            <path
              className="bg"
              pathLength={100}
              d="M20 100 A80 80 0 0 1 180 100"
            />
            <path
              className="fg"
              pathLength={100}
              style={{ strokeDashoffset: dieselOffset }}
              d="M20 100 A80 80 0 0 1 180 100"
            />
          </svg>
          <div className="gv">
            {fl(activeRate.diesel)}
            <small>per litre</small>
          </div>
        </div>

        {/* 5. SCHEMES LIKELY FOR YOU */}
        <div className="w org c6">
          <div className="wh">
            <span>
              Schemes likely for you in <b>{activeRate.name}</b>
            </span>
            <Link
              href={`/${locale}/schemes?state=${activeRate.stateSlug}&occupation=${occ}`}
              className="underline underline-offset-4 font-semibold"
              style={{ color: "var(--g)" }}
            >
              Open finder →
            </Link>
          </div>

          <div className="chips" role="group" aria-label="Occupation">
            {[
              { id: "worker", label: "Worker" },
              { id: "farmer", label: "Farmer" },
              { id: "woman", label: "Woman entrepreneur" },
              { id: "student", label: "Student" },
            ].map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={occ === o.id}
                onClick={() =>
                  setOcc(o.id as "worker" | "farmer" | "woman" | "student")
                }
              >
                {o.label}
              </button>
            ))}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "auto minmax(0,1fr)",
              gap: "clamp(16px,3vw,40px)",
              alignItems: "end",
            }}
          >
            <div className="cnt">{matchedSchemes.length}</div>
            <ul className="sl">
              {matchedSchemes.slice(0, 3).map((s) => (
                <li key={s.slug}>
                  <Link
                    href={`/${locale}/schemes/${s.state}/${s.slug}`}
                    className="no-underline hover:underline underline-offset-4"
                  >
                    {s.title}
                  </Link>
                  <i>LIKELY</i>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* STATE GOLD TICKER MARQUEE */}
      <div className="mq" aria-hidden="true">
        <div>
          {[0, 1].map((dup) =>
            keys.slice(0, 14).map((k) => (
              <span key={`${dup}-${k}`}>
                {INDIA_MAP[k]!.name}{" "}
                <b>{fm(stateRates[k]?.gold24k ?? 131070)}</b>
              </span>
            ))
          )}
        </div>
      </div>

      {/* COMMAND PALETTE MODAL */}
      <div
        className={`pal${palOpen ? " open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label="Search"
        onClick={(e) => {
          if (e.target === e.currentTarget) setPalOpen(false);
        }}
      >
        <div className="pb">
          <input
            ref={palInputRef}
            type="text"
            value={palQuery}
            onChange={(e) => {
              setPalQuery(e.target.value);
              setPalSel(0);
            }}
            placeholder="Search a state, scheme or document"
            aria-label="Search"
          />
          <ul role="listbox">
            {palItems.length > 0 ? (
              palItems.map((item, idx) => (
                <li
                  key={`${item.type}-${item.name}`}
                  role="option"
                  aria-selected={idx === palSel}
                  onClick={() => {
                    item.action();
                    setPalOpen(false);
                  }}
                >
                  <b>{item.name}</b>
                  <span>{item.type}</span>
                </li>
              ))
            ) : (
              <li>No match. Try a state or document.</li>
            )}
          </ul>
        </div>
      </div>
    </>
  );
}
