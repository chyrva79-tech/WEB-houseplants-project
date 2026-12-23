import type { LightLevel } from './plant.js';
 
export const SORT_KEYS = ['name', 'water-asc', 'water-desc', 'height-desc'] as const;
 
export type SortKey = (typeof SORT_KEYS)[number];
 
export interface FilterState {
  query: string;
  light: LightLevel | 'all';
  sort: SortKey;
}
 
export const DEFAULT_STATE: FilterState = { query: '', light: 'all', sort: 'name' };
 