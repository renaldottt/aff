"use server";

import { prisma } from "@/lib/prisma";

function getYouTubeId(input: string) {
  if (!input) return "";
  const raw = input.trim();
  const urlMatch = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  if (urlMatch) return urlMatch[1];
  if (/^[A-Za-z0-9_-]{6,}$/.test(raw)) return raw;
  return "";
}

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
