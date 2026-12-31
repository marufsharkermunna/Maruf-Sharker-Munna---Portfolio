
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase-browser";
import { Loader2 } from "lucide-react";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function initializeSession() {
      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");

      if (code) {
        const { error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(code);

        if (exchangeError) {
          if (active) {
            setError(
              "Reset link invalid or expired. Request a new password reset email."
            );
          }
          return;
        }

        url.searchParams.delete("code");
        window.history.replaceState({}, document.title, url.toString());
      }

      const { data, error: sessionError } = await supabase.auth.getSession();

      if (!active) return;

      if (sessionError) {
        setError("Could not verify the recovery session. Request a new recovery email.");
        return;
      }

      if (data.session) setReady(true);
    }

    initializeSession();

    return () => {
      active = false;
    };
  }, []);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    const supabase = createClient();
    try {
      if (!ready) {
        const { data: verification, error: verificationError } = await supabase.auth.verifyOtp({
          email: email.trim(),
          token: token.trim(),
          type: "recovery",
        });
        if (verificationError || !verification.session) {
          setError(verificationError?.message ?? "The verification code is invalid or expired.");
          return;
        }
      }

      const { data, error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError || !data.user) {
        setError(updateError?.message ?? "Could not update password.");
        return;
      }

      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        setError("Password updated, but sign-out failed. Return to login and sign out before continuing.");
        return;
      }
      router.replace("/admin/login");
    } catch {
      setError("Could not reach the authentication service. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex items-center justify-center bg-neutral-50 px-6">
      <div className="w-full max-w-sm bg-white border border-neutral-200 rounded-xl p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-neutral-900 mb-2 text-center">
          Set New Password
        </h1>

        <p className="text-sm text-neutral-500 mb-6 text-center">
          {ready ? "Choose a new password for your admin account." : "Enter the email and verification code from your recovery email, then choose a new password."}
        </p>

        {!ready && !error && (
          <p className="text-sm text-neutral-600 text-center">
            You can use the recovery code or open the recovery link from your email.
          </p>
        )}

        {error && (
          <p role="alert" className="text-sm text-red-600 mb-4">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
            {!ready && (
              <>
                <div>
                  <label htmlFor="reset-email" className="block text-sm font-medium text-neutral-700 mb-1">Admin Email</label>
                  <input
                    id="reset-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="email"
                    className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none placeholder:text-neutral-500 focus:border-neutral-900"
                  />
                </div>
                <div>
                  <label htmlFor="reset-code" className="block text-sm font-medium text-neutral-700 mb-1">Verification Code</label>
                  <input
                    id="reset-code"
                    type="text"
                    inputMode="numeric"
                    autoComplete="one-time-code"
                    value={token}
                    onChange={(e) => setToken(e.target.value.replace(/\s/g, ""))}
                    required
                    className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none placeholder:text-neutral-500 focus:border-neutral-900"
                  />
                </div>
              </>
            )}
            <div>
              <label htmlFor="new-password" className="block text-sm font-medium text-neutral-700 mb-1">
                New Password
              </label>
              <input
                id="new-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none placeholder:text-neutral-500 focus:border-neutral-900"
              />
            </div>

            <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-neutral-700 mb-1">
                Confirm New Password
              </label>
              <input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                autoComplete="new-password"
                className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm text-neutral-900 outline-none placeholder:text-neutral-500 focus:border-neutral-900"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-neutral-900 text-white py-2.5 rounded-md text-sm font-medium hover:bg-neutral-700 disabled:opacity-50 transition"
            >
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? "Updating..." : "Verify and update password"}
            </button>
        </form>

        {error && (
          <button
            type="button"
            onClick={() => router.replace("/admin/login")}
            className="w-full mt-3 text-sm underline text-neutral-700"
          >
            Back to Login
          </button>
        )}
      </div>
    </main>
  );
}
