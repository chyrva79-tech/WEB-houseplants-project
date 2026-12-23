import { SORT_KEYS } from './collection.js';
// ключі збігаються з атрибутами name полів форми фільтрів
export const DEFAULT_STATE = { query: '', light: 'all', sort: 'name' };
export const LIGHTS = ['bright', 'diffused', 'shade'];
// значення з форми чи з адреси перевіряємо на допустимість
export function normalizeState(raw) {
    const light = String(raw.light ?? DEFAULT_STATE.light);
    const sort = String(raw.sort ?? DEFAULT_STATE.sort);
    return {
        query: String(raw.query ?? DEFAULT_STATE.query).slice(0, 80),
        light: light === 'all' || LIGHTS.includes(light) ? light : DEFAULT_STATE.light,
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
// стан каталогу зберігається в параметрах адреси, тому посиланням можна поділитися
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
// виставляє поля форми за станом, наприклад після відкриття посилання з параметрами
export function writeStateToForm(form, state) {
    form.elements.query.value = state.query;
    form.elements.sort.value = state.sort;
    for (const radio of form.querySelectorAll('input[name="light"]')) {
        radio.checked = radio.value === state.light;
    }
}
//# sourceMappingURL=filters.js.map