import type { LucideIcon } from "lucide-react";

type Tone = "lime" | "cream" | "white";

function Sparkline({ values, stroke }: { values: number[]; stroke: string }) {
  if (values.length < 2) return null;
  const max = Math.max(...values);
  const min = Math.min(...values);
  const points = values.map((value, index) => {
    const x = (index / (values.length - 1)) * 72;
    const y = 26 - ((value - min) / Math.max(max - min, 1)) * 22;
    return `${x},${y}`;
  }).join(" ");
  return (
    <svg className="spark" viewBox="0 0 72 28" aria-hidden="true">
      <polyline fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" points={points} />
    </svg>
  );
}

function Ring({ value }: { value: number }) {
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <span className="ring-wrap" aria-hidden="true">
      <svg width="72" height="72" viewBox="0 0 72 72">
        <circle cx="36" cy="36" r={radius} fill="none" stroke="currentColor" strokeOpacity="0.16" strokeWidth="7" />
        <circle cx="36" cy="36" r={radius} fill="none" stroke="currentColor" strokeWidth="7" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} transform="rotate(-90 36 36)" />
      </svg>
      <span className="tabular">{value}%</span>
    </span>
  );
}

export function StatCard({
  label,
  value,
  meta,
  icon: Icon,
  tone = "white",
  spark,
  ring,
  onClick,
}: {
  label: string;
  value: string;
  meta: string;
  icon: LucideIcon;
  tone?: Tone;
  spark?: number[];
  ring?: number;
  onClick?: () => void;
}) {
  return (
    <button className={`stat-card ${tone}`} onClick={onClick} type="button">
      <div className="stat-top">
        <span className="icon-circle"><Icon size={18} strokeWidth={1.8} /></span>
        {ring != null ? <Ring value={ring} /> : spark ? <Sparkline values={spark} stroke="currentColor" /> : null}
      </div>
      <div>
        <p className="stat-label">{label}</p>
        <p className="stat-value tabular">{value}</p>
      </div>
      <div className="stat-meta"><span>{meta}</span></div>
    </button>
  );
}
