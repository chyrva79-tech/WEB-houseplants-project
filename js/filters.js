import { DEFAULT_STATE, SORT_KEYS } from './types/filter-state.js';
import { LIGHT_LEVELS } from './types/plant.js';
export function normalizeState(raw) {
    const light = String(raw.light ?? DEFAULT_STATE.light);
    const sort = String(raw.sort ?? DEFAULT_STATE.sort);
    return {
        query: String(raw.query ?? DEFAULT_STATE.query).slice(0, 80),
        light: light === 'all' || LIGHT_LEVELS.includes(light) ? light : DEFAULT_STATE.light,
        sort: SORT_KEYS.includes(sort) ? sort : DEFAULT_STATE.sort,
    };
}
export function readFilterState(form) {
    const data = new FormData(form);
    return normalizeState({
        query: data.get('query'),
        light: data.get('light'),
        sort: data.get('sort'),
    });
}
export function readStateFromUrl(search) {
    const params = new URLSearchParams(search);
    return normalizeState({
        query: params.get('query') ?? undefined,
        light: params.get('light') ?? undefined,
        sort: params.get('sort') ?? undefined,
    });
}
export function buildStateUrl(state, href) {
    const url = new URL(href);
    for (const [key, value] of Object.entries(state)) {
        if (value === DEFAULT_STATE[key]) {
            url.searchParams.delete(key);
        }
        else {
            url.searchParams.set(key, value);
        }
    }
    return url.href;
}
export function writeStateToForm(form, state) {
    form.elements.query.value = state.query;
    form.elements.sort.value = state.sort;
    for (const radio of form.querySelectorAll('input[name="light"]')) {
        radio.checked = radio.value === state.light;
    }
}
//# sourceMappingURL=filters.js.map