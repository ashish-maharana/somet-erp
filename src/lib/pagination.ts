export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export type PageParams = {
  page: number;
  pageSize: number;
};

export type PageResult<T> = {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
};

export function parsePageParams(input: { page?: string; pageSize?: string }, defaults?: { pageSize?: number }): PageParams {
  const defaultSize = defaults?.pageSize ?? DEFAULT_PAGE_SIZE;
  const page = Math.max(1, Number.parseInt(input.page ?? "1", 10) || 1);
  const pageSizeRaw = Number.parseInt(input.pageSize ?? String(defaultSize), 10) || defaultSize;
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(5, pageSizeRaw));
  return { page, pageSize };
}

export function toPageResult<T>(items: T[], page: number, pageSize: number, totalCount: number): PageResult<T> {
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, totalPages);
  return { items, page: safePage, pageSize, totalCount, totalPages };
}
