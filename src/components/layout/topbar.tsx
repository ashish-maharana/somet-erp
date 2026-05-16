import { LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { MobileNav } from "@/components/layout/mobile-nav";
import { TopbarNotifications } from "@/modules/notifications/topbar-notifications";
import type { CurrentUser } from "@/types/erp";

export function Topbar({ user }: { user: CurrentUser }) {
  const canReadNotifications = user.permissions.includes("notifications.read") || user.roles.includes("admin");
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-zinc-200/80 bg-white/85 px-4 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/80 md:px-6">
      <div className="flex items-center gap-3">
        <MobileNav user={user} />
        <div>
          <p className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">SOMET ERP</p>
          <p className="hidden text-xs text-zinc-500 dark:text-zinc-400 sm:block">Workflow control center</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        {canReadNotifications ? <TopbarNotifications /> : null}
        <span className="hidden text-sm text-zinc-500 dark:text-zinc-400 lg:inline">{user.fullName}</span>
        <form action={logoutAction}>
          <Button variant="ghost" title="Sign out">
            <LogOut size={16} />
            <span className="hidden sm:inline">Sign out</span>
          </Button>
        </form>
      </div>
    </header>
  );
}
