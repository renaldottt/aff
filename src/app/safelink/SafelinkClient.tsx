"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { getYouTubeId } from "@/lib/youtube";
import {
  getActiveAds,
  getVideoMeta,
  trackAndGetWatchUrl,
  type PublicAd,
  type VideoMeta,
} from "./actions";

const COUNTDOWN_SECONDS = 5;

function AdSlot({ ads }: { ads: PublicAd[] }) {
  if (ads.length === 0) return null;
  return (
    <div className="mx-auto w-full max-w-3xl space-y-3 px-4 pt-4">
      {ads.map((ad) => (
        <div key={ad.id} className="overflow-hidden rounded-2xl border border-white/10 bg-[#141821]">
          <p className="border-b border-white/5 px-4 py-2 text-[10px] font-semibold tracking-widest text-zinc-500 uppercase">
            Iklan
          </p>
          {ad.type === "affiliate" ? (
            <a
              href={ad.code}
              target="_blank"
              rel="noopener noreferrer nofollow sponsored"
              className="block px-4 py-4 text-sm font-medium text-orange-300 hover:bg-white/5"
            >
              {ad.name || "Lihat penawaran"} →
            </a>
          ) : (
            <div
              className="px-4 py-4 text-sm text-zinc-300 [&_a]:text-blue-300 [&_a]:underline [&_img]:max-w-full"
              dangerouslySetInnerHTML={{ __html: ad.code }}
            />
          )}
        </div>
      ))}
    </div>
  );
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

function LinkIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  );
}

export default function SafelinkClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [seconds, setSeconds] = useState(COUNTDOWN_SECONDS);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [meta, setMeta] = useState<VideoMeta | null>(null);
  const [ads, setAds] = useState<PublicAd[]>([]);

  let targetId = getYouTubeId(searchParams.get("id") || searchParams.get("v"));
  if (!targetId && searchParams.get("to")) {
    const decoded = decodeBase64Url(searchParams.get("to") || "");
    targetId = getYouTubeId(decoded) || getYouTubeId((decoded.match(/[?&](?:id|v)=([^&]+)/) || [])[1] || "");
  }

  useEffect(() => {
    if (!targetId) return;
    let cancelled = false;
    getVideoMeta(targetId)
      .then((result) => {
        if (!cancelled) setMeta(result);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [targetId]);

  useEffect(() => {
    let cancelled = false;
    getActiveAds()
      .then((result) => {
        if (!cancelled) setAds(result);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!targetId) return;
    if (seconds <= 0) return;
    const t = window.setTimeout(() => setSeconds((s) => s - 1), 1000);
    return () => window.clearTimeout(t);
  }, [seconds, targetId]);

  const canContinue = Boolean(targetId) && seconds <= 0 && !pending;
  const progress = targetId
    ? Math.min(100, Math.round(((COUNTDOWN_SECONDS - Math.max(seconds, 0)) / COUNTDOWN_SECONDS) * 100))
    : 0;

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

  if (!targetId) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black px-4">
        <div className="text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-400">
            <LinkIcon />
          </div>
          <p className="mt-4 text-lg font-semibold text-white">Link tidak valid</p>
          <p className="mt-1 text-sm text-zinc-500">Parameter video tidak ditemukan.</p>
        </div>
      </main>
    );
  }

  const title = meta?.title || "おすすめの動画";
  const author = meta?.author || "YouTube";
  const thumbnail = `https://i.ytimg.com/vi/${encodeURIComponent(targetId)}/hqdefault.jpg`;

  return (
    <main className="min-h-screen bg-black">
      <div className="sticky top-0 z-20 border-b border-white/10 bg-[#0b0d12]/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-blue-500/30 bg-blue-600/15 text-lg font-bold text-blue-300">
            {Math.max(seconds, 0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">
              {seconds > 0 ? "Menyiapkan video..." : "Video siap ditonton"}
            </p>
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-blue-500 transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
            {error ? <p className="mt-1 truncate text-xs text-red-300">{error}</p> : null}
          </div>
          <button
            type="button"
            disabled={!canContinue}
            onClick={handleContinue}
            className="min-h-11 shrink-0 rounded-xl bg-blue-600 px-4 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {pending ? "Memproses..." : "Lanjutkan"}
          </button>
        </div>
      </div>

      <AdSlot ads={ads.filter((ad) => ad.position === "safelink_top")} />

      <article className="mx-auto w-full max-w-3xl px-4 pb-16 pt-6 sm:pt-8">
        <p className="text-xs font-semibold tracking-widest text-blue-400 uppercase">動画</p>
        <h1 className="mt-2 text-2xl leading-tight font-semibold tracking-tight text-white sm:text-3xl">
          {title}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-400">
          <span>{author}</span>
          <span aria-hidden="true">•</span>
          <span>カウントダウンが終わると視聴できます</span>
        </div>

        <div className="relative mt-6 aspect-video overflow-hidden rounded-2xl border border-white/10 bg-[#141821]">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={thumbnail} alt={title} className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <p className="mt-2 text-xs text-zinc-500">YouTube のサムネイル画像です。</p>

        <div className="mt-6 space-y-4 text-[15px] leading-7 text-zinc-300">
          <p>
            このページでは、チャンネル <span className="text-white">{author}</span> の動画{" "}
            <span className="text-white">&ldquo;{title}&rdquo;</span>{" "}
            をそのまま視聴できます。上部のカウントダウンが終わると{" "}
            <span className="text-white">Lanjutkan</span>{" "}
            ボタンが有効になり、動画プレーヤーのページへ移動します。
          </p>
          <p>
            動画は YouTube の公式プレーヤーで再生されるため、元の配信元から直接視聴できます。このページはあくまで案内役で、動画の情報を表示し、少し待ってからプレーヤーへ転送します。
          </p>

          <h2 className="pt-2 text-lg font-semibold text-white">カウントダウンがある理由</h2>
          <p>
            短いカウントダウンは、動画を開く前にページを完全に読み込むためのものです。また、各訪問は匿名で記録されるため（デバイスの種類など）、リンクの所有者はこの動画がどれくらい視聴されたかを把握できます。
          </p>

          <h2 className="pt-2 text-lg font-semibold text-white">視聴のヒント</h2>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>「Lanjutkan」を押す前に、インターネット接続が安定していることを確認してください。</li>
            <li>上部のカウントダウンがゼロになるまでお待ちください。</li>
            <li>ボタンが有効にならない場合は、ページを再読み込みしてもう一度お試しください。</li>
            <li>最高の視聴体験には、プレーヤーの全画面モードを使ってください。</li>
          </ul>

          <p className="pt-2">
            それではお楽しみください。移動後に動画が表示されない場合は、このリンクをもう一度開いて「Lanjutkan」を押してください。
          </p>
        </div>
      </article>

      <AdSlot ads={ads.filter((ad) => ad.position === "safelink_bottom")} />
    </main>
  );
}
