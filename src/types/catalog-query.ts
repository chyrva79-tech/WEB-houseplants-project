import type { SortKey } from './filter-state.js';
import type { LightLevel } from './plant.js';
 
export interface CatalogQuery {
  query: string;
  light: LightLevel | 'all';
  sort: SortKey;
  page: number;
}
 
export interface Page<T> {
  data: readonly T[];
  page: number;
  pages: number;
  total: number;
}
 
export const PER_PAGE = 6;
 
export const DEFAULT_QUERY: CatalogQuery = { query: '', light: 'all', sort: 'name', page: 1 };
 