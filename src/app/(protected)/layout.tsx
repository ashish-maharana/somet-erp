import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { requireUser } from "@/server/auth";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-zinc-50 text-zinc-950 dark:bg-zinc-950 dark:text-zinc-50 md:flex">
        <Sidebar user={user} />
        <div className="min-w-0 flex-1">
          <Topbar user={user} />
          <div className="mx-auto max-w-[1600px]">{children}</div>
        </div>
      </div>
    </ThemeProvider>
  );
}
