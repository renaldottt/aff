"use server";

import { headers } from "next/headers";
import { detectDevice } from "@/lib/device";
import { getYouTubeId } from "@/lib/youtube";
import { prisma } from "@/lib/prisma";

export async function trackAndGetWatchUrl(youtubeIdInput: string) {
  const youtubeId = getYouTubeId(youtubeIdInput);
  if (!youtubeId) return { error: "Link tidak valid." as const };

  const watchUrl = `/watch?id=${encodeURIComponent(youtubeId)}`;

  try {
    const device = detectDevice((await headers()).get("user-agent"));

    const existing = await prisma.link.findFirst({ where: { youtubeId } });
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
