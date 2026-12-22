"use client";

import { useSearchParams } from "next/navigation";

function getYouTubeId(input: string | null) {
  if (!input) return "";
  const raw = input.trim();
  const urlMatch = raw.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/);
  if (urlMatch) return urlMatch[1];
  if (/^[A-Za-z0-9_-]{6,}$/.test(raw)) return raw;
  return "";
}

export default function WatchClient() {
  const searchParams = useSearchParams();
  const id = getYouTubeId(searchParams.get("id") || searchParams.get("v"));

  if (!id) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black">
        <div className="flex flex-col items-center justify-center">
          <div style={{ animation: "bob 2.4s ease-in-out infinite" }}>
            <svg viewBox="0 0 120 120" width="140" height="140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
              <circle cx="60" cy="60" r="52" fill="#FFD66B" />
              <circle cx="43" cy="50" r="5" fill="#2F2A25">
                <animate attributeName="ry" values="5;5;0.5;5;5" keyTimes="0;0.46;0.48;0.5;1" dur="4s" repeatCount="indefinite" />
              </circle>
              <circle cx="77" cy="50" r="5" fill="#2F2A25">
                <animate attributeName="ry" values="5;5;0.5;5;5" keyTimes="0;0.46;0.48;0.5;1" dur="4s" repeatCount="indefinite" />
              </circle>
              <path d="M42 72 Q60 90 78 72" fill="none" stroke="#2F2A25" strokeWidth="5" strokeLinecap="round" />
              <circle cx="34" cy="64" r="5" fill="#F2A7A0" opacity="0.7" />
              <circle cx="86" cy="64" r="5" fill="#F2A7A0" opacity="0.7" />
            </svg>
          </div>
          <div className="mt-2 h-3.5 w-20 rounded-full bg-white/15" />
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-black">
      <div className="w-full aspect-video bg-black">
        <iframe
          className="h-full w-full"
          src={`https://www.youtube.com/embed/${encodeURIComponent(id)}?rel=0&modestbranding=1&playsinline=1`}
          title=""
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    </main>
  );
}
