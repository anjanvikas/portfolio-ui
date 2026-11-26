"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { PillButton } from "@/components/site/parts/pill-button";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (res.status === 429) {
        setError("Too many attempts. Try again in a few minutes.");
        return;
      }
      if (!res.ok) {
        setError("Invalid password");
        return;
      }
      router.replace("/admin");
      router.refresh();
    } catch {
      setError("Network error. Try again.");
    } finally {
      setPending(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-paper p-6">
      <div className="w-full max-w-sm rounded-xl border border-cover-edge bg-cover p-6 text-cover-ink shadow-lift sm:p-8">
        <form
          onSubmit={onSubmit}
          className="space-y-6 rounded-md bg-sheet p-6 text-ink"
        >
          <h1 className="font-display text-2xl font-bold">Workbench</h1>
          <div>
            <label htmlFor="passphrase" className="block text-sm font-semibold">
              Passphrase
            </label>
            <input
              id="passphrase"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              aria-invalid={error ? true : undefined}
              aria-describedby={error ? "passphrase-error" : undefined}
              className="mt-1 w-full rounded-md border border-line-strong bg-transparent px-3 py-2 text-ink transition-colors focus-visible:bg-glow-yellow/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            />
          </div>
          {error ? (
            <p id="passphrase-error" role="alert" className="text-sm text-pen-red">
              {error}
            </p>
          ) : null}
          <PillButton
            type="submit"
            still
            disabled={pending || password.length === 0}
            className="w-full"
          >
            {pending ? "Signing in…" : "Sign in"}
          </PillButton>
        </form>
      </div>
    </main>
  );
}
