"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Point = { day: string; klik: number };

export default function ClicksChart({ data }: { data: Point[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="klikFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#facc15" stopOpacity={0.9} />
              <stop offset="95%" stopColor="#facc15" stopOpacity={0.15} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#0a0a0a" strokeOpacity={0.15} strokeDasharray="4 4" vertical={false} />
          <XAxis dataKey="day" tick={{ fill: "#0a0a0a", fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#0a0a0a", fontSize: 12, fontWeight: 700 }} axisLine={false} tickLine={false} allowDecimals={false} />
          <Tooltip
            contentStyle={{
              background: "#fff",
              border: "3px solid #0a0a0a",
              borderRadius: "8px",
              boxShadow: "4px 4px 0 0 #0a0a0a",
              color: "#0a0a0a",
              fontWeight: 700,
            }}
            labelStyle={{ color: "#0a0a0a" }}
          />
          <Area type="monotone" dataKey="klik" stroke="#0a0a0a" strokeWidth={3} fill="url(#klikFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
