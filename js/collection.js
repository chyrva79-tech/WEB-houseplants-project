// чисті функції обробки колекції: не звертаються до DOM і не змінюють аргументів
const LOCALE = 'uk-UA';
// колатор створюється один раз, бо порівняння викликається багато разів
const collator = new Intl.Collator(LOCALE);
export function normalize(text) {
    return String(text).trim().toLocaleLowerCase(LOCALE);
}
// шукаємо в назві, короткому тексті й повному описі
function matchesNeedle(plant, needle) {
    return normalize(plant.title).includes(needle)
        || normalize(plant.summary).includes(needle)
        || normalize(plant.description).includes(needle);
}
export function matchesQuery(plant, query) {
    return matchesNeedle(plant, normalize(query));
}
export function filterByQuery(plants, query) {
    const needle = normalize(query);
    if (needle === '') {
        return plants.slice();
    }
    return plants.filter((plant) => matchesNeedle(plant, needle));
}
// 'all' означає будь-яке освітлення
export function filterByLight(plants, light) {
    if (light === 'all') {
        return plants.slice();
    }
    return plants.filter((plant) => plant.light === light);
}
export function compareByTitle(a, b) {
    return collator.compare(a.title, b.title);
}
export function compareByWateringAsc(a, b) {
    return a.watering - b.watering;
}
export function compareByWateringDesc(a, b) {
    return compareByWateringAsc(b, a);
}
export function compareByHeightDesc(a, b) {
    return b.maxHeight - a.maxHeight;
}
const COMPARATORS = {
    name: compareByTitle,
    'water-asc': compareByWateringAsc,
    'water-desc': compareByWateringDesc,
    'height-desc': compareByHeightDesc,
};
export const SORT_KEYS = Object.keys(COMPARATORS);
export function getComparator(sortKey) {
    return COMPARATORS[sortKey] ?? compareByTitle;
}
// спершу відкидаємо зайве, потім сортуємо менший масив
export function applyFilters(plants, state) {
    return filterByLight(filterByQuery(plants, state.query), state.light)
        .toSorted(getComparator(state.sort));
}
// кількість, середній, найменший і найбільший інтервал поливу за один прохід
export function calculateStats(plants) {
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
// кількість рослин для кожної категорії освітлення, порожні категорії мають 0
export function countByLight(plants, lights) {
    const initial = Object.fromEntries(lights.map((light) => [light, 0]));
    return plants.reduce((result, plant) => ({
        ...result,
        [plant.light]: (result[plant.light] ?? 0) + 1,
    }), initial);
}
//# sourceMappingURL=collection.js.map