const LOCALE = 'uk-UA';
const collator = new Intl.Collator(LOCALE);
export function normalize(text) {
    return text.trim().toLocaleLowerCase(LOCALE);
}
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
        return [...plants];
    }
    return plants.filter((plant) => matchesNeedle(plant, needle));
}
export function filterByLight(plants, light) {
    if (light === 'all') {
        return [...plants];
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
export function getComparator(sortKey) {
    return COMPARATORS[sortKey];
}
export function applyFilters(plants, state) {
    return filterByLight(filterByQuery(plants, state.query), state.light)
        .toSorted(getComparator(state.sort));
}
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
function createEmptyCounts() {
    return { bright: 0, diffused: 0, shade: 0 };
}
export function countByLight(plants) {
    const counts = createEmptyCounts();
    for (const plant of plants) {
        counts[plant.light] += 1;
    }
    return counts;
}
export function findById(items, id) {
    return items.find((item) => item.id === id);
}
export function lookupPlant(items, id) {
    const item = id === null ? undefined : findById(items, id);
    return item === undefined
        ? { status: 'not-found', id }
        : { status: 'found', item };
}
//# sourceMappingURL=collection.js.map