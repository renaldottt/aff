import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import AdminShell from "@/components/admin/AdminShell";
import ClicksChart from "@/components/admin/charts/ClicksChart";
import DeviceChart from "@/components/admin/charts/DeviceChart";
import TopLinksChart from "@/components/admin/charts/TopLinksChart";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  description: "Dashboard admin",
};

export const instant = false;

function dayLabel(date: Date) {
  return date.toLocaleDateString("id-ID", { weekday: "short" });
}

function startOfDay(date: Date) {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function getDashboardData() {
  try {
    const now = new Date();
    const todayStart = startOfDay(now);
    const sevenDaysAgo = new Date(todayStart);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const [totalLinks, totalClicks, clicksToday, recentLinks, topLinks, clicksLast7Days, deviceGroups] =
      await Promise.all([
        prisma.link.count(),
        prisma.click.count(),
        prisma.click.count({ where: { createdAt: { gte: todayStart } } }),
        prisma.link.findMany({
          orderBy: { createdAt: "desc" },
          take: 8,
          include: { _count: { select: { clicks: true } } },
        }),
        prisma.link.findMany({
          take: 5,
          include: { _count: { select: { clicks: true } } },
          orderBy: { clicks: { _count: "desc" } },
        }),
        prisma.click.findMany({
          where: { createdAt: { gte: sevenDaysAgo } },
          select: { createdAt: true },
        }),
        prisma.click.groupBy({
          by: ["device"],
          _count: { _all: true },
        }),
      ]);

    const clicksByDay = new Map<string, number>();
    for (let i = 0; i < 7; i++) {
      const d = new Date(sevenDaysAgo);
      d.setDate(sevenDaysAgo.getDate() + i);
      clicksByDay.set(d.toDateString(), 0);
    }
    for (const c of clicksLast7Days) {
      const key = startOfDay(c.createdAt).toDateString();
      clicksByDay.set(key, (clicksByDay.get(key) || 0) + 1);
    }

    const clicksChart = Array.from(clicksByDay.entries()).map(([key, klik]) => ({
      day: dayLabel(new Date(key)),
      klik,
    }));

    const topLinksChart = topLinks.map((l) => ({
      name: l.youtubeId.slice(0, 8),
      klik: l._count.clicks,
    }));

    const deviceTotal = deviceGroups.reduce((a, g) => a + g._count._all, 0);
    const deviceChart = ["mobile", "desktop", "tablet", "unknown"]
      .map((name) => {
        const found = deviceGroups.find((g) => (g.device || "unknown") === name);
        const count = found?._count._all || 0;
        return { name: name.charAt(0).toUpperCase() + name.slice(1), value: deviceTotal ? Math.round((count / deviceTotal) * 100) : 0 };
      })
      .filter((d) => d.value > 0);

    return {
      stats: {
        totalLinks,
        totalClicks,
        clicksToday,
        activeRate: totalLinks > 0 ? "100%" : "0%",
      },
      clicksChart,
      topLinksChart,
      deviceChart,
      recentLinks: recentLinks.map((l) => ({
        id: l.youtubeId,
        title: l.title || `Video ${l.youtubeId.slice(0, 6)}`,
        date: l.createdAt.toISOString().slice(0, 10),
        status: "Aktif",
        clicks: l._count.clicks,
      })),
    };
  } catch {
    // DB belum siap / belum ada koneksi
    return {
      stats: { totalLinks: 0, totalClicks: 0, clicksToday: 0, activeRate: "0%" },
      clicksChart: Array.from({ length: 7 }).map((_, i) => {
        const d = new Date();
        d.setDate(d.getDate() - (6 - i));
        return { day: dayLabel(d), klik: 0 };
      }),
      topLinksChart: [],
      deviceChart: [],
      recentLinks: [],
      dbError: true,
    };
  }
}

export default async function AdminDashboardPage() {
  await connection();
  const session = await getSession();
  const data = await getDashboardData();

  const stats = [
    { label: "Total Video", value: String(data.stats.totalLinks), note: "Link tersimpan" },
    { label: "Total Klik", value: String(data.stats.totalClicks), note: "Semua waktu" },
    { label: "Klik Hari Ini", value: String(data.stats.clicksToday), note: "Hari ini" },
    { label: "Aktif", value: data.stats.activeRate, note: "Link berjalan" },
  ];

  return (
    <AdminShell username={session?.username || "Admin"}>
      <div className="space-y-6">
        <div className="lg:hidden">
          <p className="text-sm text-zinc-400">Selamat datang kembali</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-white">Dashboard</h1>
        </div>

        {"dbError" in data && data.dbError ? (
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
            Database belum terhubung / belum dimigrasi. Jalankan migrasi Prisma dan pastikan `DATABASE_URL` benar.
          </div>
        ) : null}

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
                <p className="mt-1 text-sm text-zinc-400">Tren klik safelink/video.</p>
              </div>
            </div>
            <ClicksChart data={data.clicksChart} />
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5">
            <div className="mb-2">
              <h2 className="text-base font-semibold text-white">Perangkat Pengguna</h2>
              <p className="mt-1 text-sm text-zinc-400">Komposisi device.</p>
            </div>
            <DeviceChart data={data.deviceChart} />
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5 xl:col-span-1">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-white">Top Link/Video</h2>
              <p className="mt-1 text-sm text-zinc-400">Berdasarkan jumlah klik.</p>
            </div>
            <TopLinksChart data={data.topLinksChart} />
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141821] xl:col-span-2">
            <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-4 sm:px-5">
              <div>
                <h2 className="text-base font-semibold text-white">Link Terbaru</h2>
                <p className="mt-1 text-sm text-zinc-400">Daftar safelink/video terbaru.</p>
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
                    <th className="px-4 py-3 font-medium sm:px-5">Klik</th>
                    <th className="px-4 py-3 font-medium sm:px-5">Tanggal</th>
                    <th className="px-4 py-3 font-medium sm:px-5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentLinks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center text-zinc-500 sm:px-5">
                        Belum ada link. Buat link dari halaman Generate.
                      </td>
                    </tr>
                  ) : (
                    data.recentLinks.map((item) => (
                      <tr key={item.id} className="border-b border-white/5 last:border-0">
                        <td className="px-4 py-3.5 text-zinc-200 sm:px-5">{item.title}</td>
                        <td className="px-4 py-3.5 font-mono text-xs text-zinc-400 sm:px-5">{item.id}</td>
                        <td className="px-4 py-3.5 text-zinc-300 sm:px-5">{item.clicks}</td>
                        <td className="px-4 py-3.5 text-zinc-400 sm:px-5">{item.date}</td>
                        <td className="px-4 py-3.5 sm:px-5">
                          <span className="inline-flex rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300">
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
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
