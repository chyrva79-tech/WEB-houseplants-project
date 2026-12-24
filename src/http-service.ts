import { normalize } from './collection.js';
import { isAbortError, HttpError, NetworkError, NotFoundError, ParseError } from './errors.js';
import { isPlant, isTip, parseList, parseOne } from './parse.js';
import type { PlantService } from './plant-service.js';
 
export type FetchFn = typeof fetch;
 
export function buildUrl(
  baseUrl: string,
  path: string,
  params: Record<string, string> = {},
): URL {
  const url = new URL(path, baseUrl);
  for (const [name, value] of Object.entries(params)) {
    url.searchParams.set(name, value);
  }
  return url;
}
 
export function buildSearchParams(query: string): Record<string, string> {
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
 
export async function requestText(
  fetchFn: FetchFn,
  url: URL,
  signal?: AbortSignal,
): Promise<string> {
  let response: Response;
  try {
    response = await fetchFn(url, {
      headers: { Accept: 'application/json' },
      signal,
    });
  } catch (error) {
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
 
function parseOrThrow<T>(parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    throw new ParseError({ cause: error });
  }
}
 
export function createHttpService(
  baseUrl: string,
  fetchFn: FetchFn = fetch,
): PlantService {
  async function getList<T>(
    path: string,
    params: Record<string, string>,
    isItem: (value: unknown) => value is T,
    signal?: AbortSignal,
  ): Promise<T[]> {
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
      let text: string;
      try {
        text = await requestText(fetchFn, url, signal);
      } catch (error) {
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
 