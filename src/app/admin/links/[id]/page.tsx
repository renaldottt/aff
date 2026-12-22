import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import AdminShell from "@/components/admin/AdminShell";
import CopyLinkButton from "@/components/admin/CopyLinkButton";
import ClicksChart from "@/components/admin/charts/ClicksChart";
import DeviceChart from "@/components/admin/charts/DeviceChart";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { buildClicksChart, buildDeviceChart, startOfDay } from "@/lib/stats";

export const metadata: Metadata = {
  title: "Detail Video",
  description: "Detail video dan statistik klik",
};

export const instant = false;

async function getLinkDetail(id: string) {
  try {
    const todayStart = startOfDay(new Date());
    const sevenDaysAgo = new Date(todayStart);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);

    const [link, totalClicks, clicksToday, clicksLast7Days, deviceGroups] = await Promise.all([
      prisma.link.findUnique({
        where: { id },
        include: {
          clicks: {
            orderBy: { createdAt: "desc" },
            take: 20,
          },
        },
      }),
      prisma.click.count({ where: { linkId: id } }),
      prisma.click.count({ where: { linkId: id, createdAt: { gte: todayStart } } }),
      prisma.click.findMany({
        where: { linkId: id, createdAt: { gte: sevenDaysAgo } },
        select: { createdAt: true },
      }),
      prisma.click.groupBy({
        by: ["device"],
        where: { linkId: id },
        _count: { _all: true },
      }),
    ]);

    if (!link) return null;

    return {
      link,
      totalClicks,
      clicksToday,
      clicks7Days: clicksLast7Days.length,
      clicksChart: buildClicksChart(clicksLast7Days),
      deviceChart: buildDeviceChart(deviceGroups),
    };
  } catch {
    return { dbError: true as const };
  }
}

function formatDateTime(date: Date) {
  return date.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default async function AdminLinkDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const [session, requestHeaders, data] = await Promise.all([
    getSession(),
    headers(),
    getLinkDetail(id),
  ]);

  if (data && "dbError" in data) {
    return (
      <AdminShell username={session?.username || "Admin"}>
        <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
          Database belum terhubung / belum dimigrasi. Jalankan migrasi Prisma dan pastikan `DATABASE_URL` benar.
        </div>
      </AdminShell>
    );
  }

  if (!data) notFound();

  const { link, totalClicks, clicksToday, clicks7Days, clicksChart, deviceChart } = data;
  const title = link.title || `Video ${link.youtubeId.slice(0, 6)}`;
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host") || "localhost:3000";
  const proto = requestHeaders.get("x-forwarded-proto") || "http";
  const origin = `${proto}://${host}`;
  const safelinkUrl = `${origin}/safelink?id=${encodeURIComponent(link.youtubeId)}`;
  const watchUrl = `${origin}/watch?id=${encodeURIComponent(link.youtubeId)}`;

  const stats = [
    { label: "Total Klik", value: String(totalClicks) },
    { label: "Klik Hari Ini", value: String(clicksToday) },
    { label: "Klik 7 Hari", value: String(clicks7Days) },
    { label: "Dibuat", value: link.createdAt.toISOString().slice(0, 10) },
  ];

  return (
    <AdminShell username={session?.username || "Admin"}>
      <div className="space-y-6">
        <div>
          <Link
            href="/admin/dashboard"
            className="inline-flex min-h-9 items-center gap-1.5 text-sm text-zinc-400 hover:text-white"
          >
            <span aria-hidden="true">←</span> Kembali ke Dashboard
          </Link>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white">{title}</h1>
          <p className="mt-1 font-mono text-xs text-zinc-500">YouTube ID: {link.youtubeId}</p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-white/10 bg-black">
          <div className="aspect-video w-full">
            <iframe
              className="h-full w-full"
              src={`https://www.youtube.com/embed/${encodeURIComponent(link.youtubeId)}?rel=0&modestbranding=1&playsinline=1`}
              title={title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>

        <section className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5">
          <h2 className="text-base font-semibold text-white">Link Video</h2>
          <p className="mt-1 text-sm text-zinc-400">Bagikan safelink, atau buka langsung halaman tonton.</p>

          <div className="mt-4 space-y-3">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <span className="w-24 shrink-0 text-xs font-medium text-zinc-400">Safelink</span>
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <span className="min-w-0 flex-1 truncate font-mono text-xs text-zinc-200">{safelinkUrl}</span>
                <CopyLinkButton value={safelinkUrl} />
              </div>
              <Link
                href={`/safelink?id=${encodeURIComponent(link.youtubeId)}`}
                target="_blank"
                className="shrink-0 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-center text-xs font-medium text-zinc-200 hover:bg-white/10"
              >
                Buka
              </Link>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <span className="w-24 shrink-0 text-xs font-medium text-zinc-400">Watch</span>
              <div className="flex min-w-0 flex-1 items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2">
                <span className="min-w-0 flex-1 truncate font-mono text-xs text-zinc-200">{watchUrl}</span>
                <CopyLinkButton value={watchUrl} />
              </div>
              <Link
                href={`/watch?id=${encodeURIComponent(link.youtubeId)}`}
                target="_blank"
                className="shrink-0 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-center text-xs font-medium text-zinc-200 hover:bg-white/10"
              >
                Buka
              </Link>
            </div>
          </div>
        </section>

        <section className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5">
              <p className="text-sm text-zinc-400">{stat.label}</p>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-white sm:text-3xl">{stat.value}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-6 xl:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5 xl:col-span-2">
            <h2 className="text-base font-semibold text-white">Klik 7 Hari Terakhir</h2>
            <p className="mt-1 text-sm text-zinc-400">Tren klik untuk video ini.</p>
            <div className="mt-4">
              <ClicksChart data={clicksChart} />
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5">
            <h2 className="text-base font-semibold text-white">Perangkat Pengguna</h2>
            <p className="mt-1 text-sm text-zinc-400">Komposisi device untuk video ini.</p>
            <div className="mt-4">
              <DeviceChart data={deviceChart} />
            </div>
          </div>
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#141821]">
          <div className="border-b border-white/10 px-4 py-4 sm:px-5">
            <h2 className="text-base font-semibold text-white">Klik Terbaru</h2>
            <p className="mt-1 text-sm text-zinc-400">20 klik terakhir pada video ini.</p>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full text-left text-sm">
              <thead className="text-zinc-400">
                <tr className="border-b border-white/10">
                  <th className="px-4 py-3 font-medium sm:px-5">Waktu</th>
                  <th className="px-4 py-3 font-medium sm:px-5">Perangkat</th>
                </tr>
              </thead>
              <tbody>
                {link.clicks.length === 0 ? (
                  <tr>
                    <td colSpan={2} className="px-4 py-6 text-center text-zinc-500 sm:px-5">
                      Belum ada klik untuk video ini.
                    </td>
                  </tr>
                ) : (
                  link.clicks.map((click) => (
                    <tr key={click.id} className="border-b border-white/5 last:border-0">
                      <td className="px-4 py-3.5 text-zinc-300 sm:px-5">{formatDateTime(click.createdAt)}</td>
                      <td className="px-4 py-3.5 text-zinc-300 sm:px-5">
                        <span className="inline-flex rounded-full bg-white/6 px-2.5 py-1 text-xs font-medium text-zinc-200">
                          {click.device || "unknown"}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
