"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createAdAction, type AdFormState } from "@/app/admin/ads/actions";

const initialState: AdFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="min-h-12 w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
    >
      {pending ? "Menyimpan..." : "Tambah Iklan"}
    </button>
  );
}

export default function AdForm() {
  const [state, formAction] = useActionState(createAdAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ad-name" className="mb-2 block text-sm font-medium text-zinc-200">
            Nama iklan <span className="text-zinc-500">(opsional)</span>
          </label>
          <input
            id="ad-name"
            name="name"
            type="text"
            placeholder="Contoh: Promo Shopee Desember"
            className="min-h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none placeholder:text-zinc-500 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label htmlFor="ad-type" className="mb-2 block text-sm font-medium text-zinc-200">
            Tipe
          </label>
          <select
            id="ad-type"
            name="type"
            defaultValue="html"
            className="min-h-12 w-full rounded-xl border border-white/10 bg-[#141821] px-4 py-3 text-base text-white outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20"
          >
            <option value="html">HTML / Script</option>
            <option value="affiliate">Link Affiliate (Shopee, dll)</option>
          </select>
        </div>

        <div>
          <label htmlFor="ad-position" className="mb-2 block text-sm font-medium text-zinc-200">
            Posisi
          </label>
          <select
            id="ad-position"
            name="position"
            defaultValue="safelink_top"
            className="min-h-12 w-full rounded-xl border border-white/10 bg-[#141821] px-4 py-3 text-base text-white outline-none focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20"
          >
            <option value="safelink_top">Safelink — atas</option>
            <option value="safelink_bottom">Safelink — bawah</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="ad-code" className="mb-2 block text-sm font-medium text-zinc-200">
          Kode / Link
        </label>
        <textarea
          id="ad-code"
          name="code"
          rows={4}
          required
          placeholder={
            'HTML: <a href="...">Promo</a>  atau  Affiliate: https://s.shopee.co.id/...'
          }
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 font-mono text-sm text-white outline-none placeholder:text-zinc-500 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20"
        />
        <p className="mt-1.5 text-xs text-zinc-500">
          Untuk tipe affiliate, masukkan URL lengkap. Untuk tipe HTML, masukkan potongan HTML/script iklan.
        </p>
      </div>

      {state.error ? (
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200">
          {state.success}
        </p>
      ) : null}

      <SubmitButton />
    </form>
  );
}
