"use server";

import { headers } from "next/headers";
import { detectDevice } from "@/lib/device";
import { getYouTubeId } from "@/lib/youtube";
import { parseIdleRedirectConfig, pickActiveIdleUrl } from "@/lib/idleRedirect";
import { prisma } from "@/lib/prisma";

export type VideoMeta = {
  title: string;
  author: string;
};

export type PublicAd = {
  id: string;
  name: string | null;
  type: string;
  code: string;
  position: string;
  idleSeconds?: number;
};

export async function getActiveAds(): Promise<PublicAd[]> {
  try {
    const ads = await prisma.ad.findMany({
      where: { isActive: true },
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, type: true, code: true, position: true },
    });

    return ads
      .map((ad) => {
        if (ad.position !== "safelink_idle_redirect") return ad;
        const config = parseIdleRedirectConfig(ad.code);
        const activeUrl = pickActiveIdleUrl(config);
        return activeUrl ? { ...ad, code: activeUrl, idleSeconds: config.idleSeconds } : null;
      })
      .filter((ad): ad is PublicAd => ad !== null);
  } catch {
    return [];
  }
}

export async function getVideoMeta(youtubeIdInput: string): Promise<VideoMeta | null> {
  const youtubeId = getYouTubeId(youtubeIdInput);
  if (!youtubeId) return null;

  try {
    const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(
      `https://www.youtube.com/watch?v=${youtubeId}`
    )}&format=json`;
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return null;
    const data = (await res.json()) as { title?: string; author_name?: string };
    if (!data.title) return null;
    return {
      title: String(data.title),
      author: String(data.author_name || "YouTube"),
    };
  } catch {
    return null;
  }
}

export async function trackAndGetWatchUrl(youtubeIdInput: string) {
  const youtubeId = getYouTubeId(youtubeIdInput);
  if (!youtubeId) return { error: "Link tidak valid." as const };

  const watchUrl = `/watch?id=${encodeURIComponent(youtubeId)}`;

  try {
    const device = detectDevice((await headers()).get("user-agent"));

    const existing = await prisma.link.findFirst({
      where: { youtubeId },
      orderBy: { createdAt: "desc" },
    });
    const link = existing ?? (await prisma.link.create({ data: { youtubeId } }));

    await prisma.click.create({
      data: {
        linkId: link.id,
        device,
      },
    });
  } catch {
    // Jika DB belum siap, tetap izinkan user lanjut ke video.
  }

  return { ok: true as const, url: watchUrl };
}
