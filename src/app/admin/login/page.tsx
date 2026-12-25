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
    <div className="flex min-h-screen items-center justify-center bg-[#fff6df] px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 -rotate-3 items-center justify-center rounded-lg border-4 border-black bg-yellow-300 text-2xl font-black text-black shadow-neo">
            A
          </div>
          <p className="neo-badge border-black bg-black text-white">Admin Panel</p>
          <h1 className="mt-3 text-3xl font-black tracking-tight text-black uppercase">Masuk ke dashboard</h1>
          <p className="mt-3 text-sm leading-6 font-medium text-black/70">
            Kelola video, safelink, dan pengaturan dari satu tempat.
          </p>
        </div>

        <div className="neo-card p-6 sm:p-7">
          <LoginForm />
        </div>

        <p className="mt-6 text-center text-xs font-bold text-black/50 uppercase">© 2026 Admin Panel</p>
      </div>
    </div>
  );
}
