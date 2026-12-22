"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function LoginForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!username.trim() || !password.trim()) {
      setError("Username dan password wajib diisi.");
      return;
    }

    setLoading(true);

    // Frontend-only demo auth. Ganti dengan auth backend nanti.
    window.setTimeout(() => {
      if (username === "admin" && password === "admin123") {
        localStorage.setItem("admin_auth", "1");
        localStorage.setItem("admin_user", username);
        router.push("/admin/dashboard");
        return;
      }

      setError("Username atau password salah.");
      setLoading(false);
    }, 500);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="username" className="mb-2 block text-sm font-medium text-zinc-200">
          Username
        </label>
        <input
          id="username"
          name="username"
          type="text"
          autoComplete="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className="min-h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none placeholder:text-zinc-500 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20"
          placeholder="Masukkan username"
        />
      </div>

      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium text-zinc-200">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="min-h-12 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-base text-white outline-none placeholder:text-zinc-500 focus:border-blue-500 focus:ring-3 focus:ring-blue-500/20"
          placeholder="Masukkan password"
        />
      </div>

      {error ? (
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-200">
          {error}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={loading}
        className="min-h-12 w-full rounded-xl bg-blue-600 px-4 py-3 text-base font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {loading ? "Masuk..." : "Masuk"}
      </button>

      <p className="text-center text-xs text-zinc-500">
        Demo frontend: <span className="text-zinc-300">admin / admin123</span>
      </p>
    </form>
  );
}
