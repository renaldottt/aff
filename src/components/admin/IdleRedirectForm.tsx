"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { saveIdleRedirectAction, type AdFormState } from "@/app/admin/ads/actions";

const initialState: AdFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="neo-btn bg-white sm:w-auto">
      {pending ? "Menyimpan..." : "Simpan Link"}
    </button>
  );
}

export default function IdleRedirectForm({ defaultUrl }: { defaultUrl: string }) {
  const [state, formAction] = useActionState(saveIdleRedirectAction, initialState);

  return (
    <form action={formAction} className="space-y-3">
      <div>
        <label htmlFor="idle-code" className="neo-label">
          Link Shopee Affiliate
        </label>
        <input
          id="idle-code"
          name="code"
          type="text"
          defaultValue={defaultUrl}
          placeholder="https://s.shopee.co.id/..."
          className="neo-input font-mono text-sm"
        />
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
