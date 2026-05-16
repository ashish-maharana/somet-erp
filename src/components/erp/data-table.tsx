import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export type DataColumn<T> = {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
};

export function DataTable<T>({ columns, data, empty, footer }: { columns: DataColumn<T>[]; data: T[]; empty?: string; footer?: ReactNode }) {
  if (data.length === 0) {
    return <EmptyState title={empty ?? "No records found."} />;
  }

  return (
    <Card className="overflow-hidden">
      <div className="grid gap-3 p-3 md:hidden">
        {data.map((row, index) => (
          <div key={index} className="rounded-lg border border-zinc-200 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-950/70">
            {columns.map((column) => (
              <div key={column.key} className="flex items-start justify-between gap-4 border-b border-zinc-100 py-2 last:border-0 dark:border-zinc-900">
                <span className="text-xs font-medium uppercase tracking-wide text-zinc-500 dark:text-zinc-500">{column.header}</span>
                <div className="text-right text-sm text-zinc-800 dark:text-zinc-200">{column.render(row)}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div className="overflow-x-auto">
        <table className="hidden w-full min-w-[720px] border-collapse text-sm md:table">
          <thead className="sticky top-0 bg-zinc-50 text-left text-xs uppercase tracking-wide text-zinc-500 dark:bg-zinc-900 dark:text-zinc-400">
            <tr>
              {columns.map((column) => (
                <th key={column.key} className="px-4 py-3 font-semibold">
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {data.map((row, index) => (
              <tr key={index} className="bg-white transition hover:bg-zinc-50/80 dark:bg-zinc-950/20 dark:hover:bg-zinc-900/60">
                {columns.map((column) => (
                  <td key={column.key} className="px-4 py-3 align-middle text-zinc-700 dark:text-zinc-300">
                    {column.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {footer}
    </Card>
  );
}
