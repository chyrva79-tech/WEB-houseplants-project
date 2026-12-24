import type { Plant, LightLevel } from './types/plant.js';
import type { Tip } from './types/tip.js';
 
export interface PlantService {
  getPlants(signal?: AbortSignal): Promise<readonly Plant[]>;
  getPlant(id: string, signal?: AbortSignal): Promise<Plant>;
  getPlantsByLight(light: LightLevel, signal?: AbortSignal): Promise<readonly Plant[]>;
  searchPlants(query: string, signal?: AbortSignal): Promise<readonly Plant[]>;
  getTips(plantId: string, signal?: AbortSignal): Promise<readonly Tip[]>;
}
 