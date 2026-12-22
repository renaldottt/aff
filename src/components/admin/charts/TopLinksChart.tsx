"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Item = { id?: string; name: string; label?: string; klik: number };

type TickProps = {
  x?: number;
  y?: number;
  payload?: { value?: string; id?: string; label?: string };
};

function LinkTick({ x = 0, y = 0, payload }: TickProps) {
  const label = payload?.value ?? "";
  const title = payload?.label || label;
  const id = payload?.id;
  const text = (
    <text x={x} y={y} dy={4} textAnchor="end" fill="#d4d8e1" fontSize={12}>
      {label}
    </text>
  );

  if (!id) return text;

  return (
    <Link href={`/admin/links/${id}`} className="hover:fill-blue-400">
      <title>{title}</title>
      {text}
    </Link>
  );
}

export default function TopLinksChart({ data }: { data: Item[] }) {
  const router = useRouter();
  const safeData = data.length ? data : [{ name: "Belum ada", klik: 0 }];

  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={safeData} layout="vertical" margin={{ top: 5, right: 16, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#262b36" strokeDasharray="3 3" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: "#9aa3b2", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
          />
          <YAxis
            type="category"
            dataKey="name"
            tick={<LinkTick />}
            axisLine={false}
            tickLine={false}
            width={76}
          />
          <Tooltip
            contentStyle={{
              background: "#141821",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: "10px",
              color: "#fff",
            }}
            labelFormatter={(_label, payload) => payload?.[0]?.payload?.label || _label}
            cursor={{ fill: "rgba(255,255,255,0.04)" }}
          />
          <Bar
            dataKey="klik"
            fill="#4f8cff"
            radius={[0, 8, 8, 0]}
            barSize={22}
            className={data.length ? "cursor-pointer" : undefined}
            onClick={(entry: { id?: string }) => {
              if (entry?.id) router.push(`/admin/links/${entry.id}`);
            }}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
