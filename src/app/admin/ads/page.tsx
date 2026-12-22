import type { Metadata } from "next";
import { connection } from "next/server";
import AdForm from "@/components/admin/AdForm";
import AdminShell from "@/components/admin/AdminShell";
import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteAdAction, toggleAdAction } from "./actions";

export const metadata: Metadata = {
  title: "Kelola Iklan",
  description: "Kelola iklan yang tampil di halaman safelink",
};

export const instant = false;

const POSITION_LABELS: Record<string, string> = {
  safelink_top: "Safelink — atas",
  safelink_bottom: "Safelink — bawah",
};

async function getAds() {
  try {
    const ads = await prisma.ad.findMany({ orderBy: { createdAt: "desc" } });
    return { ads };
  } catch {
    return { ads: [], dbError: true as const };
  }
}

export default async function AdminAdsPage() {
  await connection();
  const session = await getSession();
  const data = await getAds();

  return (
    <AdminShell username={session?.username || "Admin"}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-white">Kelola Iklan</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Tambahkan iklan HTML atau link affiliate (Shopee, dll). Iklan aktif akan tampil di halaman safelink.
          </p>
        </div>

        {"dbError" in data && data.dbError ? (
          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-sm text-amber-100">
            Database belum terhubung / belum dimigrasi. Jalankan migrasi Prisma dan pastikan `DATABASE_URL` benar.
          </div>
        ) : null}

        <section className="rounded-2xl border border-white/10 bg-[#141821] p-4 sm:p-5">
          <h2 className="text-base font-semibold text-white">Tambah Iklan</h2>
          <p className="mt-1 mb-4 text-sm text-zinc-400">
            Iklan baru langsung aktif. Anda bisa menonaktifkannya kapan saja di daftar bawah.
          </p>
          <AdForm />
        </section>

        <section className="rounded-2xl border border-white/10 bg-[#141821]">
          <div className="border-b border-white/10 px-4 py-4 sm:px-5">
            <h2 className="text-base font-semibold text-white">Daftar Iklan</h2>
            <p className="mt-1 text-sm text-zinc-400">{data.ads.length} iklan tersimpan.</p>
          </div>

          {data.ads.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-zinc-500 sm:px-5">
              Belum ada iklan. Tambahkan dari form di atas.
            </p>
          ) : (
            <ul className="divide-y divide-white/5">
              {data.ads.map((ad) => (
                <li key={ad.id} className="px-4 py-4 sm:px-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="font-medium text-white">{ad.name || "Iklan tanpa nama"}</p>
                        <span className="inline-flex rounded-full bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-300">
                          {ad.type === "affiliate" ? "Affiliate" : "HTML"}
                        </span>
                        <span className="inline-flex rounded-full bg-white/6 px-2.5 py-1 text-xs font-medium text-zinc-300">
                          {POSITION_LABELS[ad.position] || ad.position}
                        </span>
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                            ad.isActive
                              ? "bg-emerald-500/10 text-emerald-300"
                              : "bg-zinc-500/10 text-zinc-400"
                          }`}
                        >
                          {ad.isActive ? "Aktif" : "Nonaktif"}
                        </span>
                      </div>
                      <p className="mt-2 truncate font-mono text-xs text-zinc-400">{ad.code}</p>
                      <p className="mt-1 text-xs text-zinc-500">
                        Dibuat {ad.createdAt.toISOString().slice(0, 10)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <form action={toggleAdAction}>
                        <input type="hidden" name="id" value={ad.id} />
                        <input type="hidden" name="isActive" value={ad.isActive ? "false" : "true"} />
                        <button
                          type="submit"
                          className="min-h-9 rounded-lg border border-white/10 bg-white/5 px-3 text-xs font-medium text-zinc-200 hover:bg-white/10"
                        >
                          {ad.isActive ? "Nonaktifkan" : "Aktifkan"}
                        </button>
                      </form>
                      <form action={deleteAdAction}>
                        <input type="hidden" name="id" value={ad.id} />
                        <button
                          type="submit"
                          className="min-h-9 rounded-lg border border-red-500/20 bg-red-500/10 px-3 text-xs font-medium text-red-300 hover:bg-red-500/20"
                        >
                          Hapus
                        </button>
                      </form>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
