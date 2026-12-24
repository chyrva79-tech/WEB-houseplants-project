import { normalize } from './collection.js';
import { isAbortError, HttpError, NetworkError, NotFoundError, ParseError } from './errors.js';
import { isPlant, isTip, parseList, parseOne } from './parse.js';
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
export async function requestText(fetchFn, url, signal) {
    let response;
    try {
        response = await fetchFn(url, {
            headers: { Accept: 'application/json' },
            signal,
        });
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
        const text = await requestText(fetchFn, url, signal);
        return parseOrThrow(() => parseList(text, isItem));
    }
    return {
        getPlants(signal) {
            return getList('plants', {}, isPlant, signal);
        },
        async getPlant(id, signal) {
            const url = buildUrl(baseUrl, `plants/${encodeURIComponent(id)}`);
            let text;
            try {
                text = await requestText(fetchFn, url, signal);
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