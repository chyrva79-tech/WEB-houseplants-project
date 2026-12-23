import type { PlantStats } from './collection.js';
import { formatAverageDays, formatDays, formatLight } from './format.js';
import { LIGHT_LEVELS } from './types/plant.js';
import type { LightLevel } from './types/plant.js';
 
const DASH = '–';
 
function daysOrDash(value: number | null): string {
  return value === null ? DASH : formatDays(value);
}
 
function createStat(term: string, value: string): HTMLDivElement {
  const row = document.createElement('div');
  row.className = 'stats__item';
  const dt = document.createElement('dt');
  dt.className = 'stats__term';
  dt.textContent = term;
  const dd = document.createElement('dd');
  dd.className = 'stats__value';
  dd.textContent = value;
  row.append(dt, dd);
  return row;
}
 
export function renderStats(
  list: HTMLElement,
  stats: PlantStats,
  byLight: Readonly<Record<LightLevel, number>>,
): void {
  list.replaceChildren(
    createStat('Рослин', String(stats.count)),
    createStat('Середній інтервал поливу', stats.average === null ? DASH : formatAverageDays(stats.average)),
    createStat('Найчастіший полив', daysOrDash(stats.min)),
    createStat('Найрідший полив', daysOrDash(stats.max)),
    createStat('Безпечних для тварин', String(stats.petSafe)),
    ...LIGHT_LEVELS.map((light) => createStat(formatLight(light), String(byLight[light]))),
  );
}
 