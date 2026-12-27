import type { NewPlant, Plant } from './types/plant.js';
import type { PlantPatch } from './types/plant-patch.js';
 
export const EDITABLE_FIELDS: readonly (keyof NewPlant)[] = [
  'title',
  'plantCode',
  'light',
  'watering',
  'maxHeight',
  'addedAt',
  'repotMonth',
  'repotMonths',
  'petSafe',
  'toxicNote',
  'image',
  'imageSmall',
  'description',
];
 
function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}
 
function copyField<K extends keyof NewPlant>(
  patch: PlantPatch,
  source: NewPlant,
  key: K,
): void {
  patch[key] = source[key];
}
 
export function mergeWithOriginal(original: Plant, parsed: NewPlant, baseHref: string): NewPlant {
  const absoluteImage = original.image === '' ? '' : new URL(original.image, baseHref).href;
  const imageChanged = parsed.image !== absoluteImage;
  const repotMonth = parsed.repotMonths.includes(original.repotMonth)
    ? original.repotMonth
    : parsed.repotMonth;
  return {
    ...parsed,
    repotMonth,
    fullTitle: original.fullTitle,
    summary: original.summary,
    imageAlt: original.imageAlt,
    careBySeason: original.careBySeason,
    image: imageChanged ? parsed.image : original.image,
    imageSmall: imageChanged ? parsed.imageSmall : original.imageSmall,
  };
}
 
export function diffItem(original: Plant, edited: NewPlant): PlantPatch {
  const patch: PlantPatch = {};
  for (const key of EDITABLE_FIELDS) {
    if (!isSameValue(original[key], edited[key])) {
      copyField(patch, edited, key);
    }
  }
  return patch;
}
 
export function isEmptyPatch(patch: PlantPatch): boolean {
  return Object.keys(patch).length === 0;
}
 