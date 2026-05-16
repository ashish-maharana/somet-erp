import { Suspense } from "react";
import Link from "next/link";
import { ForgotPasswordForm } from "./request-form";

export default function ForgotPasswordPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-zinc-50 p-4 dark:bg-zinc-950">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(720px_340px_at_50%_8%,rgba(124,58,237,0.14),transparent_72%)] dark:bg-[radial-gradient(720px_340px_at_50%_8%,rgba(167,139,250,0.12),transparent_72%)]" />
      <div className="relative w-full max-w-md rounded-2xl border border-zinc-200/80 bg-white/95 p-8 shadow-[0_24px_70px_rgba(15,23,42,0.14)] backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/80 dark:shadow-black/40">
        <Suspense>
          <ForgotPasswordForm />
        </Suspense>
        <p className="mt-5 text-center text-sm text-zinc-600 dark:text-zinc-300/90">
          <Link href="/login" className="font-medium text-primary transition hover:opacity-80">
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
