"use client";

import { useState } from "react";

export default function CopyLinkButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className={`neo-btn-sm shrink-0 font-bold ${copied ? "border-black bg-lime-300" : "bg-white"}`}
    >
      {copied ? "Tersalin" : "Salin"}
    </button>
  );
}
