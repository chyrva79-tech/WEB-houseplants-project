import { SORT_KEYS } from './types/filter-state.js';
import { LIGHT_LEVELS, SEASONS } from './types/plant.js';
export function isLightLevel(value) {
    return LIGHT_LEVELS.some((level) => level === value);
}
export function isLightFilter(value) {
    return value === 'all' || isLightLevel(value);
}
export function isSortKey(value) {
    return SORT_KEYS.some((key) => key === value);
}
export function isSeason(value) {
    return SEASONS.some((season) => season === value);
}
export function isMonth(value) {
    return Number.isInteger(value) && value >= 1 && value <= 12;
}
//# sourceMappingURL=guards.js.map