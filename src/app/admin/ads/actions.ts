"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type AdFormState = {
  error?: string;
  success?: string;
};

const AD_TYPES = ["html", "affiliate"] as const;
const AD_POSITIONS = ["safelink_top", "safelink_bottom"] as const;

export async function createAdAction(_prevState: AdFormState, formData: FormData): Promise<AdFormState> {
  const name = String(formData.get("name") || "").trim();
  const type = String(formData.get("type") || "html");
  const position = String(formData.get("position") || "safelink_top");
  const code = String(formData.get("code") || "").trim();

  if (!code) return { error: "Kode atau link iklan wajib diisi." };
  if (!AD_TYPES.includes(type as (typeof AD_TYPES)[number])) return { error: "Tipe iklan tidak valid." };
  if (!AD_POSITIONS.includes(position as (typeof AD_POSITIONS)[number])) {
    return { error: "Posisi iklan tidak valid." };
  }

  try {
    await prisma.ad.create({
      data: { name: name || null, type, position, code },
    });
  } catch {
    return { error: "Gagal menyimpan iklan. Pastikan database terhubung." };
  }

  revalidatePath("/admin/ads");
  return { success: "Iklan berhasil ditambahkan." };
}

export async function toggleAdAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  const isActive = formData.get("isActive") === "true";
  if (!id) return;

  try {
    await prisma.ad.update({ where: { id }, data: { isActive } });
  } catch {
    // abaikan jika DB belum siap
  }

  revalidatePath("/admin/ads");
}

export async function deleteAdAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  if (!id) return;

  try {
    await prisma.ad.delete({ where: { id } });
  } catch {
    // abaikan jika DB belum siap
  }

  revalidatePath("/admin/ads");
}
