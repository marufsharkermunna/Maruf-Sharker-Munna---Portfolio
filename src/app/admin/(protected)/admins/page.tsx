"use client";

import { useEffect, useState } from "react";
import { Loader2, MailPlus, ShieldCheck } from "lucide-react";
import { createClient } from "@/lib/supabase-browser";

type Admin = {
  id: string;
  email: string;
  isPrimary: boolean;
  active: boolean;
  isCurrentUser: boolean;
};

async function fetchAdmins(): Promise<Admin[]> {
  const response = await fetch("/api/admin/admins", { cache: "no-store" });
  const data: { admins?: Admin[]; error?: string } = await response.json();
  if (!response.ok || !Array.isArray(data.admins)) {
    throw new Error(data.error ?? "Could not load administrators.");
  }
  return data.admins;
}

export default function AdminsPage() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPrimaryAdmin, setIsPrimaryAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const { data: primaryRole, error: roleError } = await createClient().rpc("is_primary_admin");
        if (roleError) throw roleError;
        if (active) setIsPrimaryAdmin(primaryRole === true);
      } catch (roleError) {
        if (active) setError(roleError instanceof Error ? roleError.message : "Could not verify primary administrator permissions.");
      }

      try {
        const currentAdmins = await fetchAdmins();
        if (active) {
          setAdmins(currentAdmins);
          setIsPrimaryAdmin(currentAdmins.some((admin) => admin.isCurrentUser && admin.isPrimary));
        }
      } catch (loadError) {
        if (active) setError(loadError instanceof Error ? loadError.message : "Could not load administrators.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  async function addAdmin(event: React.FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    setNotice("");

    try {
      const response = await fetch("/api/admin/admins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, ...(password ? { password } : {}) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Could not add administrator.");
      setEmail("");
      setPassword("");
      setNotice(data.created
        ? `Admin account created for ${data.email}. Share the password with them securely.`
        : data.invited
        ? `Invitation sent to ${data.email}. They can sign in after accepting it.`
        : `${data.email} now has administrator access.`);
      setAdmins(await fetchAdmins());
    } catch (addError) {
      setError(addError instanceof Error ? addError.message : "Could not add administrator.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-6 sm:px-6 sm:py-8 lg:px-10">
      <header className="mb-6 sm:mb-8">
        <p className="text-sm font-medium text-neutral-500">Access management</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900 sm:text-3xl">Administrators</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-neutral-600">
          Add an existing user by email, send an invitation, or create a new admin login with a password.
        </p>
      </header>

      <section className="mb-6 rounded-2xl border border-neutral-200 bg-white p-4 shadow-sm sm:p-6">
        <h2 className="flex items-center gap-2 text-base font-semibold text-neutral-900">
          <MailPlus className="h-5 w-5" aria-hidden="true" />
          Add an administrator
        </h2>
        {loading ? (
          <p className="mt-3 text-sm text-neutral-500">Checking administrator role...</p>
        ) : isPrimaryAdmin ? (
          <form onSubmit={addAdmin} className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="space-y-1.5 text-sm font-medium text-neutral-700">
              Admin email
              <input
                id="admin-invite-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="name@example.com"
                className="block min-h-11 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900"
              />
            </label>
            <label className="space-y-1.5 text-sm font-medium text-neutral-700">
              Set password <span className="font-normal text-neutral-500">(optional)</span>
              <input
                id="admin-new-password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 12 characters"
                className="block min-h-11 w-full rounded-xl border border-neutral-300 px-4 py-3 text-sm text-neutral-900 outline-none transition focus:border-neutral-900"
              />
            </label>
            <p className="text-xs leading-5 text-neutral-500 sm:col-span-2">
              Leave password blank to email an invitation or grant access to an existing account. Enter a password to create a new, immediately confirmed Supabase login.
            </p>
            <button
              type="submit"
              disabled={submitting || !email.trim()}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-neutral-700 disabled:cursor-not-allowed disabled:opacity-50 sm:col-span-2 sm:justify-self-start"
            >
              {submitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <MailPlus className="h-4 w-4" />}
              {submitting ? "Adding..." : "Add admin"}
            </button>
          </form>
        ) : (
          <p className="mt-3 text-sm text-neutral-500">Only the main administrator can add administrators.</p>
        )}
        {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
        {notice && <p role="status" className="mt-3 text-sm text-emerald-700">{notice}</p>}
      </section>

      <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
        <div className="border-b border-neutral-200 px-4 py-4 sm:px-6">
          <h2 className="font-semibold text-neutral-900">Admin accounts</h2>
          <p className="mt-1 text-sm text-neutral-500">Only listed accounts can open the admin panel.</p>
        </div>
        {loading ? (
          <div className="flex items-center gap-2 px-4 py-8 text-sm text-neutral-500 sm:px-6">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading administrators...
          </div>
        ) : admins.length === 0 ? (
          <p className="px-4 py-8 text-sm text-neutral-500 sm:px-6">No administrator accounts were found.</p>
        ) : (
          <ul className="divide-y divide-neutral-100">
            {admins.map((admin) => (
              <li key={admin.id} className="flex min-w-0 items-center gap-3 px-4 py-4 sm:gap-4 sm:px-6">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
                  <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-neutral-900">
                    {admin.email}
                    {admin.isCurrentUser && <span className="ml-2 text-xs font-normal text-neutral-500">(you)</span>}
                  </p>
                  <p className="mt-1 text-xs text-neutral-500">{admin.active ? "Email confirmed" : "Invitation pending"}</p>
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${admin.isPrimary ? "bg-amber-50 text-amber-800" : "bg-emerald-50 text-emerald-800"}`}>
                  {admin.isPrimary ? "Main admin" : "Admin"}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}