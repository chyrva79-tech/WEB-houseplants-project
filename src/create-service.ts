import { API_BASE_URL } from './config.js';
import type { DataSource } from './config.js';
import { createHttpService } from './http-service.js';
import { createMockService, readMockOptions } from './mock-service.js';
import type { PlantService } from './plant-service.js';
 
export function createService(source: DataSource, search = ''): PlantService {
  switch (source) {
    case 'api':
      return createHttpService(API_BASE_URL);
    case 'mock':
      return createMockService(readMockOptions(search));
    default: {
      const unreachable: never = source;
      throw new Error(`Невідоме джерело даних ${String(unreachable)}`);
    }
  }
}
 