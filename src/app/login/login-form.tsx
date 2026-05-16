"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { LockKeyhole } from "lucide-react";
import { createSupabaseBrowserClient } from "@/server/supabase/browser";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(formData: FormData) {
    setLoading(true);
    setError(null);
    const supabase = createSupabaseBrowserClient();
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: String(formData.get("email") ?? ""),
      password: String(formData.get("password") ?? "")
    });

    if (loginError) {
      setError(loginError.message);
      setLoading(false);
      return;
    }

    router.push(searchParams.get("next") ?? "/dashboard");
    router.refresh();
  }

  return (
    <form
      action={onSubmit}
      onSubmit={() => {
        if (!loading) setLoading(true);
      }}
      className="space-y-5"
    >
      <p className="inline-flex rounded-full border border-zinc-200 bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-200">Welcome</p>

      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-primary p-3 text-white shadow-sm shadow-violet-950/20 dark:text-zinc-950">
          <LockKeyhole size={18} />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-zinc-950 dark:text-zinc-50">SOMET ERP</h1>
          <p className="text-xs uppercase tracking-[0.22em] text-zinc-500 dark:text-zinc-400">ERP Workspace</p>
        </div>
      </div>

      <p className="text-sm text-zinc-600 dark:text-zinc-300/90">Sign in to continue to your workspace.</p>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <label htmlFor="email" className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
            Work Email
          </label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            required
            className="border-zinc-200 bg-white text-zinc-950 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="password" className="text-xs font-medium uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
            Password
          </label>
          <Input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            required
            className="border-zinc-200 bg-white text-zinc-950 placeholder:text-zinc-400 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-100 dark:placeholder:text-zinc-500"
          />
        </div>
      </div>

      <Link href="/forgot-password" className="inline-block text-sm font-medium text-primary transition hover:opacity-80">
        Forgot password?
      </Link>

      {error ? <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">{error}</p> : null}

      <Button
        className="h-11 w-full rounded-xl text-base font-medium"
        disabled={loading}
        aria-busy={loading}
      >
        {loading ? "Signing in..." : "Sign in"}
      </Button>
    </form>
  );
}
