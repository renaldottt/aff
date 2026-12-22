import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141821] p-6 text-center shadow-2xl shadow-black/20">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-xl font-bold text-white">
          V
        </div>
        <h1 className="text-2xl font-semibold tracking-tight text-white">Video App</h1>
        <p className="mt-2 text-sm leading-6 text-zinc-400">
          Safelink, pemutar video, dan panel admin.
        </p>
        <div className="mt-6 space-y-3">
          <Link
            href="/generate"
            className="block rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-500"
          >
            Generate Link
          </Link>
          <Link
            href="/admin/login"
            className="block rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-zinc-200 hover:bg-white/10"
          >
            Login Admin
          </Link>
        </div>
      </div>
    </main>
  );
}
