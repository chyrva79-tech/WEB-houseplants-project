import { isLightLevel } from './guards.js';
import { SEASONS } from './types/plant.js';
export function isRecord(value) {
    return typeof value === 'object' && value !== null && !Array.isArray(value);
}
function isNumberArray(value) {
    if (!Array.isArray(value)) {
        return false;
    }
    const values = value;
    return values.every((item) => typeof item === 'number');
}
export function isSeasonCare(value) {
    return isRecord(value)
        && typeof value.watering === 'number'
        && typeof value.light === 'string'
        && isLightLevel(value.light)
        && typeof value.lightText === 'string';
}
function hasCareForAllSeasons(value) {
    return isRecord(value) && SEASONS.every((season) => isSeasonCare(value[season]));
}
export function isPlant(value) {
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
export function isTip(value) {
    return isRecord(value)
        && typeof value.id === 'string'
        && typeof value.plantId === 'string'
        && typeof value.author === 'string'
        && typeof value.text === 'string'
        && typeof value.rating === 'number';
}
export function parseList(json, isItem) {
    const data = JSON.parse(json);
    if (!Array.isArray(data)) {
        return [];
    }
    const values = data;
    return values.filter(isItem);
}
export function parseOne(json, isItem) {
    const data = JSON.parse(json);
    return isItem(data) ? data : null;
}
export function isPageResponse(value) {
    return isRecord(value)
        && typeof value.first === 'number'
        && (value.prev === null || typeof value.prev === 'number')
        && typeof value.pages === 'number'
        && typeof value.items === 'number'
        && Array.isArray(value.data);
}
export function parsePageResponse(json, isItem) {
    const response = JSON.parse(json);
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
//# sourceMappingURL=parse.js.map