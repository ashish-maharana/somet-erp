import Link from "next/link";
import { Archive, Bell, BriefcaseBusiness, Gauge, Handshake, LifeBuoy, MapPinned, Users } from "lucide-react";
import type { CurrentUser, PermissionKey } from "@/types/erp";

export const navItems: { href: string; label: string; permission: PermissionKey; icon: typeof Gauge }[] = [
  { href: "/dashboard", label: "Dashboard", permission: "dashboard.read", icon: Gauge },
  { href: "/sales", label: "Sales", permission: "sales.read", icon: Handshake },
  { href: "/operations", label: "Operations", permission: "operations.read", icon: BriefcaseBusiness },
  { href: "/visits", label: "Site Visits", permission: "visits.read", icon: MapPinned },
  { href: "/service", label: "Service", permission: "service.read", icon: LifeBuoy },
  { href: "/archive", label: "Archive", permission: "archive.read", icon: Archive },
  { href: "/notifications", label: "Notifications", permission: "notifications.read", icon: Bell },
  { href: "/team", label: "Team", permission: "team.manage", icon: Users }
];

export function Sidebar({ user }: { user: CurrentUser }) {
  const can = (permission: PermissionKey) => user.roles.includes("admin") || user.permissions.includes(permission);

  return (
    <aside className="hidden w-72 shrink-0 border-r border-zinc-200/80 bg-white/80 backdrop-blur-xl dark:border-zinc-800 dark:bg-zinc-950/80 md:sticky md:top-0 md:flex md:h-screen md:flex-col">
      <div className="flex h-16 items-center border-b border-zinc-100 px-5 dark:border-zinc-900">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white shadow-sm shadow-violet-950/10 dark:text-zinc-950">S</div>
          <div>
            <p className="text-sm font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">SOMET ERP</p>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">Operations platform</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {navItems.filter((item) => can(item.permission)).map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-900 dark:hover:text-zinc-100">
              <Icon size={17} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-zinc-100 p-4 text-xs text-zinc-500 dark:border-zinc-900 dark:text-zinc-400">
        <p className="font-medium text-zinc-950 dark:text-zinc-100">{user.fullName}</p>
        <p className="mt-0.5">{user.roles.join(", ") || "No role assigned"}</p>
      </div>
    </aside>
  );
}
