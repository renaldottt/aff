"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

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
