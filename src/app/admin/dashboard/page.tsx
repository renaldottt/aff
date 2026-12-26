import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import AdminShell from "@/components/admin/AdminShell";
import ClicksChart from "@/components/admin/charts/ClicksChart";
import DeviceChart from "@/components/admin/charts/DeviceChart";
import TopLinksChart from "@/components/admin/charts/TopLinksChart";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildClicksChart, buildDeviceChart, dayLabel, startOfDay } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Dashboard Admin",
  description: "Dashboard admin",
};

export const instant = false;

async function getDashboardData() {
  try {
    const todayStart = startOfDay(new Date());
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

    const clicksChart = buildClicksChart(clicksLast7Days);
    const topLinksChart = topLinks.map((l) => ({
      id: l.id,
      name: l.youtubeId.slice(0, 8),
      label: l.title || `Video ${l.youtubeId.slice(0, 6)}`,
      klik: l._count.clicks,
    }));
    const deviceChart = buildDeviceChart(deviceGroups);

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
        id: l.id,
        youtubeId: l.youtubeId,
        title: l.title || `Video ${l.youtubeId.slice(0, 6)}`,
        date: l.createdAt.toISOString().slice(0, 10),
        isActive: l.isActive,
        status: l.isActive ? "Aktif" : "Nonaktif",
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

const STAT_COLORS = ["bg-yellow-200", "bg-cyan-200", "bg-pink-200", "bg-lime-200"];

export default async function AdminDashboardPage() {
  await connection();
  const session = await getSession();
  const data = await getDashboardData();

  const stats = [
    { label: "Total Video", value: String(data.stats.totalLinks), note: "Link tersimpan", href: "/admin/links" },
    { label: "Total Klik", value: String(data.stats.totalClicks), note: "Semua waktu" },
    { label: "Klik Hari Ini", value: String(data.stats.clicksToday), note: "Hari ini" },
    { label: "Aktif", value: data.stats.activeRate, note: "Link berjalan" },
  ];

  return (
    <AdminShell username={session?.username || "Admin"}>
      <div className="space-y-6">
        <div className="lg:hidden">
          <p className="text-sm font-bold text-black/60">Selamat datang kembali</p>
          <h1 className="mt-1 text-2xl font-black tracking-tight text-black uppercase">Dashboard</h1>
        </div>

        {"dbError" in data && data.dbError ? (
          <div className="rounded-lg border-4 border-black bg-orange-300 px-4 py-3 text-sm font-bold text-black shadow-neo-sm">
            Database belum terhubung / belum dimigrasi. Jalankan migrasi Prisma dan pastikan `DATABASE_URL` benar.
          </div>
        ) : null}

        <section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {stats.map((stat, i) => {
            const className = `rounded-lg border-4 border-black p-4 shadow-neo sm:p-5 ${STAT_COLORS[i % STAT_COLORS.length]}`;
            const content = (
              <>
                <p className="text-sm font-bold text-black/70">{stat.label}</p>
                <p className="mt-2 text-2xl font-black tracking-tight text-black sm:text-3xl">
                  {stat.value}
                </p>
                <p className="mt-2 text-xs font-bold text-black/60">
                  {stat.note}
                  {"href" in stat && stat.href ? <span className="ml-1 underline decoration-2 underline-offset-2">Lihat semua →</span> : null}
                </p>
              </>
            );

            return "href" in stat && stat.href ? (
              <Link key={stat.label} href={stat.href} className={`${className} block transition hover:-translate-y-0.5 hover:shadow-neo-lg`}>
                {content}
              </Link>
            ) : (
              <div key={stat.label} className={className}>
                {content}
              </div>
            );
          })}
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <div className="neo-card p-4 sm:p-5 xl:col-span-2">
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-extrabold text-black uppercase">Klik 7 Hari Terakhir</h2>
                <p className="mt-1 text-sm font-medium text-black/60">Tren klik safelink/video.</p>
              </div>
            </div>
            <ClicksChart data={data.clicksChart} />
          </div>

          <div className="neo-card p-4 sm:p-5">
            <div className="mb-2">
              <h2 className="text-base font-extrabold text-black uppercase">Perangkat Pengguna</h2>
              <p className="mt-1 text-sm font-medium text-black/60">Komposisi device.</p>
            </div>
            <DeviceChart data={data.deviceChart} />
          </div>
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <div className="neo-card p-4 sm:p-5 xl:col-span-1">
            <div className="mb-4">
              <h2 className="text-base font-extrabold text-black uppercase">Top Link/Video</h2>
              <p className="mt-1 text-sm font-medium text-black/60">Berdasarkan jumlah klik.</p>
            </div>
            <TopLinksChart data={data.topLinksChart} />
          </div>

          <div className="neo-card xl:col-span-2">
            <div className="flex items-center justify-between gap-4 border-b-4 border-black px-4 py-4 sm:px-5">
              <div>
                <h2 className="text-base font-extrabold text-black uppercase">Link Terbaru</h2>
                <p className="mt-1 text-sm font-medium text-black/60">Daftar safelink/video terbaru.</p>
              </div>
              <div className="flex items-center gap-2">
                <Link href="/admin/links" className="neo-btn !min-h-0 bg-white px-3 py-2.5 text-xs sm:px-4">
                  Lihat semua video
                </Link>
                <Link href="/admin/links#generate" className="neo-btn-primary hidden !min-h-0 px-4 py-2.5 text-xs sm:inline-flex">
                  Buat Link
                </Link>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead>
                  <tr className="border-b-4 border-black bg-black text-white">
                    <th className="px-4 py-3 font-bold uppercase sm:px-5">Judul</th>
                    <th className="px-4 py-3 font-bold uppercase sm:px-5">ID</th>
                    <th className="px-4 py-3 font-bold uppercase sm:px-5">Klik</th>
                    <th className="px-4 py-3 font-bold uppercase sm:px-5">Tanggal</th>
                    <th className="px-4 py-3 font-bold uppercase sm:px-5">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentLinks.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-4 py-6 text-center font-bold text-black/50 sm:px-5">
                        Belum ada link. Buat link dari halaman Generate.
                      </td>
                    </tr>
                  ) : (
                    data.recentLinks.map((item) => (
                      <tr key={item.id} className="border-b-2 border-black/15 last:border-0 hover:bg-amber-50">
                        <td className="px-4 py-3.5 sm:px-5">
                          <Link
                            href={`/admin/links/${item.id}`}
                            className="font-bold text-black underline decoration-2 underline-offset-2 hover:bg-yellow-300"
                          >
                            {item.title}
                          </Link>
                        </td>
                        <td className="px-4 py-3.5 font-mono text-xs font-medium text-black/60 sm:px-5">{item.youtubeId}</td>
                        <td className="px-4 py-3.5 font-bold text-black sm:px-5">{item.clicks}</td>
                        <td className="px-4 py-3.5 font-medium text-black/60 sm:px-5">{item.date}</td>
                        <td className="px-4 py-3.5 sm:px-5">
                          <span className={`neo-badge border-black ${item.isActive ? "bg-lime-300" : "bg-red-200"}`}>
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

        <section className="neo-card p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-extrabold text-black uppercase">Aksi Cepat</h2>
              <p className="mt-1 text-sm font-medium text-black/60">Shortcut untuk tugas umum.</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Link href="/admin/links#generate" className="neo-btn-primary !min-h-0 px-4 py-3 text-xs">
                Generate Safelink
              </Link>
              <Link href="/safelink?id=9bZkp7q19f0" className="neo-btn !min-h-0 bg-white px-4 py-3 text-xs">
                Contoh Safelink
              </Link>
              <Link href="/watch?id=9bZkp7q19f0" className="neo-btn !min-h-0 bg-white px-4 py-3 text-xs">
                Contoh Video
              </Link>
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
