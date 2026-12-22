"use server";

import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

function getYouTubeId(input: string | null | undefined) {
  if (!input) return "";
  const raw = input.trim();
  const urlMatch = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  if (urlMatch) return urlMatch[1];
  if (/^[A-Za-z0-9_-]{6,}$/.test(raw)) return raw;
  return "";
}

function detectDevice(ua: string) {
  const s = ua.toLowerCase();
  if (!s) return "unknown";
  if (/tablet|ipad/.test(s)) return "tablet";
  if (/mobile|android|iphone|ipod/.test(s)) return "mobile";
  return "desktop";
}

export async function trackAndGetWatchUrl(youtubeIdInput: string) {
  const youtubeId = getYouTubeId(youtubeIdInput);
  if (!youtubeId) return { error: "Link tidak valid." as const };

  const watchUrl = `/watch?id=${encodeURIComponent(youtubeId)}`;

  try {
    const ua = (await headers()).get("user-agent") || "";
    const device = detectDevice(ua);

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
