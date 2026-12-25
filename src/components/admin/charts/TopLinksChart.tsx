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
    <text x={x} y={y} dy={4} textAnchor="end" fill="#0a0a0a" fontSize={12} fontWeight={700}>
      {label}
    </text>
  );

  if (!id) return text;

  return (
    <Link href={`/admin/links/${id}`} className="hover:fill-pink-500">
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
          <CartesianGrid stroke="#0a0a0a" strokeOpacity={0.15} strokeDasharray="4 4" horizontal={false} />
          <XAxis
            type="number"
            tick={{ fill: "#0a0a0a", fontSize: 12, fontWeight: 700 }}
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
              background: "#fff",
              border: "3px solid #0a0a0a",
              borderRadius: "8px",
              boxShadow: "4px 4px 0 0 #0a0a0a",
              color: "#0a0a0a",
              fontWeight: 700,
            }}
            labelFormatter={(_label, payload) => payload?.[0]?.payload?.label || _label}
            cursor={{ fill: "rgba(10,10,10,0.06)" }}
          />
          <Bar
            dataKey="klik"
            fill="#f472b6"
            stroke="#0a0a0a"
            strokeWidth={2}
            radius={0}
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
