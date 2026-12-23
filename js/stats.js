import { formatAverageDays, formatDays, formatLight } from './format.js';
import { LIGHT_LEVELS } from './types/plant.js';
const DASH = '–';
function daysOrDash(value) {
    return value === null ? DASH : formatDays(value);
}
function createStat(term, value) {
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
export function renderStats(list, stats, byLight) {
    list.replaceChildren(createStat('Рослин', String(stats.count)), createStat('Середній інтервал поливу', stats.average === null ? DASH : formatAverageDays(stats.average)), createStat('Найчастіший полив', daysOrDash(stats.min)), createStat('Найрідший полив', daysOrDash(stats.max)), createStat('Безпечних для тварин', String(stats.petSafe)), ...LIGHT_LEVELS.map((light) => createStat(formatLight(light), String(byLight[light]))));
}
//# sourceMappingURL=stats.js.map