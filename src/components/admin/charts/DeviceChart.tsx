"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

type Item = { name: string; value: number };

const COLORS = ["#facc15", "#f472b6", "#22d3ee", "#a3e635"];

export default function DeviceChart({ data }: { data: Item[] }) {
  const total = data.reduce((a, b) => a + b.value, 0);
  const safeData = total > 0 ? data : [{ name: "Belum ada data", value: 1 }];
  return (
    <div className="w-full">
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={safeData}
              dataKey="value"
              nameKey="name"
              innerRadius={62}
              outerRadius={92}
              paddingAngle={3}
              stroke="#0a0a0a"
              strokeWidth={3}
            >
              {safeData.map((entry, index) => (
                <Cell key={entry.name} fill={total > 0 ? COLORS[index % COLORS.length] : "#e5e5e5"} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "#fff",
                border: "3px solid #0a0a0a",
                borderRadius: "8px",
                boxShadow: "4px 4px 0 0 #0a0a0a",
                color: "#0a0a0a",
                fontWeight: 700,
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-2 px-2">
        {data.map((item, index) => (
          <div key={item.name} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span
                className="inline-block h-3 w-3 rounded-full border-2 border-black"
                style={{ backgroundColor: COLORS[index % COLORS.length] }}
              />
              <span className="font-bold text-black">{item.name}</span>
            </div>
            <span className="font-extrabold text-black">{item.value}%</span>
          </div>
        ))}
        {total === 0 ? <p className="text-sm font-bold text-black/50">Belum ada data klik.</p> : null}
      </div>
    </div>
  );
}
