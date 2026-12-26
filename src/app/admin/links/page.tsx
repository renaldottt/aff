import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import AdminShell from "@/components/admin/AdminShell";
import GenerateClient from "./GenerateClient";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toggleLinkActiveAction } from "./actions";

export const metadata: Metadata = {
  title: "Semua Video",
  description: "Daftar semua video/safelink",
};

export const instant = false;

const PAGE_SIZE = 20;

type SearchParams = Promise<{ q?: string; page?: string; sort?: string }>;
type SortKey = "latest" | "clicks";

function normalizeSort(value?: string): SortKey {
  return value === "clicks" ? "clicks" : "latest";
}

async function getLinks(q: string, page: number, sort: SortKey) {
  try {
    const where = q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" as const } },
            { youtubeId: { contains: q, mode: "insensitive" as const } },
          ],
        }
      : {};

    const orderBy =
      sort === "clicks"
        ? [{ clicks: { _count: "desc" as const } }, { createdAt: "desc" as const }]
        : [{ createdAt: "desc" as const }];

    const [total, links] = await Promise.all([
      prisma.link.count({ where }),
      prisma.link.findMany({
        where,
        orderBy,
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        include: { _count: { select: { clicks: true } } },
      }),
    ]);

    return {
      total,
      page,
      pageSize: PAGE_SIZE,
      totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
      links: links.map((l) => ({
        id: l.id,
        youtubeId: l.youtubeId,
        title: l.title || `Video ${l.youtubeId.slice(0, 6)}`,
        date: l.createdAt.toISOString().slice(0, 10),
        isActive: l.isActive,
        clicks: l._count.clicks,
      })),
    };
  } catch {
    return {
      total: 0,
      page: 1,
      pageSize: PAGE_SIZE,
      totalPages: 1,
      links: [],
      dbError: true as const,
    };
  }
}

function pageHref(q: string, sort: SortKey, page: number) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (sort !== "latest") params.set("sort", sort);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return `/admin/links${qs ? `?${qs}` : ""}`;
}

export default async function AdminLinksPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const session = await getSession();
  const sp = await searchParams;
  const q = (sp.q || "").trim();
  const sort = normalizeSort(sp.sort);
  const requestedPage = Number.parseInt(sp.page || "1", 10);
  const page = Number.isFinite(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const data = await getLinks(q, page, sort);
  const safePage = Math.min(data.page, data.totalPages);
  const display = safePage !== data.page ? await getLinks(q, safePage, sort) : data;

  const from = display.total === 0 ? 0 : (display.page - 1) * display.pageSize + 1;
  const to = Math.min(display.page * display.pageSize, display.total);

  return (
    <AdminShell username={session?.username || "Admin"}>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold text-black/60">Kelola</p>
            <h1 className="mt-1 text-2xl font-black tracking-tight text-black uppercase">Semua Video</h1>
            <p className="mt-1 text-sm font-medium text-black/60">
              {display.total} video/link tersimpan.
            </p>
          </div>
          <Link href="#generate" className="neo-btn-primary !min-h-0 px-4 py-2.5 text-xs self-start sm:self-auto">
            Buat Link
          </Link>
        </div>

        <GenerateClient />

        {"dbError" in display && display.dbError ? (
          <div className="rounded-lg border-4 border-black bg-orange-300 px-4 py-3 text-sm font-bold text-black shadow-neo-sm">
            Database belum terhubung / belum dimigrasi. Jalankan migrasi Prisma dan pastikan `DATABASE_URL` benar.
          </div>
        ) : null}

        <section className="neo-card">
          <div className="border-b-4 border-black px-4 py-4 sm:px-5">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <h2 className="text-base font-extrabold text-black uppercase">Daftar Video</h2>
                <p className="mt-1 text-sm font-medium text-black/60">
                  Cari, urutkan, dan aktif/nonaktifkan video.
                </p>
              </div>
              <form action="/admin/links" method="get" className="flex w-full flex-col gap-2 sm:flex-row lg:w-auto">
                <input
                  type="text"
                  name="q"
                  defaultValue={q}
                  placeholder="Cari judul / ID..."
                  className="min-h-10 w-full rounded-md border-2 border-black bg-amber-50 px-3 py-2 text-sm font-medium text-black placeholder:text-black/40 outline-none focus:bg-white sm:w-56"
                />
                <select
                  name="sort"
                  defaultValue={sort}
                  className="min-h-10 rounded-md border-2 border-black bg-white px-3 py-2 text-sm font-bold text-black outline-none"
                >
                  <option value="latest">Terbaru</option>
                  <option value="clicks">Klik terbanyak</option>
                </select>
                <div className="flex gap-2">
                  <button type="submit" className="neo-btn-sm bg-yellow-300 font-extrabold">
                    Terapkan
                  </button>
                  {q || sort !== "latest" ? (
                    <Link href="/admin/links" className="neo-btn-sm bg-white font-extrabold">
                      Reset
                    </Link>
                  ) : null}
                </div>
              </form>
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
                  <th className="px-4 py-3 font-bold uppercase sm:px-5">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {display.links.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-4 py-6 text-center font-bold text-black/50 sm:px-5">
                      {q ? "Tidak ada video yang cocok dengan pencarian." : "Belum ada video. Buat link dari halaman Generate."}
                    </td>
                  </tr>
                ) : (
                  display.links.map((item) => (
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
                          {item.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 sm:px-5">
                        <form action={toggleLinkActiveAction}>
                          <input type="hidden" name="id" value={item.id} />
                          <input type="hidden" name="isActive" value={item.isActive ? "false" : "true"} />
                          <button
                            type="submit"
                            className={`neo-btn-sm font-extrabold ${item.isActive ? "bg-white" : "bg-lime-300"}`}
                          >
                            {item.isActive ? "Nonaktifkan" : "Aktifkan"}
                          </button>
                        </form>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-3 border-t-4 border-black px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-sm font-bold text-black/60">
              {display.total === 0 ? "0 data" : `Menampilkan ${from}-${to} dari ${display.total}`}
            </p>
            <div className="flex items-center gap-2">
              {display.page > 1 ? (
                <Link href={pageHref(q, sort, display.page - 1)} className="neo-btn-sm bg-white font-extrabold">
                  Sebelumnya
                </Link>
              ) : (
                <span className="neo-btn-sm cursor-not-allowed bg-zinc-100 font-extrabold text-black/40">Sebelumnya</span>
              )}
              <span className="px-2 text-sm font-bold text-black/70">
                {display.page} / {display.totalPages}
              </span>
              {display.page < display.totalPages ? (
                <Link href={pageHref(q, sort, display.page + 1)} className="neo-btn-sm bg-white font-extrabold">
                  Berikutnya
                </Link>
              ) : (
                <span className="neo-btn-sm cursor-not-allowed bg-zinc-100 font-extrabold text-black/40">Berikutnya</span>
              )}
            </div>
          </div>
        </section>
      </div>
    </AdminShell>
  );
}
