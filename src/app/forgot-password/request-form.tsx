"use client";

import { useState } from "react";
import { Mail } from "lucide-react";
import { createSupabaseBrowserClient } from "@/server/supabase/browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    setMessage(null);

    const supabase = createSupabaseBrowserClient();
    const redirectTo = `${window.location.origin}/reset-password`;
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo });

    if (resetError) {
      setError(resetError.message);
      setLoading(false);
      return;
    }

    setMessage("Password reset link sent. Check your email inbox.");
    setLoading(false);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <p className="inline-flex rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">Account recovery</p>
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-primary p-3 text-white shadow-sm shadow-violet-950/20 dark:text-zinc-950">
          <Mail size={18} />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-zinc-950 dark:text-zinc-50">Forgot Password</h1>
          <p className="text-xs uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400">SOMET ERP ACCESS</p>
        </div>
      </div>

      <p className="text-sm text-zinc-600 dark:text-zinc-300/90">Enter your work email and we will send you a password reset link.</p>

      <div className="space-y-1.5">
        <label htmlFor="email" className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
          Work Email
        </label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
      </div>

      {error ? <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p> : null}
      {message ? <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">{message}</p> : null}

      <Button className="h-11 w-full rounded-xl text-base font-medium" disabled={loading} aria-busy={loading}>
        {loading ? "Sending link..." : "Send reset link"}
      </Button>
    </form>
  );
}
