"use server";

import { revalidatePath } from "next/cache";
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

export async function toggleLinkActiveAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  const isActive = formData.get("isActive") === "true";
  if (!id) return;

  try {
    const link = await prisma.link.findUnique({
      where: { id },
      select: { youtubeId: true },
    });
    if (!link) return;

    // Update semua record dengan youtubeId yang sama agar tidak ada duplikat yang saling bertabrakan.
    await prisma.link.updateMany({ where: { youtubeId: link.youtubeId }, data: { isActive } });
  } catch {
    // abaikan jika DB belum siap
  }

  revalidatePath("/admin/links");
  revalidatePath("/admin/dashboard");
  revalidatePath(`/admin/links/${id}`);
}
