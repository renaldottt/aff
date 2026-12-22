"use server";

import { getYouTubeId } from "@/lib/youtube";
import { prisma } from "@/lib/prisma";

export async function createSafelinkAction(input: string) {
  const youtubeId = getYouTubeId(input);
  if (!youtubeId) {
    return { error: "ID YouTube tidak valid." as const };
  }

  try {
    const existing = await prisma.link.findFirst({ where: { youtubeId } });
    const link = existing ?? (await prisma.link.create({ data: { youtubeId } }));
    return { ok: true as const, youtubeId: link.youtubeId, linkId: link.id };
  } catch {
    // Jika DB belum siap, tetap kembalikan link yang bisa dipakai.
    return { ok: true as const, youtubeId, linkId: "" };
  }
}
