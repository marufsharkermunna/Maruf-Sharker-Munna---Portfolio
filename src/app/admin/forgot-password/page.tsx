"use client";

import { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase-browser";
import { Loader2 } from "lucide-react";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const redirectTo = new URL("/admin/reset-password", window.location.origin).toString();
      const { error: requestError } = await createClient().auth.resetPasswordForEmail(email, { redirectTo });
      if (requestError) {
        setError(requestError.message);
        return;
      }
      setSent(true);
    } catch {
      setError("Could not reach the email service. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-8">
      <div className="w-full max-w-sm rounded-xl border border-neutral-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="mb-2 text-center text-xl font-semibold text-neutral-900">Reset admin password</h1>
        <p className="mb-6 text-center text-sm leading-6 text-neutral-500">
          Enter your admin email and we&apos;ll send a recovery email with a verification code.
        </p>

        {sent ? (
          <p role="status" className="rounded-lg bg-emerald-50 p-4 text-sm leading-6 text-emerald-800">
            If an admin account matches that email, a recovery message has been sent. Check your inbox and spam folder, then enter its code on the reset page.
          </p>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="recovery-email" className="mb-1 block text-sm font-medium text-neutral-700">Email</label>
              <input
                id="recovery-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none placeholder:text-neutral-500 focus:border-neutral-900"
              />
            </div>
            {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-md bg-neutral-900 py-2.5 text-sm font-medium text-white transition hover:bg-neutral-700 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? "Sending..." : "Send recovery email"}
            </button>
          </form>
        )}

        <Link href="/admin/login" className="mt-5 block text-center text-sm text-neutral-600 underline underline-offset-2">
          Back to login
        </Link>
      </div>
    </main>
  );
}
