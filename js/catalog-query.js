import { normalize } from './collection.js';
import { isLightFilter, isSortKey } from './guards.js';
import { DEFAULT_QUERY } from './types/catalog-query.js';
const MAX_QUERY_LENGTH = 80;
const MANAGED_PARAMS = ['q', 'category', 'sort', 'page'];
const SORT_PARAMS = {
    name: 'title',
    'water-asc': 'watering',
    'water-desc': '-watering',
    'height-desc': '-maxHeight',
};
export function parsePage(value) {
    if (value === null || !/^[1-9][0-9]{0,5}$/.test(value)) {
        return DEFAULT_QUERY.page;
    }
    return Number(value);
}
export function readCatalogQuery(params) {
    const light = params.get('category') ?? '';
    const sort = params.get('sort') ?? '';
    return {
        query: (params.get('q') ?? DEFAULT_QUERY.query).slice(0, MAX_QUERY_LENGTH),
        light: isLightFilter(light) ? light : DEFAULT_QUERY.light,
        sort: isSortKey(sort) ? sort : DEFAULT_QUERY.sort,
        page: parsePage(params.get('page')),
    };
}
export function writeCatalogQuery(query) {
    const params = new URLSearchParams();
    const text = query.query.trim();
    if (text !== DEFAULT_QUERY.query) {
        params.set('q', text);
    }
    if (query.light !== DEFAULT_QUERY.light) {
        params.set('category', query.light);
    }
    if (query.sort !== DEFAULT_QUERY.sort) {
        params.set('sort', query.sort);
    }
    if (query.page !== DEFAULT_QUERY.page) {
        params.set('page', String(query.page));
    }
    return params.toString();
}
export function buildCatalogUrl(query, href) {
    const url = new URL(href);
    for (const name of MANAGED_PARAMS) {
        url.searchParams.delete(name);
    }
    for (const [name, value] of new URLSearchParams(writeCatalogQuery(query))) {
        url.searchParams.append(name, value);
    }
    return url.href;
}
export function buildWhere(query) {
    const where = {};
    if (query.light !== 'all') {
        where.light = { eq: query.light };
    }
    const needle = normalize(query.query);
    if (needle !== '') {
        where.or = [
            { title: { contains: needle } },
            { summary: { contains: needle } },
            { description: { contains: needle } },
        ];
    }
    return Object.keys(where).length === 0 ? null : where;
}
export function buildCatalogParams(query, perPage) {
    const params = {
        _sort: SORT_PARAMS[query.sort],
        _page: String(query.page),
        _per_page: String(perPage),
    };
    const where = buildWhere(query);
    if (where !== null) {
        params._where = JSON.stringify(where);
    }
    return params;
}
//# sourceMappingURL=catalog-query.js.map