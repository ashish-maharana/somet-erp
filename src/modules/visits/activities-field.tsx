"use client";

import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { VISIT_ACTIVITY_OPTIONS } from "@/lib/form-options";

export function VisitActivitiesField({
  name,
  defaultActivities = []
}: {
  name: string;
  defaultActivities?: string[];
}) {
  const knownSet = useMemo<Set<string>>(() => new Set(VISIT_ACTIVITY_OPTIONS), []);
  const initialKnown = defaultActivities.filter((item) => knownSet.has(item));
  const initialOther = defaultActivities.filter((item) => !knownSet.has(item)).join(", ");

  const [selected, setSelected] = useState<string[]>(initialKnown);
  const [other, setOther] = useState(initialOther);

  const serialized = useMemo(() => {
    const others = other
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
    return JSON.stringify([...selected, ...others]);
  }, [other, selected]);

  return (
    <div className="space-y-2 md:col-span-2">
      <p className="text-xs font-medium uppercase tracking-[0.08em] text-zinc-500 dark:text-zinc-400">Activities</p>
      <div className="flex flex-wrap gap-2">
        {VISIT_ACTIVITY_OPTIONS.map((option) => {
          const active = selected.includes(option);
          return (
            <label
              key={option}
              className={`inline-flex cursor-pointer items-center rounded-lg border px-2.5 py-1.5 text-xs transition ${
                active
                  ? "border-primary/50 bg-primary/10 text-zinc-900 dark:text-zinc-100"
                  : "border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
              }`}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={active}
                onChange={(event) => {
                  setSelected((current) =>
                    event.target.checked ? [...current, option] : current.filter((value) => value !== option)
                  );
                }}
              />
              {option}
            </label>
          );
        })}
      </div>
      <Input value={other} onChange={(event) => setOther(event.target.value)} placeholder="Other activities (comma separated, optional)" />
      <input type="hidden" name={name} value={serialized} />
    </div>
  );
}
