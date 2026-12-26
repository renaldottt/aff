import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { getYouTubeId } from "@/lib/youtube";

export const metadata: Metadata = {
  title: "Tonton Video",
  description: "Tonton video",
};

export const instant = false;

type SearchParams = Promise<{ id?: string; v?: string }>;

async function isLinkInactive(youtubeId: string) {
  try {
    const link = await prisma.link.findFirst({
      where: { youtubeId },
      select: { isActive: true },
    });
    return link ? !link.isActive : false;
  } catch {
    // Jika DB error, jangan blokir video.
    return false;
  }
}

function InvalidState() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff6df]">
      <div className="flex flex-col items-center justify-center">
        <div
          className="rounded-lg border-4 border-black bg-white p-4 shadow-neo-lg"
          style={{ animation: "bob 2.4s ease-in-out infinite" }}
        >
          <svg viewBox="0 0 120 120" width="140" height="140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <circle cx="60" cy="60" r="52" fill="#FFD66B" stroke="#0a0a0a" strokeWidth="4" />
            <circle cx="43" cy="50" r="5" fill="#2F2A25">
              <animate attributeName="ry" values="5;5;0.5;5;5" keyTimes="0;0.46;0.48;0.5;1" dur="4s" repeatCount="indefinite" />
            </circle>
            <circle cx="77" cy="50" r="5" fill="#2F2A25">
              <animate attributeName="ry" values="5;5;0.5;5;5" keyTimes="0;0.46;0.48;0.5;1" dur="4s" repeatCount="indefinite" />
            </circle>
            <path d="M42 72 Q60 90 78 72" fill="none" stroke="#2F2A25" strokeWidth="5" strokeLinecap="round" />
            <circle cx="34" cy="64" r="5" fill="#F2A7A0" opacity="0.7" />
            <circle cx="86" cy="64" r="5" fill="#F2A7A0" opacity="0.7" />
          </svg>
        </div>
        <div className="mt-3 h-4 w-24 rounded-full border-2 border-black bg-black/10" />
      </div>
    </main>
  );
}

function GoneState() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#fff6df] px-4">
      <div className="w-full max-w-md rounded-lg border-4 border-black bg-white p-8 text-center shadow-neo-lg">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border-4 border-black bg-red-200 text-3xl font-black text-black">
          !
        </div>
        <p className="mt-5 text-xl font-black uppercase tracking-tight text-black">Video sudah hilang</p>
        <p className="mt-2 text-sm font-medium text-black/60">
          Video ini sudah tidak tersedia atau telah dinonaktifkan oleh admin.
        </p>
      </div>
    </main>
  );
}

export default async function WatchPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  await connection();
  const sp = await searchParams;
  const id = getYouTubeId(sp.id || sp.v);

  if (!id) {
    return <InvalidState />;
  }

  if (await isLinkInactive(id)) {
    return <GoneState />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-black">
      <div className="w-full aspect-video bg-black">
        <iframe
          className="h-full w-full"
          src={`https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1&playsinline=1`}
          title=""
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    </main>
  );
}
