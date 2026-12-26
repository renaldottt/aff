"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { createSafelinkAction } from "./actions";

export default function GenerateClient() {
  const router = useRouter();
  const [source, setSource] = useState("");
  const [result, setResult] = useState("");
  const [detailHref, setDetailHref] = useState("");
  const [note, setNote] = useState("");
  const [pending, startTransition] = useTransition();

  function generate() {
    const value = source.trim();
    if (!value) {
      setResult("");
      setDetailHref("");
      setNote("Masukkan URL atau ID YouTube.");
      return;
    }

    startTransition(async () => {
      const res = await createSafelinkAction(value);
      if ("error" in res) {
        setResult("");
        setDetailHref("");
        setNote(res.error ?? "Terjadi kesalahan.");
        return;
      }
      const origin = window.location.origin;
      setResult(`${origin}/safelink?id=${encodeURIComponent(res.youtubeId)}`);
      setDetailHref(res.linkId ? `/admin/links/${res.linkId}` : "");
      setNote("Link berhasil dibuat.");
      router.refresh();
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
    <section
      id="generate"
      className="scroll-mt-4 rounded-lg border-4 border-black bg-white p-3 shadow-neo sm:p-4"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor="source" className="text-xs font-extrabold text-black uppercase sm:shrink-0">
          Generate Link
        </label>
        <input
          id="source"
          type="text"
          value={source}
          onChange={(e) => { setSource(e.target.value); setNote(""); }}
          onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); generate(); } }}
          placeholder="URL atau ID YouTube..."
          className="min-h-10 min-w-0 flex-1 rounded-md border-2 border-black bg-amber-50 px-3 py-2 text-sm font-medium text-black placeholder:text-black/40 outline-none focus:bg-white"
        />
        <button
          type="button"
          onClick={generate}
          disabled={pending}
          className="neo-btn-sm !min-h-10 shrink-0 bg-yellow-300 px-4"
        >
          {pending ? "Menyimpan..." : "Generate"}
        </button>
      </div>

      {result ? (
        <div className="mt-2.5 flex flex-wrap items-center gap-2 rounded-md border-2 border-black bg-amber-50 px-3 py-2">
          <span className="min-w-0 flex-1 truncate font-mono text-xs font-medium text-black">{result}</span>
          <button type="button" onClick={copy} className="neo-btn-sm bg-white">
            Salin
          </button>
          {detailHref ? (
            <Link href={detailHref} className="neo-btn-sm bg-cyan-200">
              Detail
            </Link>
          ) : null}
        </div>
      ) : null}

      {note ? <p className="mt-1.5 text-xs font-bold text-black/60">{note}</p> : null}
    </section>
  );
}
