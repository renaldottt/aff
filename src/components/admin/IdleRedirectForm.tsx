"use client";

import { useActionState, useEffect, useState } from "react";
import { saveIdleRedirectAction, toggleIdleRedirectAction, type AdFormState } from "@/app/admin/ads/actions";

const initialState: AdFormState = {};
const FORM_ID = "idle-redirect-save-form";

function IdleRedirectToast({ type, message }: { type: "error" | "success"; message: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setHidden(true), 3500);
    return () => window.clearTimeout(t);
  }, []);

  if (hidden) return null;

  return (
    <div
      className={`fixed right-4 bottom-4 z-50 max-w-sm rounded-lg border-4 border-black px-4 py-3 text-sm font-bold text-black shadow-neo-lg ${
        type === "error" ? "bg-red-400" : "bg-lime-300"
      }`}
    >
      {message}
    </div>
  );
}

export default function IdleRedirectForm({
  defaultUrls,
  defaultRotateMinutes,
  defaultIdleSeconds,
  isActive,
  exists,
}: {
  defaultUrls: string;
  defaultRotateMinutes: number;
  defaultIdleSeconds: number;
  isActive: boolean;
  exists: boolean;
}) {
  const [state, formAction, isPending] = useActionState(saveIdleRedirectAction, initialState);
  const toast = state.error
    ? ({ type: "error", message: state.error } as const)
    : state.success
      ? ({ type: "success", message: state.success } as const)
      : null;

  return (
    <>
      <form id={FORM_ID} action={formAction} className="space-y-3">
        <div>
          <label htmlFor="idle-urls" className="neo-label">
            Link Shopee Affiliate <span className="text-black/40 normal-case">(1 link per baris, bisa banyak)</span>
          </label>
          <textarea
            id="idle-urls"
            name="urls"
            rows={6}
            defaultValue={defaultUrls}
            placeholder={"https://s.shopee.co.id/link-a\nhttps://s.shopee.co.id/link-b\nhttps://s.shopee.co.id/link-c"}
            className="neo-input font-mono text-sm"
          />
          <p className="mt-1.5 text-xs font-medium text-black/50">
            Hanya domain shopee.co.id atau shp.ee yang diterima. Link lain akan ditolak.
          </p>
        </div>

        <div className="flex flex-wrap gap-4">
          <div className="max-w-[220px]">
            <label htmlFor="idle-rotate" className="neo-label">
              Rotasi tiap (menit)
            </label>
            <input
              id="idle-rotate"
              name="rotateMinutes"
              type="number"
              min={1}
              defaultValue={defaultRotateMinutes}
              className="neo-input"
            />
          </div>

          <div className="max-w-[220px]">
            <label htmlFor="idle-seconds" className="neo-label">
              Trigger setelah diam (detik)
            </label>
            <input
              id="idle-seconds"
              name="idleSeconds"
              type="number"
              min={1}
              defaultValue={defaultIdleSeconds}
              className="neo-input"
            />
          </div>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="submit" form={FORM_ID} disabled={isPending} className="neo-btn bg-white">
          {isPending ? "Menyimpan..." : "Simpan"}
        </button>

        <form action={toggleIdleRedirectAction}>
          <input type="hidden" name="isActive" value={isActive ? "false" : "true"} />
          <button type="submit" disabled={!exists} className={`neo-btn ${isActive ? "bg-red-400" : "bg-lime-300"}`}>
            {isActive ? "Matikan Idle Redirect" : "Aktifkan Idle Redirect"}
          </button>
        </form>

        {!exists ? <p className="text-xs font-bold text-black/50">Simpan link dulu sebelum bisa diaktifkan.</p> : null}
      </div>

      {toast ? <IdleRedirectToast key={`${toast.type}:${toast.message}`} type={toast.type} message={toast.message} /> : null}
    </>
  );
}
