import { SORT_KEYS } from './types/filter-state.js';
import type { SortKey } from './types/filter-state.js';
import { LIGHT_LEVELS, SEASONS } from './types/plant.js';
import type { LightLevel, Season } from './types/plant.js';
 
export type LightFilter = LightLevel | 'all';
 
export function isLightLevel(value: string): value is LightLevel {
  return LIGHT_LEVELS.some((level) => level === value);
}
 
export function isLightFilter(value: string): value is LightFilter {
  return value === 'all' || isLightLevel(value);
}
 
export function isSortKey(value: string): value is SortKey {
  return SORT_KEYS.some((key) => key === value);
}
 
export function isSeason(value: string): value is Season {
  return SEASONS.some((season) => season === value);
}
 
export function isMonth(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 12;
}
 