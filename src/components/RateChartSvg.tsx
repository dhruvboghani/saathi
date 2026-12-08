import type { RateDailyRow } from "@/lib/supabase/types";

interface RateChartSvgProps {
  history: RateDailyRow[];
  label: string;
}

export function RateChartSvg({ history, label }: RateChartSvgProps) {
  if (history.length === 0) {
    return null;
  }

  const values = history.map((h) => h.close);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const width = 600;
  const height = 140;
  const padY = 14;

  const points = values.map((val, idx) => {
    const x =
      history.length === 1 ? width / 2 : (idx * width) / (history.length - 1);
    const y = height - padY - ((val - min) / span) * (height - padY * 2);
    return { x: x.toFixed(1), y: y.toFixed(1) };
  });

  const linePath = points
    .map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x} ${p.y}`)
    .join(" ");
  const areaPath = `${linePath} L${width} ${height} L0 ${height} Z`;

  return (
    <figure className="m-0">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full h-36 block"
        role="img"
        aria-label={label}
        preserveAspectRatio="none"
      >
        <title>{label}</title>
        <path d={areaPath} fill="rgba(255, 90, 31, 0.14)" />
        <path
          d={linePath}
          fill="none"
          stroke="#FF5A1F"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <figcaption className="flex justify-between text-xs mt-2" style={{ color: "#55575A" }}>
        <span>{history[0]?.date}</span>
        <span>
          Low: ₹{min.toLocaleString("en-IN")} · High: ₹
          {max.toLocaleString("en-IN")}
        </span>
        <span>{history.at(-1)?.date}</span>
      </figcaption>
    </figure>
  );
}
