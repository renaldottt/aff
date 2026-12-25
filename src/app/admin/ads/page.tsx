import type { Metadata } from "next";
import { connection } from "next/server";
import AdForm from "@/components/admin/AdForm";
import AdListItem from "@/components/admin/AdListItem";
import AdminShell from "@/components/admin/AdminShell";
import IdleRedirectForm from "@/components/admin/IdleRedirectForm";
import { getSession } from "@/lib/auth";
import { activeIdleUrlIndex, msUntilNextRotation, parseIdleRedirectConfig } from "@/lib/idleRedirect";
import { prisma } from "@/lib/prisma";

const IDLE_REDIRECT_POSITION = "safelink_idle_redirect";

export const metadata: Metadata = {
  title: "Kelola Iklan",
  description: "Kelola iklan yang tampil di halaman safelink",
};

export const instant = false;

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
  const idleRedirectAd = data.ads.find((ad) => ad.position === IDLE_REDIRECT_POSITION);
  const visibleAds = data.ads.filter((ad) => ad.position !== IDLE_REDIRECT_POSITION);
  const idleConfig = parseIdleRedirectConfig(idleRedirectAd?.code);
  const idleActiveIndex = activeIdleUrlIndex(idleConfig);
  const idleMinutesLeft = idleConfig.urls.length > 0 ? Math.ceil(msUntilNextRotation(idleConfig) / 60000) : 0;

  return (
    <AdminShell username={session?.username || "Admin"}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-black uppercase">Kelola Iklan</h1>
          <p className="mt-1 text-sm font-medium text-black/60">
            Tambahkan iklan HTML atau link affiliate (Shopee, dll). Iklan aktif akan tampil di halaman safelink.
          </p>
        </div>

        {"dbError" in data && data.dbError ? (
          <div className="rounded-lg border-4 border-black bg-orange-300 px-4 py-3 text-sm font-bold text-black shadow-neo-sm">
            Database belum terhubung / belum dimigrasi. Jalankan migrasi Prisma dan pastikan `DATABASE_URL` benar.
          </div>
        ) : null}

        <section className="rounded-lg border-4 border-black bg-purple-200 p-4 shadow-neo-lg sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base font-extrabold text-black uppercase">Idle Redirect (Popunder)</h2>
            <span className="neo-badge border-black bg-white">Tersembunyi</span>
            <span className={`neo-badge border-black ${idleRedirectAd?.isActive ? "bg-lime-300" : "bg-zinc-200"}`}>
              {idleRedirectAd?.isActive ? "Aktif" : "Nonaktif"}
            </span>
          </div>
          <p className="mt-2 text-sm font-medium text-black/70">
            Saat pengunjung diam di halaman Safelink selama durasi yang diatur di bawah, klik berikutnya otomatis
            membuka tab baru ke link yang sedang aktif — maksimal 5x per sesi browser. Tidak tampil sebagai banner,
            jadi dipisah dari daftar iklan biasa. Bisa isi banyak link, otomatis gilir sesuai interval rotasi
            (dihitung dari waktu server, tidak butuh cron).
          </p>

          {idleConfig.urls.length > 0 ? (
            <p className="mt-3 inline-block rounded-md border-2 border-black bg-white px-3 py-1.5 text-xs font-bold text-black">
              Link aktif sekarang: #{idleActiveIndex + 1} dari {idleConfig.urls.length} — ganti lagi dalam ~{idleMinutesLeft} menit
            </p>
          ) : null}

          <div className="mt-4">
            <IdleRedirectForm
              defaultUrls={idleConfig.urls.join("\n")}
              defaultRotateMinutes={idleConfig.rotateMinutes}
              defaultIdleSeconds={idleConfig.idleSeconds}
              isActive={Boolean(idleRedirectAd?.isActive)}
              exists={Boolean(idleRedirectAd)}
            />
          </div>
        </section>

        <section className="neo-card p-4 sm:p-5">
          <h2 className="text-base font-extrabold text-black uppercase">Tambah Iklan</h2>
          <p className="mt-1 mb-4 text-sm font-medium text-black/60">
            Iklan baru langsung aktif. Anda bisa menonaktifkannya kapan saja di daftar bawah.
          </p>
          <AdForm />
        </section>

        <section className="neo-card">
          <div className="border-b-4 border-black px-4 py-4 sm:px-5">
            <h2 className="text-base font-extrabold text-black uppercase">Daftar Iklan</h2>
            <p className="mt-1 text-sm font-medium text-black/60">{visibleAds.length} iklan tersimpan.</p>
          </div>

          {visibleAds.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm font-bold text-black/50 sm:px-5">
              Belum ada iklan. Tambahkan dari form di atas.
            </p>
          ) : (
            <ul className="divide-y-2 divide-black/15">
              {visibleAds.map((ad) => (
                <AdListItem
                  key={ad.id}
                  ad={{
                    id: ad.id,
                    name: ad.name,
                    type: ad.type,
                    position: ad.position,
                    code: ad.code,
                    isActive: ad.isActive,
                    createdAtLabel: ad.createdAt.toISOString().slice(0, 10),
                  }}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminShell>
  );
}
