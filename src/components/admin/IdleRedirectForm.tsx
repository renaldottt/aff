"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { saveIdleRedirectAction, type AdFormState } from "@/app/admin/ads/actions";

const initialState: AdFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="neo-btn bg-white sm:w-auto">
      {pending ? "Menyimpan..." : "Simpan"}
    </button>
  );
}

export default function IdleRedirectForm({
  defaultUrls,
  defaultRotateMinutes,
  defaultIdleSeconds,
}: {
  defaultUrls: string;
  defaultRotateMinutes: number;
  defaultIdleSeconds: number;
}) {
  const [state, formAction] = useActionState(saveIdleRedirectAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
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

      {state.error ? (
        <p className="rounded-lg border-4 border-black bg-red-400 px-4 py-3 text-sm font-bold text-black shadow-neo-sm">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-lg border-4 border-black bg-lime-300 px-4 py-3 text-sm font-bold text-black shadow-neo-sm">
          {state.success}
        </p>
      ) : null}

      <SubmitButton />
    </form>
  );
}
