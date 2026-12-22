import type { Metadata } from "next";
import Link from "next/link";
import AdminShell from "@/components/admin/AdminShell";
import ClicksChart from "@/components/admin/charts/ClicksChart";
import DeviceChart from "@/components/admin/charts/DeviceChart";
import TopLinksChart from "@/components/admin/charts/TopLinksChart";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  description: "Dashboard admin",
};

const stats = [
  { label: "Total Video", value: "24", note: "+3 minggu ini" },
  { label: "Total Safelink", value: "128", note: "+12 minggu ini" },
  { label: "Klik Hari Ini", value: "1.284", note: "Perkiraan" },
  { label: "Aktif", value: "98%", note: "Link berjalan" },
];

const recentLinks = [
  { id: "9bZkp7q19f0", title: "Video Musik", date: "2026-12-22", status: "Aktif" },
  { id: "dQw4w9WgXcQ", title: "Contoh Video 1", date: "2026-12-21", status: "Aktif" },
  { id: "jNQXAC9IVRw", title: "Contoh Video 2", date: "2026-12-20", status: "Aktif" },
  { id: "3JZ_D3ELwOQ", title: "Contoh Video 4", date: "2026-12-19", status: "Draft" },
];

export default function AdminDashboardPage() {
  return (
    <AdminShell>
      <div className="space-y-6">
        <div className="lg:hidden">
          <p className="text-sm text-zinc-400">Selamat datang kembali</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">Dashboard</h1>
        </div>

        <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5"
            >
              <p className="text-sm text-zinc-400">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
                {stat.value}
              </p>
              <p className="mt-2 text-xs text-zinc-500">{stat.note}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5 xl:col-span-2">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-white">Klik 7 Hari Terakhir</h2>
                <p className="mt-1 text-sm text-zinc-400">Tren klik safelink/video (data contoh).</p>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                +18%
              </span>
            </div>
            <ClicksChart />
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5">
            <div className="mb-2">
              <h2 className="text-base font-semibold text-white">Perangkat Pengguna</h2>
              <p className="mt-1 text-sm text-zinc-400">Komposisi device (data contoh).</p>
            </div>
            <DeviceChart />
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5 xl:col-span-1">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-white">Top Link/Video</h2>
              <p className="mt-1 text-sm text-zinc-400">Berdasarkan jumlah klik.</p>
            </div>
            <TopLinksChart />
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141821] xl:col-span-2">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-4 sm:px-5">
              <div>
                <h2 className="text-base font-semibold text-white">Link Terbaru</h2>
                <p className="mt-1 text-sm text-zinc-400">Daftar safelink/video terbaru (data contoh).</p>
              </div>
              <Link
                href="/generate"
                className="hidden rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 sm:inline-flex"
              >
                Buat Link
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="text-zinc-400">
                  <tr className="border-b border-white/10">
                    <th className="px-4 py-3 font-medium sm:px-5">Judul</th>
                    <th className="px-4 py-3 font-medium sm:px-5">ID</th>
                    <th className="px-4 py-3 font-medium sm:px-5">Tanggal</th>
                    <th className="px-4 py-3 font-medium sm:px-5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLinks.map((item) => (
                    <tr key={item.id} className="border-b border-white/5 last:border-0">
                      <td className="px-4 py-3.5 text-zinc-200 sm:px-5">{item.title}</td>
                      <td className="px-4 py-3.5 font-mono text-xs text-zinc-400 sm:px-5">{item.id}</td>
                      <td className="px-4 py-3.5 text-zinc-400 sm:px-5">{item.date}</td>
                      <td className="px-4 py-3.5 sm:px-5">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            item.status === "Aktif"
                              ? "bg-emerald-500/10 text-emerald-300"
                              : "bg-zinc-500/10 text-zinc-300"
                          }`}
                        >
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#141821] p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-white">Aksi Cepat</h2>
              <p className="mt-1 text-sm text-zinc-400">Shortcut untuk tugas umum.</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Link
                href="/generate"
                className="rounded-xl bg-blue-600 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-blue-500"
              >
                Generate Safelink
              </Link>
              <Link
                href="/safelink?id=9bZkp7q19f0"
                className="rounded-xl border border-white/10 bg-white/4 px-4 py-3 text-center text-sm font-medium text-zinc-200 hover:bg-white/7"
              >
                Contoh Safelink
              </Link>
              <Link
                href="/watch?id=9bZkp7q19f0"
                className="rounded-xl border border-white/10 bg-white/4 px-4 py-3 text-center text-sm font-medium text-zinc-200 hover:bg-white/7"
              >
                Contoh Video
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
