"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { navItems } from "@/components/layout/sidebar";
import type { CurrentUser, PermissionKey } from "@/types/erp";

export function MobileNav({ user }: { user: CurrentUser }) {
  const [open, setOpen] = useState(false);
  const can = (permission: PermissionKey) => user.roles.includes("admin") || user.permissions.includes(permission);

  return (
    <>
      <Button type="button" variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(true)} aria-label="Open navigation">
        <Menu size={20} />
      </Button>
      {open ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <button className="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm dark:bg-black/60" aria-label="Close navigation" onClick={() => setOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-80 max-w-[86vw] border-r border-zinc-200 bg-white p-4 shadow-2xl dark:border-zinc-800 dark:bg-zinc-950">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-sm font-bold text-white shadow-sm shadow-violet-950/10 dark:text-zinc-950">S</div>
                <div>
                  <p className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">SOMET ERP</p>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{user.fullName}</p>
                </div>
              </div>
              <Button type="button" variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close navigation">
                <X size={18} />
              </Button>
            </div>
            <nav className="space-y-1">
              {navItems.filter((item) => can(item.permission)).map((item) => {
                const Icon = item.icon;
                return (
                  <Link key={item.href} href={item.href} onClick={() => setOpen(false)} className="flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-900">
                    <Icon size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      ) : null}
    </>
  );
}
