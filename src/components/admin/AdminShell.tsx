"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/app/admin/actions";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/links", label: "Video" },
  { href: "/admin/ads", label: "Iklan" },
  { href: "/admin/generate", label: "Generate Link" },
];

export default function AdminShell({
  children,
  username = "Admin",
}: {
  children: React.ReactNode;
  username?: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#fff6df] text-black">
      <div className="border-b-4 border-black bg-white lg:hidden">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md border-4 border-black bg-yellow-300 text-sm font-black">A</div>
            <span className="font-extrabold uppercase">Admin Panel</span>
          </div>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="neo-btn-sm bg-white font-extrabold"
          >
            Menu
          </button>
        </div>
        {open ? (
          <div className="border-t-4 border-black px-4 py-3">
            <nav className="flex flex-col gap-2">
              {navItems.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`rounded-md border-2 px-3 py-2.5 text-sm font-bold ${
                      active ? "border-black bg-yellow-300 shadow-neo-sm" : "border-transparent text-black/70 hover:border-black hover:bg-amber-50"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <form action={logoutAction}>
                <button
                  type="submit"
                  className="mt-1 w-full rounded-md border-2 border-transparent px-3 py-2.5 text-left text-sm font-bold text-black/70 hover:border-black hover:bg-amber-50"
                >
                  Keluar
                </button>
              </form>
            </nav>
          </div>
        ) : null}
      </div>

      <div className="mx-auto flex max-w-7xl">
        <aside className="hidden w-64 shrink-0 border-r-4 border-black bg-white lg:flex lg:min-h-screen lg:flex-col">
          <div className="flex h-18 items-center gap-3 border-b-4 border-black px-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-md border-4 border-black bg-yellow-300 font-black">A</div>
            <div>
              <p className="font-extrabold text-black uppercase">Admin Panel</p>
              <p className="text-xs font-bold text-black/50">Video Safelink</p>
            </div>
          </div>
          <nav className="flex-1 px-4 py-5">
            <p className="mb-2 px-3 text-xs font-bold tracking-wider text-black/50 uppercase">Menu</p>
            <div className="space-y-2">
              {navItems.map((item) => {
                const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block rounded-md border-2 px-3 py-2.5 text-sm font-bold transition ${
                      active
                        ? "border-black bg-yellow-300 shadow-neo-sm"
                        : "border-transparent text-black/70 hover:border-black hover:bg-amber-50"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          </nav>
          <div className="border-t-4 border-black p-4">
            <div className="mb-3 rounded-md border-2 border-black bg-cyan-200 px-3 py-3">
              <p className="text-sm font-extrabold text-black">{username}</p>
              <p className="text-xs font-bold text-black/60">Administrator</p>
            </div>
            <form action={logoutAction}>
              <button type="submit" className="neo-btn-sm w-full bg-white font-extrabold">
                Keluar
              </button>
            </form>
          </div>
        </aside>

        <div className="min-w-0 flex-1">
          <header className="hidden border-b-4 border-black bg-white px-8 py-5 lg:block">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-bold text-black/60">Selamat datang kembali</p>
                <h1 className="text-2xl font-black tracking-tight text-black uppercase">Dashboard</h1>
              </div>
              <div className="neo-badge border-black bg-cyan-200">{username}</div>
            </div>
          </header>
          <main className="px-4 py-5 sm:px-6 lg:px-8 lg:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
