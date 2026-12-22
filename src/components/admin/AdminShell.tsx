"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/generate", label: "Generate Link" },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState("Admin");

  useEffect(() => {
    const authed = localStorage.getItem("admin_auth");
    const name = localStorage.getItem("admin_user");
    if (!authed) {
      router.replace("/admin/login");
      return;
    }
    setUser(name || "Admin");
    setReady(true);
  }, [router]);

  function logout() {
    localStorage.removeItem("admin_auth");
    localStorage.removeItem("admin_user");
    router.push("/admin/login");
  }

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0b0d12] text-sm text-zinc-400">
        Memuat...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0d12] text-white">
      <div className="border-b border-white/10 bg-[#0f131b]/95 backdrop-blur lg:hidden">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-sm font-bold">A</div>
            <span className="font-semibold">Admin Panel</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex min-h-10 items-center rounded-lg border border-white/10 px-3 text-sm text-zinc-200"
          >
            Menu
          </button>
        </div>
        {open ? (
          <div className="border-t border-white/10 px-4 py-3">
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`rounded-lg px-3 py-2.5 text-sm ${
                      active ? "bg-blue-600/15 text-blue-300" : "text-zinc-300 hover:bg-white/5"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={logout}
                className="mt-1 rounded-lg px-3 py-2.5 text-left text-sm text-zinc-300 hover:bg-white/5"
              >
                Keluar
              </button>
            </nav>
          </div>
        ) : null}
      </div>

      <div className="mx-auto flex max-w-7xl">
        <aside className="hidden w-64 shrink-0 border-r border-white/10 bg-[#0f131b] lg:flex lg:min-h-screen lg:flex-col">
          <div className="flex h-18 items-center gap-3 border-b border-white/10 px-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 font-bold">A</div>
            <div>
              <p className="font-semibold text-white">Admin Panel</p>
              <p className="text-xs text-zinc-500">Video Safelink</p>
            </div>
          </div>
          <nav className="flex-1 px-4 py-5">
            <p className="mb-2 px-3 text-xs font-semibold tracking-wider text-zinc-500 uppercase">Menu</p>
            <div className="space-y-1">
              {navItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                      active
                        ? "bg-blue-600/15 text-blue-300"
                        : "text-zinc-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
          <div className="border-t border-white/10 p-4">
            <div className="mb-3 rounded-xl bg-white/4 px-3 py-3">
              <p className="text-sm font-medium text-white">{user}</p>
              <p className="text-xs text-zinc-500">Administrator</p>
            </div>
            <button
              type="button"
              onClick={logout}
              className="w-full rounded-xl border border-white/10 px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/5"
            >
              Keluar
            </button>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="hidden border-b border-white/10 bg-[#0f131b]/70 px-8 py-5 lg:block">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm text-zinc-400">Selamat datang kembali</p>
                <h1 className="text-2xl font-semibold tracking-tight text-white">Dashboard</h1>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/4 px-4 py-2 text-sm text-zinc-300">
                {user}
              </div>
            </div>
          </header>
          <main className="px-4 py-5 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
