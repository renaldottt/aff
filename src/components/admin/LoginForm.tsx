"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { loginAction, type LoginState } from "@/app/admin/login/actions";

const initialState: LoginState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="neo-btn-primary w-full">
      {pending ? "Masuk..." : "Masuk"}
    </button>
  );
}

export default function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="username" className="neo-label">
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          required
          className="neo-input"
          placeholder="Masukkan username"
        />
      </div>

      <div>
        <label htmlFor="password" className="neo-label">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="neo-input"
          placeholder="Masukkan password"
        />
      </div>

      {state.error ? (
        <p className="rounded-lg border-4 border-black bg-red-400 px-4 py-3 text-sm font-bold text-black shadow-neo-sm">
          {state.error}
        </p>
      ) : null}

      <SubmitButton />
    </form>
  );
}
