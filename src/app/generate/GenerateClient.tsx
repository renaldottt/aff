"use client";

import { useState, useTransition } from "react";
import { createSafelinkAction } from "./actions";

export default function GenerateClient() {
  const [source, setSource] = useState("");
  const [result, setResult] = useState("");
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();

  function generate() {
    const value = source.trim();
    if (!value) {
      setResult("");
      setNote("Masukkan URL atau ID YouTube.");
      return;
    }

    startTransition(async () => {
      const res = await createSafelinkAction(value);
      if ("error" in res) {
        setResult("");
        setNote(res.error ?? "Terjadi kesalahan.");
        return;
      }
      const origin = window.location.origin;
      setResult(`${origin}/safelink?id=${encodeURIComponent(res.youtubeId)}`);
      setNote("Link berhasil dibuat.");
    });
  }

  async function copy() {
    if (!result) {
      setNote("Belum ada link untuk disalin.");
      return;
    }
    try {
      await navigator.clipboard.writeText(result);
      setNote("Link disalin.");
    } catch {
      setNote("Gagal menyalin. Salin manual.");
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-4 py-10">
      <div className="w-full max-w-xl rounded-2xl border border-white/10 bg-[#141821] p-6 shadow-2xl shadow-black/20 sm:p-7">
        <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-400">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
        </div>
        <p className="text-lg font-semibold text-white">Generate Safelink</p>
        <p className="mt-1 text-sm text-zinc-400">Masukkan ID atau URL YouTube</p>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="source" className="mb-2 block text-sm font-medium text-zinc-200">Sumber video</label>
            <input
              id="source"
              type="text"
              value={source}
              onChange={(e) => { setSource(e.target.value); setNote(""); }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); generate(); } }}
              placeholder="https://youtube.com/watch?v=..."
              className="min-h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none placeholder:text-zinc-500 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20"
            />
          </div>

          <div>
            <label htmlFor="result" className="mb-2 block text-sm font-medium text-zinc-200">Hasil link</label>
            <textarea
              id="result"
              readOnly
              value={result}
              rows={3}
              placeholder="Link akan muncul di sini"
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none placeholder:text-zinc-500 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button type="button" onClick={generate} disabled={pending} className="min-h-12 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-60">
              {pending ? "Menyimpan..." : "Generate"}
            </button>
            <button type="button" onClick={copy} className="min-h-12 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-zinc-200 hover:bg-white/10">
              Salin
            </button>
          </div>

          <p className="min-h-5 text-sm text-zinc-400">{note}</p>
        </div>
      </div>
    </main>
  );
}
