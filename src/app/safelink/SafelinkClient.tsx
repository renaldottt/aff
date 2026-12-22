"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { trackAndGetWatchUrl } from "./actions";

function getYouTubeId(input: string | null) {
  if (!input) return "";
  const raw = input.trim();
  const urlMatch = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  if (urlMatch) return urlMatch[1];
  if (/^[A-Za-z0-9_-]{6,}$/.test(raw)) return raw;
  return "";
}

function decodeBase64Url(value: string) {
  try {
    const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
    const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
    return decodeURIComponent(escape(atob(padded)));
  } catch {
    try {
      return atob(value);
    } catch {
      return "";
    }
  }
}

export default function SafelinkClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [seconds, setSeconds] = useState(5);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  let targetId = getYouTubeId(searchParams.get("id") || searchParams.get("v"));
  if (!targetId && searchParams.get("to")) {
    const decoded = decodeBase64Url(searchParams.get("to") || "");
    targetId = getYouTubeId(decoded) || getYouTubeId((decoded.match(/[?&](?:id|v)=([^&]+)/) || [])[1] || "");
  }

  useEffect(() => {
    if (!targetId) return;
    if (seconds <= 0) return;
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [seconds, targetId]);

  const canContinue = Boolean(targetId) && seconds <= 0 && !pending;

  function handleContinue() {
    if (!targetId) return;
    setError("");
    startTransition(async () => {
      const res = await trackAndGetWatchUrl(targetId);
      if ("error" in res) {
        setError(res.error ?? "Terjadi kesalahan.");
        return;
      }
      router.push(res.url);
    });
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-black px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#141821] p-7 text-center shadow-2xl shadow-black/20">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-400">
          <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
            <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
          </svg>
        </div>
        <p className="text-sm text-zinc-400">Tunggu sebentar</p>
        <div className="mt-3 text-5xl font-bold tracking-tight text-white">{targetId ? Math.max(seconds, 0) : "!"}</div>
        <button
          type="button"
          disabled={!canContinue}
          onClick={handleContinue}
          className="mt-6 min-h-12 w-full rounded-xl bg-blue-600 px-4 py-3 text-base font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {!targetId ? "Link tidak valid" : pending ? "Memproses..." : "Lanjutkan"}
        </button>
        {!targetId ? <p className="mt-3 text-xs text-zinc-500">Parameter video tidak ditemukan.</p> : null}
        {error ? <p className="mt-3 text-xs text-red-300">{error}</p> : null}
      </div>
    </main>
  );
}
