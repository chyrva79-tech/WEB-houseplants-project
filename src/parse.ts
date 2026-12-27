import { isLightLevel } from './guards.js';
import type { Page } from './types/catalog-query.js';
import { SEASONS } from './types/plant.js';
import type { Plant, SeasonCare } from './types/plant.js';
import type { Tip } from './types/tip.js';
 
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
 
function isNumberArray(value: unknown): boolean {
  if (!Array.isArray(value)) {
    return false;
  }
  const values: readonly unknown[] = value;
  return values.every((item) => typeof item === 'number');
}
 
export function isSeasonCare(value: unknown): value is SeasonCare {
  return isRecord(value)
    && typeof value.watering === 'number'
    && typeof value.light === 'string'
    && isLightLevel(value.light)
    && typeof value.lightText === 'string';
}
 
function hasCareForAllSeasons(value: unknown): boolean {
  return isRecord(value) && SEASONS.every((season) => isSeasonCare(value[season]));
}
 
export function isPlant(value: unknown): value is Plant {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.plantCode === 'string'
    && typeof value.addedAt === 'string'
    && typeof value.title === 'string'
    && typeof value.fullTitle === 'string'
    && typeof value.light === 'string'
    && isLightLevel(value.light)
    && typeof value.watering === 'number'
    && typeof value.maxHeight === 'number'
    && typeof value.repotMonth === 'number'
    && isNumberArray(value.repotMonths)
    && typeof value.petSafe === 'boolean'
    && (value.toxicNote === null || typeof value.toxicNote === 'string')
    && typeof value.summary === 'string'
    && typeof value.description === 'string'
    && typeof value.image === 'string'
    && typeof value.imageSmall === 'string'
    && typeof value.imageAlt === 'string'
    && hasCareForAllSeasons(value.careBySeason);
}
 
export function isTip(value: unknown): value is Tip {
  return isRecord(value)
    && typeof value.id === 'string'
    && typeof value.plantId === 'string'
    && typeof value.author === 'string'
    && typeof value.text === 'string'
    && typeof value.rating === 'number';
}
 
export function parseList<T>(json: string, isItem: (value: unknown) => value is T): T[] {
  const data: unknown = JSON.parse(json);
  if (!Array.isArray(data)) {
    return [];
  }
  const values: readonly unknown[] = data;
  return values.filter(isItem);
}
 
export function parseOne<T>(json: string, isItem: (value: unknown) => value is T): T | null {
  const data: unknown = JSON.parse(json);
  return isItem(data) ? data : null;
}
 
export interface PageResponse {
  first: number;
  prev: number | null;
  pages: number;
  items: number;
  data: readonly unknown[];
}
 
export function isPageResponse(value: unknown): value is PageResponse {
  return isRecord(value)
    && typeof value.first === 'number'
    && (value.prev === null || typeof value.prev === 'number')
    && typeof value.pages === 'number'
    && typeof value.items === 'number'
    && Array.isArray(value.data);
}
 
export function parsePageResponse<T>(
  json: string,
  isItem: (value: unknown) => value is T,
): Page<T> | null {
  const response: unknown = JSON.parse(json);
  if (!isPageResponse(response)) {
    return null;
  }
  return {
    data: response.data.filter(isItem),
    page: response.prev === null ? response.first : response.prev + 1,
    pages: response.pages,
    total: response.items,
  };
}
 