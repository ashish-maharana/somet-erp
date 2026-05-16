import Link from "next/link";

function buildHref(
  pathname: string,
  searchParams: Record<string, string | undefined>,
  page: number,
  pageSize: number,
  pageParam: string,
  pageSizeParam: string
) {
  const params = new URLSearchParams();
  Object.entries(searchParams).forEach(([key, value]) => {
    if (!value || key === pageParam || key === pageSizeParam) return;
    params.set(key, value);
  });
  params.set(pageParam, String(page));
  params.set(pageSizeParam, String(pageSize));
  return `${pathname}?${params.toString()}`;
}

export function TablePagination({
  pathname,
  searchParams,
  page,
  pageSize,
  totalPages,
  totalCount,
  pageParam = "page",
  pageSizeParam = "pageSize"
}: {
  pathname: string;
  searchParams: Record<string, string | undefined>;
  page: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
  pageParam?: string;
  pageSizeParam?: string;
}) {
  if (totalPages <= 1) return null;

  const start = (page - 1) * pageSize + 1;
  const end = Math.min(totalCount, page * pageSize);
  const windowStart = Math.max(1, page - 2);
  const windowEnd = Math.min(totalPages, page + 2);
  const pages = Array.from({ length: windowEnd - windowStart + 1 }, (_, idx) => windowStart + idx);

  return (
    <div className="flex items-center justify-between gap-3 border-t border-zinc-200/70 px-3 py-3 dark:border-zinc-800">
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Showing {start}-{end} of {totalCount}
      </p>
      <div className="hidden items-center gap-1 md:flex">
        <Link
          href={buildHref(pathname, searchParams, Math.max(1, page - 1), pageSize, pageParam, pageSizeParam)}
          className={`rounded-md border px-2.5 py-1.5 text-xs ${page <= 1 ? "pointer-events-none border-zinc-200 text-zinc-400 dark:border-zinc-800 dark:text-zinc-600" : "border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"}`}
        >
          Prev
        </Link>
        {pages.map((value) => (
          <Link
            key={value}
            href={buildHref(pathname, searchParams, value, pageSize, pageParam, pageSizeParam)}
            className={`rounded-md px-2.5 py-1.5 text-xs ${value === page ? "bg-zinc-900 text-zinc-100 dark:bg-zinc-100 dark:text-zinc-900" : "border border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"}`}
          >
            {value}
          </Link>
        ))}
        <Link
          href={buildHref(pathname, searchParams, Math.min(totalPages, page + 1), pageSize, pageParam, pageSizeParam)}
          className={`rounded-md border px-2.5 py-1.5 text-xs ${page >= totalPages ? "pointer-events-none border-zinc-200 text-zinc-400 dark:border-zinc-800 dark:text-zinc-600" : "border-zinc-200 text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-900"}`}
        >
          Next
        </Link>
      </div>
      <div className="flex items-center gap-2 md:hidden">
        <Link
          href={buildHref(pathname, searchParams, Math.max(1, page - 1), pageSize, pageParam, pageSizeParam)}
          className={`rounded-md border px-2 py-1 text-xs ${page <= 1 ? "pointer-events-none border-zinc-200 text-zinc-400 dark:border-zinc-800 dark:text-zinc-600" : "border-zinc-200 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300"}`}
        >
          Prev
        </Link>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          {page}/{totalPages}
        </span>
        <Link
          href={buildHref(pathname, searchParams, Math.min(totalPages, page + 1), pageSize, pageParam, pageSizeParam)}
          className={`rounded-md border px-2 py-1 text-xs ${page >= totalPages ? "pointer-events-none border-zinc-200 text-zinc-400 dark:border-zinc-800 dark:text-zinc-600" : "border-zinc-200 text-zinc-700 dark:border-zinc-800 dark:text-zinc-300"}`}
        >
          Next
        </Link>
      </div>
    </div>
  );
}
