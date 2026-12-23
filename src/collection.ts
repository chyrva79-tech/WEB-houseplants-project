import type { FilterState, SortKey } from './types/filter-state.js';
import type { LightLevel, Plant } from './types/plant.js';
 
const LOCALE = 'uk-UA';
 
const collator = new Intl.Collator(LOCALE);
 
export type Comparator<T> = (a: T, b: T) => number;
 
export interface PlantStats {
  count: number;
  average: number | null;
  min: number | null;
  max: number | null;
  petSafe: number;
}
 
export type LookupResult =
  | { status: 'found'; item: Plant }
  | { status: 'not-found'; id: string | null };
 
export function normalize(text: string): string {
  return text.trim().toLocaleLowerCase(LOCALE);
}
 
function matchesNeedle(plant: Plant, needle: string): boolean {
  return normalize(plant.title).includes(needle)
    || normalize(plant.summary).includes(needle)
    || normalize(plant.description).includes(needle);
}
 
export function matchesQuery(plant: Plant, query: string): boolean {
  return matchesNeedle(plant, normalize(query));
}
 
export function filterByQuery(plants: readonly Plant[], query: string): Plant[] {
  const needle = normalize(query);
  if (needle === '') {
    return [...plants];
  }
  return plants.filter((plant) => matchesNeedle(plant, needle));
}
 
export function filterByLight(plants: readonly Plant[], light: LightLevel | 'all'): Plant[] {
  if (light === 'all') {
    return [...plants];
  }
  return plants.filter((plant) => plant.light === light);
}
 
export function compareByTitle(a: Plant, b: Plant): number {
  return collator.compare(a.title, b.title);
}
 
export function compareByWateringAsc(a: Plant, b: Plant): number {
  return a.watering - b.watering;
}
 
export function compareByWateringDesc(a: Plant, b: Plant): number {
  return compareByWateringAsc(b, a);
}
 
export function compareByHeightDesc(a: Plant, b: Plant): number {
  return b.maxHeight - a.maxHeight;
}
 
const COMPARATORS = {
  name: compareByTitle,
  'water-asc': compareByWateringAsc,
  'water-desc': compareByWateringDesc,
  'height-desc': compareByHeightDesc,
} satisfies Record<SortKey, Comparator<Plant>>;
 
export function getComparator(sortKey: SortKey): Comparator<Plant> {
  return COMPARATORS[sortKey];
}
 
export function applyFilters(plants: readonly Plant[], state: FilterState): Plant[] {
  return filterByLight(filterByQuery(plants, state.query), state.light)
    .toSorted(getComparator(state.sort));
}
 
export function calculateStats(plants: readonly Plant[]): PlantStats {
  const initial = { count: 0, total: 0, min: Infinity, max: -Infinity, petSafe: 0 };
  const acc = plants.reduce((result, plant) => ({
    count: result.count + 1,
    total: result.total + plant.watering,
    min: Math.min(result.min, plant.watering),
    max: Math.max(result.max, plant.watering),
    petSafe: result.petSafe + (plant.petSafe ? 1 : 0),
  }), initial);
 
  const empty = acc.count === 0;
  return {
    count: acc.count,
    average: empty ? null : acc.total / acc.count,
    min: empty ? null : acc.min,
    max: empty ? null : acc.max,
    petSafe: acc.petSafe,
  };
}
 
function createEmptyCounts(): Record<LightLevel, number> {
  return { bright: 0, diffused: 0, shade: 0 };
}
 
export function countByLight(plants: readonly Plant[]): Record<LightLevel, number> {
  const counts = createEmptyCounts();
  for (const plant of plants) {
    counts[plant.light] += 1;
  }
  return counts;
}
 
export function findById<T extends { id: string }>(items: readonly T[], id: string): T | undefined {
  return items.find((item) => item.id === id);
}
 
export function lookupPlant(items: readonly Plant[], id: string | null): LookupResult {
  const item = id === null ? undefined : findById(items, id);
  return item === undefined
    ? { status: 'not-found', id }
    : { status: 'found', item };
}
 