"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";

export type AdFormState = {
  error?: string;
  success?: string;
};

const AD_TYPES = ["html", "affiliate"] as const;
const AD_POSITIONS = ["safelink_top", "safelink_bottom"] as const;
const IDLE_REDIRECT_POSITION = "safelink_idle_redirect";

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

export async function saveIdleRedirectAction(_prevState: AdFormState, formData: FormData): Promise<AdFormState> {
  const code = String(formData.get("code") || "").trim();
  if (!code) return { error: "Link Shopee wajib diisi." };

  try {
    const existing = await prisma.ad.findFirst({ where: { position: IDLE_REDIRECT_POSITION } });
    if (existing) {
      await prisma.ad.update({ where: { id: existing.id }, data: { code } });
    } else {
      await prisma.ad.create({
        data: {
          name: "Idle Redirect Popunder",
          type: "affiliate",
          position: IDLE_REDIRECT_POSITION,
          code,
          isActive: false,
        },
      });
    }
  } catch {
    return { error: "Gagal menyimpan link. Pastikan database terhubung." };
  }

  revalidatePath("/admin/ads");
  return { success: "Link idle redirect disimpan." };
}

export async function toggleIdleRedirectAction(formData: FormData) {
  const isActive = formData.get("isActive") === "true";

  try {
    const existing = await prisma.ad.findFirst({ where: { position: IDLE_REDIRECT_POSITION } });
    if (existing) {
      await prisma.ad.update({ where: { id: existing.id }, data: { isActive } });
    }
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
