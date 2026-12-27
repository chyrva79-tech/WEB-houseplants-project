import type { CatalogQuery, Page } from './types/catalog-query.js';
import type { LightLevel, NewPlant, Plant } from './types/plant.js';
import type { PlantPatch } from './types/plant-patch.js';
import type { Tip } from './types/tip.js';
 
export interface PlantService {
  getPlants(signal?: AbortSignal): Promise<readonly Plant[]>;
  getPlant(id: string, signal?: AbortSignal): Promise<Plant>;
  getPlantsByLight(light: LightLevel, signal?: AbortSignal): Promise<readonly Plant[]>;
  searchPlants(query: string, signal?: AbortSignal): Promise<readonly Plant[]>;
  getTips(plantId: string, signal?: AbortSignal): Promise<readonly Tip[]>;
  getPage(query: CatalogQuery, signal?: AbortSignal): Promise<Page<Plant>>;
  createPlant(plant: NewPlant, signal?: AbortSignal): Promise<Plant>;
  updatePlant(id: string, patch: PlantPatch, signal?: AbortSignal): Promise<Plant>;
  deletePlant(id: string, signal?: AbortSignal): Promise<Plant>;
}
 