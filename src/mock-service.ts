import { filterByQuery } from './collection.js';
import { plants } from './data.js';
import { delay } from './delay.js';
import { NotFoundError, ServiceError } from './errors.js';
import { isPlant, isTip, parseList, parseOne } from './parse.js';
import type { PlantService } from './plant-service.js';
import { tips } from './tips-data.js';
import type { LightLevel } from './types/plant.js';
 
export interface MockOptions {
  minDelayMs: number;
  maxDelayMs: number;
  failureRate: number;
  random: () => number;
}
 
export const DEFAULT_MOCK_OPTIONS: MockOptions = {
  minDelayMs: 300,
  maxDelayMs: 1200,
  failureRate: 0,
  random: Math.random,
};
 
function pickDelay(options: MockOptions): number {
  const span = options.maxDelayMs - options.minDelayMs;
  return options.minDelayMs + span * options.random();
}
 
async function respond(body: unknown, options: MockOptions, signal?: AbortSignal): Promise<string> {
  await delay(pickDelay(options), signal);
  if (options.random() < options.failureRate) {
    throw new ServiceError('Сервіс тимчасово недоступний');
  }
  return JSON.stringify(body);
}
 
export function createMockService(options: MockOptions = DEFAULT_MOCK_OPTIONS): PlantService {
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
    async getPlantsByLight(light: LightLevel, signal) {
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
 
function parseNumberParam(value: string | null): number | null {
  if (value === null || value.trim() === '') {
    return null;
  }
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}
 
export function readMockOptions(search: string): MockOptions {
  const params = new URLSearchParams(search);
  const fixedDelay = parseNumberParam(params.get('delay'));
  const failureRate = parseNumberParam(params.get('failureRate'));
  const options: MockOptions = { ...DEFAULT_MOCK_OPTIONS };
  if (fixedDelay !== null && fixedDelay >= 0) {
    options.minDelayMs = fixedDelay;
    options.maxDelayMs = fixedDelay;
  }
  if (failureRate !== null && failureRate >= 0 && failureRate <= 1) {
    options.failureRate = failureRate;
  }
  return options;
}
 