"use client";

import { useMemo, useState } from "react";
import type { RoleKey } from "@/types/erp";

const ROLE_OPTIONS: { key: RoleKey; label: string }[] = [
  { key: "admin", label: "Admin" },
  { key: "sales", label: "Sales" },
  { key: "operations", label: "Operations" },
  { key: "supervisor", label: "Supervisor" },
  { key: "service_team", label: "Service Team" }
];

export function RoleChipSelect({
  name = "roleKeys",
  defaultSelected = ["sales"],
  required = true
}: {
  name?: string;
  defaultSelected?: RoleKey[];
  required?: boolean;
}) {
  const [selected, setSelected] = useState<RoleKey[]>(() => normalizeRoles(defaultSelected));
  const selectedSet = useMemo(() => new Set(selected), [selected]);

  const toggleRole = (role: RoleKey) => {
    setSelected((current) => {
      if (current.includes(role)) {
        if (required && current.length === 1) return current;
        return current.filter((item) => item !== role);
      }
      if (role === "admin") return ["admin"];
      return [...current.filter((item) => item !== "admin"), role];
    });
  };

  return (
    <div className="space-y-2">
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">Roles</p>
      <div className="flex flex-wrap gap-2">
        {ROLE_OPTIONS.map((role) => {
          const active = selectedSet.has(role.key);
          return (
            <button
              key={role.key}
              type="button"
              onClick={() => toggleRole(role.key)}
              className={`inline-flex items-center rounded-lg border px-2.5 py-1.5 text-xs transition ${
                active
                  ? "border-primary/50 bg-primary/10 text-zinc-900 dark:text-zinc-100"
                  : "border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
              aria-pressed={active}
            >
              {role.label}
            </button>
          );
        })}
      </div>
      {selected.length === 0 ? <p className="text-xs text-red-600 dark:text-red-400">Select at least one role.</p> : null}
      {selected.map((roleKey) => (
        <input key={roleKey} type="hidden" name={name} value={roleKey} />
      ))}
    </div>
  );
}

function normalizeRoles(roleKeys: RoleKey[]): RoleKey[] {
  const unique = Array.from(new Set(roleKeys));
  if (unique.includes("admin")) return ["admin"];
  return unique.length > 0 ? unique : ["sales"];
}
