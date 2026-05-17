"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";

const SEARCH_DEBOUNCE_MS = 350;

function normalize(value: string) {
  return value.trim();
}

export function buildSalesFilterHref(pathname: string, sourceParams: URLSearchParams, nextQ: string, nextStage: string) {
  const params = new URLSearchParams(sourceParams.toString());
  params.delete("page");
  params.delete("pageSize");

  const cleanedQ = normalize(nextQ);
  const cleanedStage = normalize(nextStage);

  if (cleanedQ) params.set("q", cleanedQ);
  else params.delete("q");

  if (cleanedStage) params.set("stage", cleanedStage);
  else params.delete("stage");

  return params.toString() ? `${pathname}?${params.toString()}` : pathname;
}

export function SalesFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const debounceRef = useRef<number | null>(null);

  const sharedParams = useMemo(() => {
    return new URLSearchParams(searchParams.toString());
  }, [searchParams]);

  const applyFilters = useCallback((nextQ: string, nextStage: string) => {
    const nextUrl = buildSalesFilterHref(pathname, sharedParams, nextQ, nextStage);
    router.replace(nextUrl, { scroll: false });
  }, [pathname, router, sharedParams]);

  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) {
        window.clearTimeout(debounceRef.current);
      }
    };
  }, []);

  const currentQ = searchParams.get("q") ?? "";
  const currentStage = searchParams.get("stage") ?? "";

  return (
    <div className="grid gap-3 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/70 md:grid-cols-[1fr_220px]">
      <Input
        name="q"
        key={`q:${currentQ}`}
        defaultValue={currentQ}
        onChange={(event) => {
          const nextQuery = event.target.value;
          if (debounceRef.current !== null) window.clearTimeout(debounceRef.current);
          debounceRef.current = window.setTimeout(() => {
            applyFilters(nextQuery, currentStage);
          }, SEARCH_DEBOUNCE_MS);
        }}
        placeholder="Search customer, phone, location, product, source"
      />
      <Select
        name="stage"
        value={currentStage}
        onChange={(event) => applyFilters(currentQ, event.target.value)}
      >
        <option value="">All stages</option>
        <option value="new_inquiry">New Inquiry</option>
        <option value="drawing_stage">Drawing Stage</option>
        <option value="quotation_stage">Quotation Stage</option>
        <option value="order_confirmed">Order Confirmed</option>
        <option value="lost">Lost</option>
        <option value="archived">Archived</option>
      </Select>
    </div>
  );
}
