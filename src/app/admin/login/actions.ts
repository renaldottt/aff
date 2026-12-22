"use server";

import { redirect } from "next/navigation";
import { createSession, getAdminCredentials } from "@/lib/auth";

export type LoginState = {
  error?: string;
};

export async function loginAction(_prevState: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") || "").trim();
  const password = String(formData.get("password") || "");

  if (!username || !password) {
    return { error: "Username dan password wajib diisi." };
  }

  const creds = getAdminCredentials();
  if (username !== creds.username || password !== creds.password) {
    return { error: "Username atau password salah." };
  }

  await createSession(username);
  redirect("/admin/dashboard");
}
