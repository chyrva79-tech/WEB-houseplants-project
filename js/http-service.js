import { normalize } from './collection.js';
import { isAbortError, HttpError, NetworkError, NotFoundError, ParseError } from './errors.js';
import { buildCatalogParams } from './catalog-query.js';
import { isPlant, isTip, parseList, parseOne, parsePageResponse } from './parse.js';
import { PER_PAGE } from './types/catalog-query.js';
export function createRequestInit(method, body, signal) {
    const headers = { Accept: 'application/json' };
    const init = { method, headers, signal };
    if (body !== undefined) {
        headers['Content-Type'] = 'application/json';
        init.body = JSON.stringify(body);
    }
    return init;
}
export function buildUrl(baseUrl, path, params = {}) {
    const url = new URL(path, baseUrl);
    for (const [name, value] of Object.entries(params)) {
        url.searchParams.set(name, value);
    }
    return url;
}
export function buildSearchParams(query) {
    const needle = normalize(query);
    if (needle === '') {
        return {};
    }
    const where = {
        or: [
            { title: { contains: needle } },
            { summary: { contains: needle } },
            { description: { contains: needle } },
        ],
    };
    return { _where: JSON.stringify(where) };
}
export async function requestText(fetchFn, url, init = createRequestInit('GET')) {
    let response;
    try {
        response = await fetchFn(url, init);
    }
    catch (error) {
        if (isAbortError(error)) {
            throw error;
        }
        throw new NetworkError({ cause: error });
    }
    if (!response.ok) {
        throw new HttpError(response.status, url.pathname);
    }
    return response.text();
}
function parseOrThrow(parse) {
    try {
        return parse();
    }
    catch (error) {
        throw new ParseError({ cause: error });
    }
}
export function createHttpService(baseUrl, fetchFn = fetch) {
    async function getList(path, params, isItem, signal) {
        const url = buildUrl(baseUrl, path, params);
        const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
        return parseOrThrow(() => parseList(text, isItem));
    }
    async function sendForPlant(method, id, body, signal) {
        const path = id === null ? 'plants' : `plants/${encodeURIComponent(id)}`;
        const url = buildUrl(baseUrl, path);
        try {
            return await requestText(fetchFn, url, createRequestInit(method, body, signal));
        }
        catch (error) {
            if (id !== null && error instanceof HttpError && error.status === 404) {
                throw new NotFoundError(id);
            }
            throw error;
        }
    }
    function readPlant(text) {
        const plant = parseOrThrow(() => parseOne(text, isPlant));
        if (plant === null) {
            throw new ParseError();
        }
        return plant;
    }
    return {
        async getPage(query, signal) {
            const url = buildUrl(baseUrl, 'plants', buildCatalogParams(query, PER_PAGE));
            const text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            const page = parseOrThrow(() => parsePageResponse(text, isPlant));
            if (page === null) {
                throw new ParseError();
            }
            return page;
        },
        async createPlant(plant, signal) {
            return readPlant(await sendForPlant('POST', null, plant, signal));
        },
        async updatePlant(id, patch, signal) {
            return readPlant(await sendForPlant('PATCH', id, patch, signal));
        },
        async deletePlant(id, signal) {
            return readPlant(await sendForPlant('DELETE', id, undefined, signal));
        },
        getPlants(signal) {
            return getList('plants', {}, isPlant, signal);
        },
        async getPlant(id, signal) {
            const url = buildUrl(baseUrl, `plants/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, createRequestInit('GET', undefined, signal));
            }
            catch (error) {
                if (error instanceof HttpError && error.status === 404) {
                    throw new NotFoundError(id);
                }
                throw error;
            }
            const plant = parseOrThrow(() => parseOne(text, isPlant));
            if (plant === null) {
                throw new ParseError();
            }
            return plant;
        },
        getPlantsByLight(light, signal) {
            return getList('plants', { light }, isPlant, signal);
        },
        searchPlants(query, signal) {
            return getList('plants', buildSearchParams(query), isPlant, signal);
        },
        getTips(plantId, signal) {
            return getList('tips', { plantId }, isTip, signal);
        },
    };
}
//# sourceMappingURL=http-service.js.map