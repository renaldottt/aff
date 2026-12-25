"use client";

import { useEffect, useState } from "react";

export type ToastData = { type: "error" | "success"; message: string };

export default function Toast({ type, message }: ToastData) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setHidden(true), 3500);
    return () => window.clearTimeout(t);
  }, []);

  if (hidden) return null;

  return (
    <div
      className={`fixed top-4 right-4 z-50 max-w-sm rounded-lg border-4 border-black px-4 py-3 text-sm font-bold text-black shadow-neo-lg ${
        type === "error" ? "bg-red-400" : "bg-lime-300"
      }`}
    >
      {message}
    </div>
  );
}
