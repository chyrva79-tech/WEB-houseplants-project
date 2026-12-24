import { filterByQuery } from './collection.js';
import { plants } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isPlant, isTip, parseList, parseOne } from './parse.js';
import { tips } from './tips-data.js';
export const DEFAULT_MOCK_OPTIONS = {
    minDelayMs: 300,
    maxDelayMs: 1200,
    failureRate: 0,
    random: Math.random,
};
function pickDelay(options) {
    const span = options.maxDelayMs - options.minDelayMs;
    return options.minDelayMs + span * options.random();
}
async function respond(body, options, signal) {
    await delay(pickDelay(options), signal);
    if (options.random() < options.failureRate) {
        throw new ServiceError('Сервіс тимчасово недоступний');
    }
    return JSON.stringify(body);
}
export function createMockService(options = DEFAULT_MOCK_OPTIONS) {
    return {
        async getPlants(signal) {
            return parseList(await respond(plants, options, signal), isPlant);
        },
        async getPlant(id, signal) {
            const found = plants.find((plant) => plant.id === id);
            const plant = parseOne(await respond(found ?? null, options, signal), isPlant);
            if (plant === null) {
                throw new NotFoundError(id);
            }
            return plant;
        },
        async getPlantsByLight(light, signal) {
            const matching = plants.filter((plant) => plant.light === light);
            return parseList(await respond(matching, options, signal), isPlant);
        },
        async searchPlants(query, signal) {
            return parseList(await respond(filterByQuery(plants, query), options, signal), isPlant);
        },
        async getTips(plantId, signal) {
            const own = tips.filter((tip) => tip.plantId === plantId);
            return parseList(await respond(own, options, signal), isTip);
        },
    };
}
function parseNumberParam(value) {
    if (value === null || value.trim() === '') {
        return null;
    }
    const number = Number(value);
    return Number.isFinite(number) ? number : null;
}
export function readMockOptions(search) {
    const params = new URLSearchParams(search);
    const fixedDelay = parseNumberParam(params.get('delay'));
    const failureRate = parseNumberParam(params.get('failureRate'));
    const options = { ...DEFAULT_MOCK_OPTIONS };
    if (fixedDelay !== null && fixedDelay >= 0) {
        options.minDelayMs = fixedDelay;
        options.maxDelayMs = fixedDelay;
    }
    if (failureRate !== null && failureRate >= 0 && failureRate <= 1) {
        options.failureRate = failureRate;
    }
    return options;
}
//# sourceMappingURL=mock-service.js.map