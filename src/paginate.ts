import type { Page } from './types/catalog-query.js';
 
export function paginate<T>(items: readonly T[], page: number, perPage: number): Page<T> {
  const total = items.length;
  const pages = Math.ceil(total / perPage);
  const requested = Number.isFinite(page) ? Math.trunc(page) : 1;
  const current = Math.min(Math.max(1, requested), Math.max(1, pages));
  const start = (current - 1) * perPage;
  return { data: items.slice(start, start + perPage), page: current, pages, total };
}
 