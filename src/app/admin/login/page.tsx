import type { Metadata } from "next";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { getSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Login Admin",
  description: "Halaman login admin",
};

export const instant = false;

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session) redirect("/admin/dashboard");

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#0b0d12] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white shadow-lg shadow-blue-600/20">
            A
          </div>
          <p className="text-sm font-medium tracking-wide text-blue-400">ADMIN PANEL</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-white">Masuk ke dashboard</h1>
          <p className="mt-3 text-sm leading-6 text-zinc-400">
            Kelola video, safelink, dan pengaturan dari satu tempat.
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#141821] p-6 shadow-2xl shadow-black/20 sm:p-7">
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs text-zinc-500">© 2026 Admin Panel</p>
      </div>
    </div>
  );
}
