"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { createAdAction, type AdFormState } from "@/app/admin/ads/actions";

const initialState: AdFormState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="neo-btn-primary w-full sm:w-auto">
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
          <label htmlFor="ad-name" className="neo-label">
            Nama iklan <span className="text-black/40 normal-case">(opsional)</span>
          </label>
          <input
            id="ad-name"
            name="name"
            type="text"
            placeholder="Contoh: Promo Shopee Desember"
            className="neo-input"
          />
        </div>

        <div>
          <label htmlFor="ad-type" className="neo-label">
            Tipe
          </label>
          <select id="ad-type" name="type" defaultValue="html" className="neo-input">
            <option value="html">HTML / Script</option>
            <option value="affiliate">Link Affiliate (Shopee, dll)</option>
          </select>
        </div>

        <div>
          <label htmlFor="ad-position" className="neo-label">
            Posisi
          </label>
          <select id="ad-position" name="position" defaultValue="safelink_top" className="neo-input">
            <option value="safelink_top">Safelink — atas</option>
            <option value="safelink_bottom">Safelink — bawah</option>
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="ad-code" className="neo-label">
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
          className="neo-input font-mono text-sm"
        />
        <p className="mt-1.5 text-xs font-medium text-black/50">
          Untuk tipe affiliate, masukkan URL lengkap. Untuk tipe HTML, masukkan potongan HTML/script iklan.
        </p>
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
