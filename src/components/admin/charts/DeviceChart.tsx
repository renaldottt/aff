"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";

type Item = { name: string; value: number };

const COLORS = ["#4f8cff", "#22c55e", "#f59e0b", "#a78bfa"];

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
              stroke="none"
            >
              {safeData.map((entry, index) => (
                <Cell key={entry.name} fill={total > 0 ? COLORS[index % COLORS.length] : "#334155"} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: "#141821",
                border: "1px solid rgba(255,255,255,0.1)",
                borderRadius: "10px",
                color: "#fff",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="space-y-2 px-2">
        {data.map((item, index) => (
          <div key={item.name} className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2">
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
              <span className="text-zinc-300">{item.name}</span>
            </div>
            <span className="font-medium text-zinc-200">{item.value}%</span>
          </div>
        ))}
        {total === 0 ? <p className="text-sm text-zinc-500">Belum ada data klik.</p> : null}
      </div>
    </div>
  );
}
