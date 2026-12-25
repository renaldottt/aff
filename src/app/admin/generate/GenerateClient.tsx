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
    <div className="mx-auto w-full max-w-xl">
      <div className="neo-card p-6 sm:p-7">
        <div className="mb-5 flex h-14 w-14 rotate-3 items-center justify-center rounded-lg border-4 border-black bg-pink-300 shadow-neo-sm">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M12 5v14" />
            <path d="M5 12h14" />
          </svg>
        </div>
        <p className="text-lg font-extrabold text-black uppercase">Generate Safelink</p>
        <p className="mt-1 text-sm font-medium text-black/60">Masukkan ID atau URL YouTube</p>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="source" className="neo-label">Sumber video</label>
            <input
              id="source"
              type="text"
              value={source}
              onChange={(e) => { setSource(e.target.value); setNote(""); }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); generate(); } }}
              placeholder="https://youtube.com/watch?v=..."
              className="neo-input"
            />
          </div>

          <div>
            <label htmlFor="result" className="neo-label">Hasil link</label>
            <textarea
              id="result"
              readOnly
              value={result}
              rows={3}
              placeholder="Link akan muncul di sini"
              className="neo-input font-mono text-sm"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button type="button" onClick={generate} disabled={pending} className="neo-btn-primary">
              {pending ? "Menyimpan..." : "Generate"}
            </button>
            <button type="button" onClick={copy} className="neo-btn bg-white">
              Salin
            </button>
          </div>

          <p className="min-h-5 text-sm font-bold text-black/60">{note}</p>
        </div>
      </div>
    </div>
  );
}
