"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { formatMoney } from "@/lib/format";

function readChartColors() {
  if (typeof window === "undefined") {
    return { line: "#DDD9D0", muted: "#77776F", ink: "#141414", accent: "#D6ED39", expense: "#141414" };
  }
  const styles = getComputedStyle(document.documentElement);
  return {
    line: styles.getPropertyValue("--line").trim() || "#DDD9D0",
    muted: styles.getPropertyValue("--muted").trim() || "#77776F",
    ink: styles.getPropertyValue("--ink").trim() || "#141414",
    accent: styles.getPropertyValue("--accent").trim() || "#D6ED39",
    expense: styles.getPropertyValue("--chart-expense").trim() || "#141414",
  };
}

function useChartColors() {
  const [colors, setColors] = useState(readChartColors);
  useEffect(() => {
    const sync = () => setColors(readChartColors());
    sync();
    window.addEventListener("form-theme", sync);
    return () => window.removeEventListener("form-theme", sync);
  }, []);
  return colors;
}

function ChartTooltip({ active, payload, label, currency }: { active?: boolean; payload?: ReadonlyArray<{ name?: string; value?: number }>; label?: string | number; currency: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="tooltip-card">
      <strong>{label}</strong>
      {payload.map((item) => (
        <div key={item.name}>{item.name}: {typeof item.value === "number" && item.name !== "Check-ins" ? formatMoney(item.value, currency) : item.value}</div>
      ))}
    </div>
  );
}

export function AttendanceChart({ data }: { data: { day: string; value: number }[] }) {
  const colors = useChartColors();
  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke={colors.line} vertical={false} />
          <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: colors.muted, fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: colors.muted, fontSize: 12 }} />
          <Tooltip content={<ChartTooltip currency="PKR" />} />
          <Line type="monotone" dataKey="value" name="Check-ins" stroke={colors.ink} strokeWidth={2.4} dot={false} activeDot={{ r: 5, fill: colors.accent, stroke: colors.ink }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function FinanceChart({ data, currency }: { data: { month: string; income: number; expenses: number }[]; currency: string }) {
  const colors = useChartColors();
  return (
    <div className="chart-box">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -8, bottom: 0 }} barGap={6}>
          <CartesianGrid stroke={colors.line} vertical={false} />
          <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fill: colors.muted, fontSize: 12 }} />
          <YAxis tickLine={false} axisLine={false} tick={{ fill: colors.muted, fontSize: 12 }} tickFormatter={(value) => `${Math.round(Number(value) / 1000)}k`} />
          <Tooltip content={<ChartTooltip currency={currency} />} />
          <Bar dataKey="income" name="Income" fill={colors.accent} radius={[10, 10, 10, 10]} />
          <Bar dataKey="expenses" name="Expenses" fill={colors.expense} radius={[10, 10, 10, 10]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
