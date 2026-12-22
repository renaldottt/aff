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

const data = [
  { day: "Sen", klik: 420 },
  { day: "Sel", klik: 680 },
  { day: "Rab", klik: 540 },
  { day: "Kam", klik: 910 },
  { day: "Jum", klik: 760 },
  { day: "Sab", klik: 1280 },
  { day: "Min", klik: 1120 },
];

export default function ClicksChart() {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="klikFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#4f8cff" stopOpacity={0.35} />
              <stop offset="95%" stopColor="#4f8cff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#262b36" strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="day" tick={{ fill: "#9aa3b2", fontSize: 12 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: "#9aa3b2", fontSize: 12 }} axisLine={false} tickLine={false} />
          <Tooltip
            contentStyle={{
              background: "#141821",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "10px",
              color: "#fff",
            }}
            labelStyle={{ color: "#d4d8e1" }}
          />
          <Area type="monotone" dataKey="klik" stroke="#4f8cff" strokeWidth={2.5} fill="url(#klikFill)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
