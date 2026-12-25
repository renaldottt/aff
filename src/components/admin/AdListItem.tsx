"use client";

import { useActionState, useState } from "react";
import { deleteAdAction, toggleAdAction, updateAdAction, type AdFormState } from "@/app/admin/ads/actions";
import Toast from "./Toast";

const initialState: AdFormState = {};

const POSITION_LABELS: Record<string, string> = {
  safelink_top: "Safelink — atas",
  safelink_bottom: "Safelink — bawah",
};

type Ad = {
  id: string;
  name: string | null;
  type: string;
  position: string;
  code: string;
  isActive: boolean;
  createdAtLabel: string;
};

export default function AdListItem({ ad }: { ad: Ad }) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, isPending] = useActionState(updateAdAction, initialState);

  const [prevState, setPrevState] = useState(state);
  if (state !== prevState) {
    setPrevState(state);
    if (state.success) setEditing(false);
  }

  const toast = state.error
    ? ({ type: "error", message: state.error } as const)
    : state.success
      ? ({ type: "success", message: state.success } as const)
      : null;

  if (editing) {
    return (
      <li className="px-4 py-4 sm:px-5">
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="id" value={ad.id} />

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor={`edit-name-${ad.id}`} className="neo-label">
                Nama iklan <span className="text-black/40 normal-case">(opsional)</span>
              </label>
              <input id={`edit-name-${ad.id}`} name="name" type="text" defaultValue={ad.name ?? ""} className="neo-input" />
            </div>

            <div>
              <label htmlFor={`edit-type-${ad.id}`} className="neo-label">
                Tipe
              </label>
              <select id={`edit-type-${ad.id}`} name="type" defaultValue={ad.type} className="neo-input">
                <option value="html">HTML / Script</option>
                <option value="affiliate">Link Affiliate (Shopee, dll)</option>
              </select>
            </div>

            <div>
              <label htmlFor={`edit-position-${ad.id}`} className="neo-label">
                Posisi
              </label>
              <select id={`edit-position-${ad.id}`} name="position" defaultValue={ad.position} className="neo-input">
                <option value="safelink_top">Safelink — atas</option>
                <option value="safelink_bottom">Safelink — bawah</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor={`edit-code-${ad.id}`} className="neo-label">
              Kode / Link
            </label>
            <textarea
              id={`edit-code-${ad.id}`}
              name="code"
              rows={4}
              required
              defaultValue={ad.code}
              className="neo-input font-mono text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={isPending} className="neo-btn-sm border-black bg-lime-300 font-bold">
              {isPending ? "Menyimpan..." : "Simpan Perubahan"}
            </button>
            <button type="button" onClick={() => setEditing(false)} className="neo-btn-sm bg-white font-bold">
              Batal
            </button>
          </div>
        </form>

        {toast ? <Toast key={`${toast.type}:${toast.message}`} type={toast.type} message={toast.message} /> : null}
      </li>
    );
  }

  return (
    <li className="px-4 py-4 sm:px-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-extrabold text-black">{ad.name || "Iklan tanpa nama"}</p>
            <span className="neo-badge border-black bg-cyan-200">{ad.type === "affiliate" ? "Affiliate" : "HTML"}</span>
            <span className="neo-badge border-black bg-white">{POSITION_LABELS[ad.position] || ad.position}</span>
            <span className={`neo-badge border-black ${ad.isActive ? "bg-lime-300" : "bg-zinc-200"}`}>
              {ad.isActive ? "Aktif" : "Nonaktif"}
            </span>
          </div>
          <p className="mt-2 truncate font-mono text-xs font-medium text-black/60">{ad.code}</p>
          <p className="mt-1 text-xs font-bold text-black/40">Dibuat {ad.createdAtLabel}</p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={() => setEditing(true)} className="neo-btn-sm bg-white font-bold">
            Edit
          </button>
          <form action={toggleAdAction}>
            <input type="hidden" name="id" value={ad.id} />
            <input type="hidden" name="isActive" value={ad.isActive ? "false" : "true"} />
            <button type="submit" className="neo-btn-sm bg-white font-bold">
              {ad.isActive ? "Nonaktifkan" : "Aktifkan"}
            </button>
          </form>
          <form action={deleteAdAction}>
            <input type="hidden" name="id" value={ad.id} />
            <button type="submit" className="neo-btn-sm border-black bg-red-400 font-bold">
              Hapus
            </button>
          </form>
        </div>
      </div>

      {toast ? <Toast key={`${toast.type}:${toast.message}`} type={toast.type} message={toast.message} /> : null}
    </li>
  );
}
